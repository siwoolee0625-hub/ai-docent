/**
 * QA helper: sentence-count and length checks for curated artist profiles.
 * Run: npx tsx scripts/qa-curated-artist-profiles.ts
 *
 * Standard: life_ko and art_style_ko each ≥5 sentences ending in 다.
 * See docs/curated-artist-profiles.md
 */

import { CURATED_ARTIST_PROFILES } from "@/data/curated-artist-profiles";

const MIN_SENTENCES = 5;
const MIN_CHARS = 200;
const MAX_CHARS = 700;

function koreanSentenceCount(text: string): number {
  const matches = text.match(/다\./g);
  return matches?.length ?? 0;
}

type Row = {
  key: string;
  lifeSentences: number;
  artSentences: number;
  lifeChars: number;
  artChars: number;
  sources: number;
  ok: boolean;
  issues: string[];
};

const rows: Row[] = CURATED_ARTIST_PROFILES.map((p) => {
  const life = p.life_ko?.trim() || "";
  const art = p.art_style_ko?.trim() || "";
  const lifeSentences = koreanSentenceCount(life);
  const artSentences = koreanSentenceCount(art);
  const issues: string[] = [];
  if (!life) issues.push("missing life_ko");
  else if (lifeSentences < MIN_SENTENCES)
    issues.push(`life_ko sentences=${lifeSentences}`);
  else if (life.length < MIN_CHARS)
    issues.push(`life_ko short chars=${life.length}`);
  else if (life.length > MAX_CHARS)
    issues.push(`life_ko long chars=${life.length}`);
  if (!art) issues.push("missing art_style_ko");
  else if (artSentences < MIN_SENTENCES)
    issues.push(`art_style_ko sentences=${artSentences}`);
  else if (art.length < MIN_CHARS)
    issues.push(`art_style_ko short chars=${art.length}`);
  else if (art.length > MAX_CHARS)
    issues.push(`art_style_ko long chars=${art.length}`);
  if (!p.source_urls?.length) issues.push("no sources");
  return {
    key: p.key,
    lifeSentences,
    artSentences,
    lifeChars: life.length,
    artChars: art.length,
    sources: p.source_urls?.length ?? 0,
    ok: issues.length === 0,
    issues,
  };
});

const ok = rows.filter((r) => r.ok);
const fail = rows.filter((r) => !r.ok);
const avg = (nums: number[]) =>
  nums.length ? nums.reduce((a, b) => a + b, 0) / nums.length : 0;

console.log(`profiles: ${rows.length}`);
console.log(`upgraded ok: ${ok.length}`);
console.log(`below standard: ${fail.length}`);
console.log(
  `avg life sentences: ${avg(ok.map((r) => r.lifeSentences)).toFixed(2)}`,
);
console.log(
  `avg art sentences: ${avg(ok.map((r) => r.artSentences)).toFixed(2)}`,
);
console.log(
  `source coverage: ${rows.filter((r) => r.sources > 0).length}/${rows.length}`,
);
console.log(
  `multi-source: ${rows.filter((r) => r.sources >= 2).length}/${rows.length}`,
);

if (fail.length) {
  console.log("\nFailures:");
  for (const row of fail) {
    console.log(`- ${row.key}: ${row.issues.join("; ")}`);
  }
  process.exitCode = 1;
}
