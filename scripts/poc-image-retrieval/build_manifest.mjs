/**
 * Build the locked PoC manifest from live catalog rows.
 * Script-only; never imported by the Next.js app.
 */
import fs from "node:fs";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "../..");
const env = fs.readFileSync(path.join(root, ".env.local"), "utf8");
function get(key) {
  const m = env.match(new RegExp(`^${key}=(.*)$`, "m"));
  if (!m) return null;
  return m[1].trim().replace(/^["']|["']$/g, "");
}
const url = get("NEXT_PUBLIC_SUPABASE_URL");
const key =
  get("NEXT_PUBLIC_SUPABASE_ANON_KEY") ||
  get("SUPABASE_ANON_KEY") ||
  get("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY");

async function fetchByIds(ids) {
  const u = new URL(`${url}/rest/v1/artworks`);
  u.searchParams.set(
    "select",
    "id,title,title_ko,artist,artist_ko,external_source,image_url,image_license,is_public_domain,source_url,medium,period,country,museum",
  );
  u.searchParams.set("id", `in.(${ids.join(",")})`);
  const r = await fetch(u, {
    headers: { apikey: key, Authorization: `Bearer ${key}` },
  });
  if (!r.ok) throw new Error(`fetch failed ${r.status}`);
  return r.json();
}

async function fetchOne(filter) {
  const u = new URL(`${url}/rest/v1/artworks`);
  u.searchParams.set(
    "select",
    "id,title,title_ko,artist,artist_ko,external_source,image_url,image_license,is_public_domain,source_url,medium,period,country,museum",
  );
  for (const [k, v] of Object.entries(filter)) u.searchParams.set(k, v);
  u.searchParams.set("limit", "3");
  const r = await fetch(u, {
    headers: { apikey: key, Authorization: `Bearer ${key}` },
  });
  return r.json();
}

/** Locked selection — license-verified reusable images only. */
const LOCKED = [
  // Korean traditional paintings
  {
    id: "d674b84e-15ff-40ed-96e5-6105366b50ce",
    category: "korean_traditional_painting",
    confusable_group: null,
  },
  {
    id: "3acb6d0d-7dae-442b-93e2-d52268641204",
    category: "korean_traditional_painting",
    confusable_group: null,
  },
  {
    id: "1e210609-1f41-4a68-8507-0589ec249eff",
    category: "korean_traditional_painting",
    confusable_group: "joseon_portrait",
  },
  {
    id: "69124a67-43a1-458d-9a9b-cd86ba44b76d",
    category: "korean_traditional_painting",
    confusable_group: "joseon_portrait",
  },
  {
    id: "ef25f3bc-a87d-47a7-b1c6-4a164ad81521",
    category: "korean_traditional_painting",
    confusable_group: null,
  },
  {
    id: "b3017bdc-8abb-4933-ba93-42d442a9746d",
    category: "korean_traditional_painting",
    confusable_group: null,
  },
  // Korean objects / ceramics
  {
    id: "253f5c03-8128-43ba-9935-24732e2a5c7c",
    category: "korean_object",
    confusable_group: "joseon_white_porcelain",
  },
  {
    id: "62fade44-467b-4925-8b1e-90b340d22b50",
    category: "korean_object",
    confusable_group: "joseon_white_porcelain",
  },
  {
    id: "66be8695-993b-4731-ab8f-1de3a69fe178",
    category: "korean_object",
    confusable_group: null,
  },
  {
    id: "d5bd0b65-dbdd-44fe-a5eb-44df68edbf9f",
    category: "korean_object",
    confusable_group: "bangasayusang",
  },
  {
    id: "22358363-0627-4ec9-ab64-191f6c15937b",
    category: "korean_object",
    confusable_group: "bangasayusang",
  },
  {
    id: "f6bbec18-7fc9-4f0d-b9e5-88e23ef3ed78",
    category: "korean_object",
    confusable_group: "bangasayusang",
  },
  {
    id: "99e61c94-5a20-44ca-8d67-3b4c446c838a",
    category: "korean_object",
    confusable_group: null,
  },
  {
    id: "dabbf1cb-23bd-439b-910c-c44683c499e7",
    category: "korean_object",
    confusable_group: null,
  },
  {
    id: "bf24f288-0eb9-4d89-ad0f-263d1d293442",
    category: "korean_object",
    confusable_group: "goryeo_kundika",
  },
  {
    id: "764f7867-c2c5-4040-9b87-88583c17d4e1",
    category: "korean_object",
    confusable_group: "goryeo_kundika",
  },
  {
    id: "6a116d21-6586-4564-a2a4-3a7fbc8ce099",
    category: "korean_object",
    confusable_group: "melon_ewer",
  },
  {
    id: "370f8243-4a93-42af-9de1-221731679025",
    category: "korean_object",
    confusable_group: "melon_ewer",
  },
  {
    id: "19961b8a-5e17-4a45-8b1f-db1961589ed7",
    category: "korean_object",
    confusable_group: null,
  },
  {
    id: "7e8d314a-377e-489f-a83b-c148976e80dd",
    category: "korean_object",
    confusable_group: "oil_bottle",
  },
  // Korean early modern (verified reusable)
  {
    id: "76454ec0-cb9a-453a-a11d-c0e5c396faeb",
    category: "korean_early_modern",
    confusable_group: "an_jungsik",
  },
  {
    id: "9fdbc7ad-9315-42d8-9003-e5705c69fa61",
    category: "korean_early_modern",
    confusable_group: "an_jungsik",
  },
  {
    id: "9078c9be-ec46-4a20-9365-ccaca1023906",
    category: "korean_early_modern",
    confusable_group: "joseon_portrait",
  },
  // Western canon + confusables
  {
    id: "fb911661-fb27-42ce-9af6-c8583b96d9d5",
    category: "western_painting",
    confusable_group: "van_gogh_cypress",
  },
  {
    id: "7a7d5865-5696-4096-9bf2-200989f33557",
    category: "western_painting",
    confusable_group: "van_gogh_cypress",
  },
  // Great Wave AIC IIIF often 403 without Commons fallback — resolved via search (non-AIC)
  {
    id: "baee4bb3-11ec-4660-8a66-d402e22ffd43",
    category: "western_painting",
    confusable_group: null,
  },
  {
    id: "c7cf0daf-4aca-46ad-a119-2eac58ccf8ef",
    category: "western_painting",
    confusable_group: "grande_jatte",
  },
  {
    id: "079fa779-f6fb-4cd9-973f-0ffc696130f0",
    category: "western_painting",
    confusable_group: "grande_jatte",
  },
  {
    id: "8b92c9ff-1eec-4b67-9340-c93876321380",
    category: "western_painting",
    confusable_group: "grande_jatte",
  },
  // Tree Trunks / Woman Walking AIC IIIF 403 without Commons fallback — excluded
  {
    id: "5ddbabd8-f4a7-4bdf-a9d4-9aabfe0e1f36",
    category: "western_painting",
    confusable_group: "grande_jatte",
  },
  {
    id: "801fb545-3018-4680-a6d5-3b6c54eb42e7",
    category: "western_painting",
    confusable_group: "water_lilies",
  },
  {
    id: "e3ce4e58-cf24-4419-9430-56d325727e46",
    category: "western_painting",
    confusable_group: "water_lilies",
  },
  {
    id: "572bd3c3-c233-49f2-bb84-3d8b03117617",
    category: "western_painting",
    confusable_group: null,
  },
  {
    id: "4c29d422-8495-47c9-a9d0-91de2a662c45",
    category: "western_painting",
    confusable_group: null,
  },
  {
    id: "a2022bc9-667f-4cdc-9460-16a34f11b346",
    category: "western_painting",
    confusable_group: null,
  },
  {
    id: "8266f09d-98c2-4ce7-b6f3-9cd2808a8f97",
    category: "korean_object",
    confusable_group: "oil_bottle",
  },
  // Great Wave AIC IIIF blocked — use Met Hokusai print if present via search below
];

const searches = [
  {
    title: "ilike.*Bedroom*",
    artist: "ilike.*van Gogh*",
    category: "western_painting",
    confusable_group: null,
  },
  {
    title: "ilike.*The Great Wave*",
    category: "western_painting",
    confusable_group: null,
    preferNonAic: true,
  },
  {
    title: "ilike.*Irises*",
    artist: "ilike.*van Gogh*",
    category: "western_painting",
    confusable_group: null,
    preferNonAic: true,
  },
  {
    title: "ilike.*Bridge over a Pond of Water Lilies*",
    category: "western_painting",
    confusable_group: null,
    preferNonAic: true,
  },
  {
    title: "ilike.*Self-Portrait with a Straw Hat*",
    category: "western_painting",
    confusable_group: null,
    preferNonAic: true,
  },
];

const searchHits = [];
for (const s of searches) {
  const filter = { title: s.title, image_url: "not.is.null" };
  if (s.artist) filter.artist = s.artist;
  const rows = await fetchOne(filter);
  const picked =
    rows.find((r) => {
      if (s.preferNonAic && (r.external_source === "aic" || String(r.image_url).includes("artic.edu"))) {
        return false;
      }
      return true;
    }) ?? (!s.preferNonAic ? rows[0] : null);
  if (picked) {
    searchHits.push({
      id: picked.id,
      category: s.category,
      confusable_group: s.confusable_group,
    });
  }
}

const allMeta = [...LOCKED, ...searchHits];
const uniqueIds = [...new Set(allMeta.map((x) => x.id))];
const rows = await fetchByIds(uniqueIds);
const byId = new Map(rows.map((r) => [r.id, r]));

function licenseOk(row) {
  if (!row.image_url) return false;
  if (row.external_source === "mmca") return false;
  const lic = (row.image_license || "").toLowerCase();
  if (lic.includes("무단") || lic.includes("metadata only")) return false;
  // Prefer PD / KOGL / CC0 / Met OA / Cleveland / Commons PD
  if (row.is_public_domain === true) return true;
  if (lic.includes("공공누리")) return true;
  if (lic.includes("cc0") || lic.includes("public domain") || lic.includes("open access"))
    return true;
  return false;
}

const excluded = {
  lee_jung_seob_hwangso: {
    artwork_id: "29a17489-43da-46f1-b408-908a24828589",
    reason:
      "NOT EVALUATED BY IMAGE RETRIEVAL — no verified reusable exact reference image (MMCA metadata-only).",
  },
};

const artworks = [];
const rejected = [];
for (const meta of allMeta) {
  const row = byId.get(meta.id);
  if (!row) {
    rejected.push({ id: meta.id, reason: "not_found" });
    continue;
  }
  if (!licenseOk(row)) {
    rejected.push({
      id: meta.id,
      reason: "license_or_missing_image",
      license: row.image_license,
      source: row.external_source,
    });
    continue;
  }
  if (artworks.some((a) => a.artwork_id === row.id)) continue;
  artworks.push({
    artwork_id: row.id,
    canonical_title: row.title_ko || row.title,
    title: row.title,
    title_ko: row.title_ko,
    artist: row.artist_ko || row.artist,
    artist_en: row.artist,
    image_url: row.image_url,
    source: row.external_source,
    license: row.image_license,
    is_public_domain: row.is_public_domain,
    source_url: row.source_url,
    medium: row.medium,
    period: row.period,
    country: row.country,
    museum: row.museum,
    category: meta.category,
    confusable_group: meta.confusable_group,
    region:
      meta.category.startsWith("korean") || meta.category === "korean_object"
        ? "korean"
        : "western",
    form:
      meta.category.includes("object") || /도자|자기|청자|porcelain|celadon|ceramic|금동|석조/i.test(
        `${row.medium || ""} ${row.title_ko || ""}`,
      )
        ? "object"
        : "painting",
  });
}

const outDir = path.join(root, "data/poc-artwork-image-retrieval");
fs.mkdirSync(outDir, { recursive: true });

const manifest = {
  generated_at: new Date().toISOString(),
  purpose: "OFFLINE image-retrieval PoC only. Not used by production app.",
  exclusions: excluded,
  count: artworks.length,
  composition: {
    korean: artworks.filter((a) => a.region === "korean").length,
    western: artworks.filter((a) => a.region === "western").length,
    painting: artworks.filter((a) => a.form === "painting").length,
    object: artworks.filter((a) => a.form === "object").length,
    by_category: Object.fromEntries(
      [...new Set(artworks.map((a) => a.category))].map((c) => [
        c,
        artworks.filter((a) => a.category === c).length,
      ]),
    ),
  },
  artworks,
  rejected,
};

fs.writeFileSync(
  path.join(outDir, "manifest.json"),
  JSON.stringify(manifest, null, 2),
);
console.log(
  JSON.stringify(
    {
      count: manifest.count,
      composition: manifest.composition,
      titles: artworks.map((a) => ({
        id: a.artwork_id.slice(0, 8),
        title: a.canonical_title,
        cat: a.category,
        group: a.confusable_group,
        src: a.source,
      })),
      rejected,
    },
    null,
    2,
  ),
);
