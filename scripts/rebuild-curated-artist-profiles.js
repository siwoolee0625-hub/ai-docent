/**
 * Rebuild curated-artist-profiles.ts from recovered meta + research batches.
 * Run: node scripts/rebuild-curated-artist-profiles.js
 */
const fs = require("fs");

const meta = JSON.parse(fs.readFileSync("data/_profile-meta.json", "utf8"));
const korean = JSON.parse(fs.readFileSync("data/_korean-batch.json", "utf8"));
const intl = JSON.parse(fs.readFileSync("data/_intl-batch.json", "utf8"));

// Prefer intl-batch.ts text if present and parseable via JSON-like extraction — use JSON for reliability.
const sections = new Map([...korean, ...intl].map((r) => [r.key, r]));

function escapeTs(str) {
  return String(str).replace(/\\/g, "\\\\").replace(/"/g, '\\"');
}

function wrapString(str) {
  return JSON.stringify(str);
}

function emitProfile(m) {
  const batch = sections.get(m.key);
  if (!batch) throw new Error(`Missing sections for ${m.key}`);
  const lines = ["  {"];
  lines.push(`    key: "${escapeTs(m.key)}",`);
  lines.push(`    name_ko: "${escapeTs(m.name_ko)}",`);
  lines.push(`    name: "${escapeTs(m.name)}",`);
  if (m.aliases && m.aliases.length) {
    const aliasLit = m.aliases.map((a) => `"${escapeTs(a)}"`).join(", ");
    lines.push(`    aliases: [${aliasLit}],`);
  }
  lines.push(`    descriptor_ko: "${escapeTs(m.descriptor_ko)}",`);
  if (m.lifespan) lines.push(`    lifespan: "${escapeTs(m.lifespan)}",`);
  if (m.places_ko) lines.push(`    places_ko: "${escapeTs(m.places_ko)}",`);
  lines.push(`    life_ko:`);
  lines.push(`      ${wrapString(batch.life_ko)},`);
  lines.push(`    art_style_ko:`);
  lines.push(`      ${wrapString(batch.art_style_ko)},`);
  lines.push(`    source_urls: [`);
  for (const url of batch.source_urls) {
    lines.push(`      "${escapeTs(url)}",`);
  }
  lines.push(`    ],`);
  lines.push(`  }`);
  return lines.join("\n");
}

const koreanKeys = new Set(korean.map((r) => r.key));
const koreanMeta = meta.filter((m) => koreanKeys.has(m.key));
const intlMeta = meta.filter((m) => !koreanKeys.has(m.key));

if (koreanMeta.length + intlMeta.length !== 57) {
  throw new Error(
    `Expected 57 meta rows, got ${koreanMeta.length}+${intlMeta.length}`,
  );
}
for (const m of meta) {
  if (!sections.has(m.key)) throw new Error(`No batch for ${m.key}`);
}

const out = `/**
 * Curated artist-level descriptors and structured biographies for the NORMAL app.
 *
 * Prefer this module over repeating text on every artwork row.
 * Do not invent biographies at runtime — omit when a profile is missing.
 *
 * CONTENT STANDARD (existing + all future batches) — see docs/curated-artist-profiles.md:
 * - life_ko (생애): ≥5 meaningful sentences, normally 5–7, ~250–500 Korean chars
 * - art_style_ko (작품 특징): ≥5 meaningful sentences, normally 5–7, ~250–500 Korean chars
 * - Cards use descriptor_ko only; detail UI uses 생애 + 작품 특징
 * - source_urls: ≥1 authoritative museum/foundation URL (Wikipedia alone is not enough)
 *
 * Tone: museum-docent Korean (-습니다). Do not store one undifferentiated giant bio
 * as the primary fields.
 */

export type CuratedArtistProfile = {
  /** Stable lookup key (usually canonical English or Hangul name). */
  key: string;
  name_ko: string;
  name: string;
  /** Extra lookup aliases beyond name_ko / name. */
  aliases?: readonly string[];
  /** Card / glance line, e.g. "한국 추상미술가 · 한국 모더니즘" */
  descriptor_ko: string;
  lifespan?: string | null;
  places_ko?: string | null;
  /**
   * 생애 — chronological, selective life context.
   * Minimum 5 meaningful sentences; normally 5–7 (~250–500 Korean characters).
   */
  life_ko: string | null;
  /**
   * 작품 특징 — art-historical (subjects, technique, style change, what to look for).
   * Minimum 5 meaningful sentences; normally 5–7 (~250–500 Korean characters).
   * Not a second biography.
   */
  art_style_ko: string | null;
  source_urls: readonly string[];
};

export const CURATED_ARTIST_PROFILES: readonly CuratedArtistProfile[] = [
  // ---------------------------------------------------------------------------
  // Korean modern / contemporary (catalog priority)
  // ---------------------------------------------------------------------------
${koreanMeta.map(emitProfile).join(",\n")},

  // ---------------------------------------------------------------------------
  // International artists frequent in the catalog
  // ---------------------------------------------------------------------------
${intlMeta.map(emitProfile).join(",\n")},
];
`;

fs.writeFileSync("data/curated-artist-profiles.ts", out, "utf8");
console.log("rebuilt", koreanMeta.length + intlMeta.length, "profiles");
