/**
 * Download PoC reference images using Node system CAs + project image fallbacks.
 * Offline PoC only — not imported by the Next.js app.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { getArtworkImageUrls } from "../../lib/artwork-image.ts";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const pocDir = path.join(root, "data/poc-artwork-image-retrieval");
const refsDir = path.join(pocDir, "references");
const manifest = JSON.parse(
  fs.readFileSync(path.join(pocDir, "manifest.json"), "utf8"),
);

fs.mkdirSync(refsDir, { recursive: true });

/** Verified PD Commons mirrors for catalog works whose museum IIIF is blocked. */
const COMMONS_OVERRIDES = {
  // The Bedroom (AIC) — audit-verified Commons fallback
  "3a8d135c-cf45-4583-a1c6-f37848499bf5":
    "https://upload.wikimedia.org/wikipedia/commons/0/0b/Vincent_van_Gogh_-_The_Bedroom_-_Google_Art_Project.jpg",
};

async function tryFetch(url) {
  if (!url || url.startsWith("data:")) return null;
  const res = await fetch(url, {
    headers: {
      "User-Agent":
        "ai-docent-poc-image-retrieval/0.1 (offline evaluation; not production)",
      Accept: "image/avif,image/webp,image/apng,image/*,*/*;q=0.8",
      Referer: url.includes("artic.edu")
        ? "https://www.artic.edu/"
        : "https://commons.wikimedia.org/",
    },
  });
  if (!res.ok) return null;
  const buf = Buffer.from(await res.arrayBuffer());
  if (buf.length < 800) return null;
  const ctype = (res.headers.get("content-type") || "").toLowerCase();
  if (ctype.includes("text/html")) return null;
  return buf;
}

function rankUrls(urls) {
  const score = (u) => {
    if (!u || u.startsWith("data:")) return 99;
    if (u.includes("wikimedia.org")) return 0;
    if (u.includes("supabase.co")) return 1;
    if (u.includes("clevelandart.org") || u.includes("metmuseum") || u.includes("rijksmuseum"))
      return 2;
    if (u.includes("artic.edu")) return 8;
    return 5;
  };
  return [...new Set(urls.filter(Boolean))].sort((a, b) => score(a) - score(b));
}

async function downloadOne(art) {
  const out = path.join(refsDir, `${art.artwork_id}.jpg`);
  if (fs.existsSync(out) && fs.statSync(out).size > 1000) {
    return { id: art.artwork_id, status: "skip" };
  }

  const urls = getArtworkImageUrls({
    id: art.artwork_id,
    external_source: art.source,
    image_url: art.image_url,
  });
  const candidates = rankUrls([
    COMMONS_OVERRIDES[art.artwork_id],
    urls.commons,
    ...urls.candidates.map((c) => c.url),
    urls.primary,
    art.image_url,
  ]);

  for (const url of candidates) {
    try {
      const buf = await tryFetch(url);
      if (!buf) continue;
      fs.writeFileSync(out, buf);
      return {
        id: art.artwork_id,
        status: "ok",
        bytes: buf.length,
        used_url: url,
      };
    } catch {
      // try next
    }
  }
  return { id: art.artwork_id, status: "fail", tried: candidates };
}

const results = [];
for (const art of manifest.artworks) {
  const r = await downloadOne(art);
  results.push(r);
  console.log(
    r.status,
    art.artwork_id.slice(0, 8),
    String(art.canonical_title).slice(0, 40),
    r.used_url ? `← ${r.used_url.slice(0, 70)}` : "",
  );
}

const failed = results.filter((r) => r.status !== "ok" && r.status !== "skip");
fs.writeFileSync(
  path.join(pocDir, "download_log.json"),
  JSON.stringify({ results, failed }, null, 2),
);
if (failed.length) {
  console.error("FAILED", failed.length, failed);
  process.exit(1);
}
console.log("all references downloaded", results.length);
