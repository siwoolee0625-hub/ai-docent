/**
 * Optional OFFLINE VLM verification replay over retrieval Top-K.
 * Does not modify /api/artworks/identify or production traffic.
 */
import fs from "node:fs";
import path from "node:path";
import { verifyIdentityAgainstImages } from "@/lib/artwork-identify-verify";

const root = process.cwd();
const pocDir = path.join(root, "data/poc-artwork-image-retrieval");
const manifest = JSON.parse(
  fs.readFileSync(path.join(pocDir, "manifest.json"), "utf8"),
);
const retrieval = JSON.parse(
  fs.readFileSync(path.join(pocDir, "retrieval_results.json"), "utf8"),
);

const byId = new Map(
  manifest.artworks.map((a) => [
    a.artwork_id,
    {
      id: a.artwork_id,
      external_source: a.source,
      external_id: null,
      title: a.title,
      title_ko: a.title_ko,
      artist: a.artist_en,
      artist_ko: a.artist,
      year_text: null,
      movement: null,
      period: a.period ?? null,
      medium: a.medium ?? null,
      museum: a.museum ?? null,
      country: a.country ?? null,
      short_description: null,
      short_description_ko: null,
      historical_context: null,
      historical_context_ko: null,
      recommendation_text: null,
      recommendation_text_ko: null,
      image_url: a.image_url,
      source_url: a.source_url ?? null,
      is_public_domain: a.is_public_domain ?? true,
    },
  ]),
);

const jatteIds = new Set(
  manifest.artworks
    .filter((a) => a.confusable_group === "grande_jatte")
    .map((a) => a.artwork_id),
);
const chuseong = "d674b84e-15ff-40ed-96e5-6105366b50ce";

const selected = retrieval.results.filter((r) => {
  if (r.is_negative) return false;
  if (!r.expected_id) return false;
  if (r.variant === "original") return true;
  if (r.artwork_id && jatteIds.has(r.artwork_id)) return true;
  if (r.artwork_id === chuseong) return true;
  return false;
});

const apiKey = process.env.OPENAI_API_KEY;
if (!apiKey) {
  console.error("OPENAI_API_KEY missing — skip VLM verify");
  process.exit(2);
}

const out = [];
let exact = 0;
let wrongConfident = 0;
let correctTop5Lost = 0;
let ran = 0;

for (const row of selected) {
  const abs = path.join(root, row.path);
  const buf = fs.readFileSync(abs);
  const candidates = row.top5
    .map((t) => byId.get(t.artwork_id))
    .filter(Boolean);

  if (candidates.length === 0) continue;

  const verification = await verifyIdentityAgainstImages({
    imageBase64: buf.toString("base64"),
    mimeType: "image/jpeg",
    candidates,
  });

  ran += 1;
  const matchId = verification.matchId;
  const confidence = verification.confidence;
  const exactMatch = matchId === row.expected_id;
  if (exactMatch) exact += 1;
  if (
    matchId &&
    matchId !== row.expected_id &&
    (confidence === "high" || confidence === "medium")
  ) {
    wrongConfident += 1;
  }
  if (row.hit_at_5 && matchId && matchId !== row.expected_id) {
    correctTop5Lost += 1;
  }

  out.push({
    query_id: row.query_id,
    expected_id: row.expected_id,
    title: row.title,
    variant: row.variant,
    retrieval_hit_at_5: row.hit_at_5,
    retrieval_top1: row.top5[0]?.artwork_id ?? null,
    vlm_match_id: matchId,
    vlm_confidence: confidence,
    vlm_skipped: verification.skipped ?? false,
    exact_after_vlm: exactMatch,
    wrong_confident: Boolean(
      matchId &&
        matchId !== row.expected_id &&
        (confidence === "high" || confidence === "medium"),
    ),
  });

  console.log(
    JSON.stringify({
      q: row.query_id,
      exact: exactMatch,
      matchId,
      confidence,
    }),
  );
}

const summary = {
  sampled: ran,
  exact_match_rate: ran ? exact / ran : null,
  wrong_confident_count: wrongConfident,
  correct_top5_turned_wrong: correctTop5Lost,
  note: "Offline replay only. Nearest neighbor was never treated as identity.",
};

fs.writeFileSync(
  path.join(pocDir, "vlm_verify_results.json"),
  JSON.stringify({ summary, rows: out }, null, 2),
  "utf8",
);
console.log(JSON.stringify(summary, null, 2));
