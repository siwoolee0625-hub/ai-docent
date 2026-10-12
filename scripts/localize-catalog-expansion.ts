/**
 * Korean-first localization for the selected catalog-expansion batch.
 * Reuses verified mappings and the translation cache, then translates remaining
 * title/description fields with the existing OpenAI catalog-translation helper.
 * Does not collect artworks, does not write to Supabase, and does not modify
 * supabase/catalog-expansion-final.sql.
 *
 * Run: npm run localize:catalog-expansion
 */

import { createHash } from "node:crypto";
import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { countryDisplayName } from "../data/country-labels.ts";
import { KOREAN_MUST_HAVE_ARTWORKS } from "../data/korean-must-have-artworks.ts";
import { normalizeMediumLabel } from "../data/medium-normalization.ts";
import { normalizeMovementLabel } from "../data/movement-normalization.ts";
import { hasHangul, trimText } from "../lib/localized-text.ts";
import { museumDisplayName } from "../lib/museum-labels.ts";
import {
  sqlLiteral,
  sleep,
  writeSeedFile,
  type ArtworkSeedRow,
} from "./lib/artwork-import.ts";
import { loadArtworkCatalogIndex } from "./lib/artwork-catalog-index.ts";
import {
  artistKoFor,
  identityKey,
  normalizeLookup,
  titleKoFromCatalog,
} from "./lib/catalog-expansion.ts";
import { loadLocalEnvFiles } from "./lib/local-env.ts";

const SOURCE_SQL = "supabase/catalog-expansion-final.sql";
const OUTPUT_SQL = "supabase/catalog-expansion-final-ko.sql";
const OUTPUT_REPORT = "data/catalog-expansion-korean-report.md";
const CANDIDATES_PATH = "data/catalog-expansion-candidates.json";
const CACHE_PATH = "data/korean-translation-cache.json";
const OPENAI_CHAT_URL = "https://api.openai.com/v1/chat/completions";
const DEFAULT_MODEL = "gpt-4o-mini";
const REQUEST_GAP_MS = 400;
const REQUEST_TIMEOUT_MS = 60_000;
const MAX_BATCH_ITEMS = 5;
const MAX_BATCH_CHARS = 6_000;
const SOLO_CHAR_THRESHOLD = 2_500;
const MAX_RETRIES = 4;

const TRANSLATION_SYSTEM_PROMPT = `당신은 미술관 소장품 표기를 한국어로 옮기는 전문 번역가입니다.
AI Docent 앱의 작품 제목과 설명문을 번역합니다.

규칙:
- 원문의 사실을 정확하게 옮기세요. 해석, 감상, 상징, 작가 의도를 보태지 마세요.
- 요약하지 마세요. 원문이 짧은 경우에만 짧게 두세요.
- 원문에 없는 연도, 인용, 사건, 프로비넌스, 역사적 배경을 만들지 마세요.
- 작품 제목, 작가명, 박물관명, 재료, 사조, 지명은 제공된 용어집을 그대로 쓰세요.
- 도자기·공예 제목은 직역하지 말고 한국 미술관에서 쓰는 소장품 용어를 쓰세요. 예: white porcelain=백자, celadon=청자, porcelain=자기, ceramic=도자기, jar=항아리, bottle=병, bowl=완 또는 그릇, bronze=청동, stoneware=석기, sculpture=조각, kundika=정병, prunus vase=매병, ewer=주자, oil bottle=유병.
- 용어집에 없는 고유명사는 원문 표기를 유지하세요. 새로운 한글 표기를 지어내지 마세요.
- 날짜, 수량, 재료, 박물관 이름을 바꾸지 마세요.
- 직역투를 피하고, 미술관 캡션처럼 자연스러운 한국어로 쓰세요.
- 번역문만 작성하세요. 해설이나 주석을 붙이지 마세요.

응답은 JSON 객체 하나만 출력하세요:
{"translations":[{"cacheKey":"string","korean":"string"}]}`;

type CandidateRow = ArtworkSeedRow & { queryLabel?: string };

type LocalizedRow = ArtworkSeedRow & {
  short_description_ko: string | null;
  historical_context_ko: string | null;
};

type CacheEntry = {
  sourceHash: string;
  translation: string;
  updatedAt: string;
};

type TranslationCache = {
  version: 1;
  model: string;
  entries: Record<string, CacheEntry>;
};

type TranslationJob = {
  cacheKey: string;
  sourceHash: string;
  kind: "title" | "artwork_description" | "historical_context";
  id: string;
  label: string;
  source: string;
  glossary: Array<{ source: string; korean: string }>;
};

type FillStat = {
  reused: number;
  translated: number;
  unresolved: number;
  covered: number;
  applicable: number;
};

const FAMOUS_TITLE_KO: ReadonlyArray<readonly [string, string]> = [
  ["Self-Portrait", "자화상"],
  ["Portrait of a Man", "남자의 초상"],
  ["Portrait of an Old Man", "노인의 초상"],
  ["Madonna and Child", "성모와 아기 예수"],
  ["The Adoration of the Shepherds", "목자들의 경배"],
  ["Christ Healing the Blind", "눈먼 사람을 고치는 그리스도"],
  ["Christ Carrying the Cross", "십자가를 지신 그리스도"],
  ["The Vision of Saint John", "성 요한의 환시"],
  ["Saint Andrew", "성 안드레아"],
  ["The Supper at Emmaus", "엠마오의 만찬"],
  ["Woman in Blue Reading a Letter", "편지를 읽는 푸른 옷의 여인"],
  ["The Drunken Couple", "취한 부부"],
  ["The Happy Family", "행복한 가족"],
  ["Landscape with Waterfall", "폭포가 있는 풍경"],
  ["Landscape with watermill", "물레방아가 있는 풍경"],
  ["Sandy Track in the Dunes", "모래 언덕의 길"],
  ["The penitent Mary Magdalene", "참회하는 마리아 막달레나"],
  ["A Militiaman Holding a Berkemeyer, Known as the ‘Merry Drinker’", "베르케메이커를 든 시민병, 일명 즐거운 술꾼"],
  ["Militia Company of District XI under the Command of Captain Reynier Reael", "레이니어르 레알 대장의 제11지구 시민군"],
  ["Het Laatste Oordeel", "최후의 심판"],
  ["Sudden Shower over Shin-Ōhashi Bridge and Atake (Ōhashi Atake no yūdachi), from the series One Hundred Famous Views of Edo (Meisho Edo hyakkei)", "에도 명소 백경: 오하시 아타케의 저녁비"],
  ["Sudden Shower at Shōno, from the series Fifty-three Stations of the Tōkaidō", "도카이도 53차 역: 쇼노의 소나기"],
  ["Spring Rain at Tsuchiyama, from the series Fifty-three Stations of the Tōkaidō", "도카이도 53차 역: 쓰치야마의 봄비"],
];

const OBJECT_PHRASES: ReadonlyArray<readonly [RegExp, string]> = [
  [/water ewer for rituals(?:\s*\(kundika\))?/gi, "정병"],
  [/prunus vase/gi, "매병"],
  [/oil bottle/gi, "유병"],
  [/sake bottle/gi, "사케병"],
  [/wine ewer/gi, "주자"],
  [/wine bottle/gi, "주병"],
  [/tea bowl/gi, "다완"],
  [/incense burner/gi, "향로"],
  [/pharmacy jar/gi, "약항아리"],
  [/storage jar/gi, "항아리"],
  [/white porcelain/gi, "백자"],
  [/gilt[ -]?bronze/gi, "금동"],
  [/woodblock print/gi, "목판화"],
  [/from the series/gi, "연작"],
  [/fifty-three stations of the t[oō]kaid[oō]/gi, "도카이도 53차 역"],
  [/one hundred famous views of edo/gi, "에도 명소 백경"],
  [/meisho edo hyakkei/gi, "에도 명소 백경"],
  [/inlaid clouds and flying cranes design/gi, "운학문 상감"],
  [/incised parrot design/gi, "앵무 음각문"],
  [/incised scroll design/gi, "당초 음각문"],
  [/inlaid dots design/gi, "점문 상감"],
  [/scroll design/gi, "당초문"],
  [/floral design/gi, "꽃무늬"],
  [/flower design/gi, "꽃무늬"],
  [/parrot design/gi, "앵무문"],
  [/dots design/gi, "점문"],
  [/melon-shaped/gi, "참외모양"],
  [/eleven-headed/gi, "십일면"],
  [/bodhisattva/gi, "보살"],
  [/amitabha/gi, "아미타불"],
  [/standing/gi, "입상"],
  [/seated/gi, "좌상"],
  [/celadon/gi, "청자"],
  [/porcelain/gi, "자기"],
  [/stoneware/gi, "석기"],
  [/earthenware/gi, "토기"],
  [/ceramic/gi, "도자기"],
  [/bronze/gi, "청동"],
  [/sculpture/gi, "조각"],
  [/statuette/gi, "소상"],
  [/kundika/gi, "정병"],
  [/ewer/gi, "주자"],
  [/bottle/gi, "병"],
  [/vase/gi, "병"],
  [/jar/gi, "항아리"],
  [/saucer/gi, "받침접시"],
  [/plate/gi, "접시"],
  [/dish/gi, "접시"],
  [/bowl/gi, "완"],
  [/cup/gi, "잔"],
  [/box/gi, "상자"],
  [/lid/gi, "뚜껑"],
  [/cover(?:ed)?/gi, "뚜껑"],
  [/figure/gi, "상"],
  [/buddha/gi, "불상"],
  [/head/gi, "머리"],
  [/pair of/gi, "한 쌍의"],
  [/with inlaid/gi, "상감"],
  [/with incised/gi, "음각"],
  [/with /gi, " "],
];

function sha256(value: string): string {
  return createHash("sha256").update(value, "utf8").digest("hex");
}

function leftoverEnglish(value: string): boolean {
  return /[A-Za-z]{4,}/.test(value.replace(/\([^)]*\)/g, " "));
}

function famousTitleKo(title: string): string | null {
  const key = normalizeLookup(title);
  for (const [source, korean] of FAMOUS_TITLE_KO) {
    if (normalizeLookup(source) === key) {
      return korean;
    }
  }
  for (const item of KOREAN_MUST_HAVE_ARTWORKS) {
    if (item.titleKo && normalizeLookup(item.title) === key) {
      return item.titleKo;
    }
  }
  return null;
}

function objectTitleKo(title: string, medium: string | null, country: string | null): string | null {
  const blob = `${title} ${medium ?? ""} ${country ?? ""}`;
  const eastAsian = /korea|japan|china|조선|고려|일본|중국|청자|백자|celadon|porcelain/i.test(blob);
  let next = title;
  for (const [pattern, replacement] of OBJECT_PHRASES) {
    if (pattern.source === "bowl" && !eastAsian) {
      next = next.replace(/bowl/gi, "그릇");
      continue;
    }
    next = next.replace(pattern, replacement);
  }
  next = next
    .replace(/\s+/g, " ")
    .replace(/\s+,/g, ",")
    .replace(/[()]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  if (!hasHangul(next)) {
    return null;
  }
  if (leftoverEnglish(next) && next.length > 18) {
    return null;
  }
  return next;
}

function buildGlossary(row: CandidateRow): Array<{ source: string; korean: string }> {
  const entries: Array<{ source: string; korean: string }> = [];
  const push = (source: string | null | undefined, korean: string | null | undefined) => {
    const from = trimText(source);
    const to = trimText(korean);
    if (!from || !to || from === to || !hasHangul(to)) return;
    if (entries.some((item) => item.source === from)) return;
    entries.push({ source: from, korean: to });
  };
  push(row.artist, artistKoFor(row.artist));
  push(row.museum, museumDisplayName(row.museum));
  push(row.medium, normalizeMediumLabel(row.medium));
  push(row.movement, normalizeMovementLabel(row.movement));
  push(row.country, countryDisplayName(row.country));
  push("white porcelain", "백자");
  push("celadon", "청자");
  push("porcelain", "자기");
  push("ceramic", "도자기");
  push("jar", "항아리");
  push("bottle", "병");
  push("bowl", "완");
  push("bronze", "청동");
  push("stoneware", "석기");
  push("sculpture", "조각");
  return entries;
}

async function loadSelectedRows(): Promise<CandidateRow[]> {
  const sql = await readFile(path.join(process.cwd(), SOURCE_SQL), "utf8");
  const ids = [...sql.matchAll(/VALUES \(\s*'([^']+)',\s*'([^']+)'/g)].map(
    (match) => `${match[1]}:${match[2]}`,
  );
  const raw = JSON.parse(
    await readFile(path.join(process.cwd(), CANDIDATES_PATH), "utf8"),
  ) as { rows: CandidateRow[] };
  const byId = new Map(raw.rows.map((row) => [identityKey(row), row]));
  const selected: CandidateRow[] = [];
  for (const id of ids) {
    const row = byId.get(id);
    if (row) selected.push(row);
  }
  if (selected.length !== 537) {
    throw new Error(`expected 537 selected artworks, found ${selected.length}`);
  }
  return selected;
}

async function loadCache(model: string): Promise<TranslationCache> {
  try {
    const raw = JSON.parse(
      await readFile(path.join(process.cwd(), CACHE_PATH), "utf8"),
    ) as TranslationCache;
    return {
      version: 1,
      model: raw.model || model,
      entries: raw.entries ?? {},
    };
  } catch {
    return { version: 1, model, entries: {} };
  }
}

async function saveCache(cache: TranslationCache): Promise<void> {
  await writeFile(
    path.join(process.cwd(), CACHE_PATH),
    `${JSON.stringify(cache, null, 2)}\n`,
    "utf8",
  );
}

function cacheByHash(cache: TranslationCache): Map<string, string> {
  const map = new Map<string, string>();
  for (const entry of Object.values(cache.entries)) {
    if (entry.sourceHash && hasHangul(entry.translation)) {
      map.set(entry.sourceHash, entry.translation);
    }
  }
  return map;
}

function promptForJobs(jobs: TranslationJob[]): string {
  return JSON.stringify(
    {
      items: jobs.map((job) => ({
        cacheKey: job.cacheKey,
        kind: job.kind,
        label: job.label,
        source: job.source,
        glossary: job.glossary,
      })),
    },
    null,
    2,
  );
}

async function requestTranslations(
  batch: TranslationJob[],
  model: string,
  apiKey: string,
): Promise<Map<string, string>> {
  const prompt = promptForJobs(batch);
  const maxTokens = Math.min(
    4_000,
    Math.max(400, batch.reduce((sum, job) => sum + Math.ceil(job.source.length * 0.9) + 80, 0)),
  );
  let lastError = "translation request failed";
  for (let attempt = 1; attempt <= MAX_RETRIES; attempt += 1) {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
    try {
      const response = await fetch(OPENAI_CHAT_URL, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${apiKey}`,
          "Content-Type": "application/json",
        },
        signal: controller.signal,
        body: JSON.stringify({
          model,
          temperature: 0.2,
          max_tokens: maxTokens,
          response_format: { type: "json_object" },
          messages: [
            { role: "system", content: TRANSLATION_SYSTEM_PROMPT },
            { role: "user", content: prompt },
          ],
        }),
      });
      const raw = await response.text();
      if (!response.ok) {
        lastError = `OpenAI HTTP ${response.status}`;
        if (response.status !== 429 && response.status < 500) {
          throw new Error(lastError);
        }
        await sleep(Math.min(30_000, 750 * attempt));
        continue;
      }
      const parsed = JSON.parse(raw) as {
        choices?: Array<{ message?: { content?: string | null } }>;
      };
      const content = parsed.choices?.[0]?.message?.content;
      if (!content) {
        lastError = "empty translation response";
        continue;
      }
      const payload = JSON.parse(content) as {
        translations?: Array<{ cacheKey?: string; korean?: string }>;
      };
      const results = new Map<string, string>();
      for (const item of payload.translations ?? []) {
        const korean = trimText(item.korean);
        if (item.cacheKey && korean) {
          results.set(item.cacheKey, korean);
        }
      }
      return results;
    } catch (error) {
      lastError = error instanceof Error ? error.message : "translation request failed";
      await sleep(Math.min(30_000, 750 * attempt));
    } finally {
      clearTimeout(timeout);
    }
  }
  throw new Error(lastError);
}

function planBatches(jobs: TranslationJob[]): TranslationJob[][] {
  const batches: TranslationJob[][] = [];
  let current: TranslationJob[] = [];
  let currentChars = 0;
  for (const job of jobs) {
    const size = job.source.length;
    const shouldFlush =
      current.length > 0 &&
      (size >= SOLO_CHAR_THRESHOLD ||
        current.length >= MAX_BATCH_ITEMS ||
        currentChars + size > MAX_BATCH_CHARS);
    if (shouldFlush) {
      batches.push(current);
      current = [];
      currentChars = 0;
    }
    current.push(job);
    currentChars += size;
    if (size >= SOLO_CHAR_THRESHOLD) {
      batches.push(current);
      current = [];
      currentChars = 0;
    }
  }
  if (current.length > 0) batches.push(current);
  return batches;
}

function renderLocalizedSql(rows: LocalizedRow[]): string {
  const generatedAt = new Date().toISOString();
  const columns = [
    "external_source",
    "external_id",
    "title",
    "title_ko",
    "artist",
    "artist_ko",
    "year_text",
    "movement",
    "period",
    "medium",
    "museum",
    "country",
    "short_description",
    "short_description_ko",
    "historical_context",
    "historical_context_ko",
    "image_url",
    "source_url",
    "image_license",
    "is_public_domain",
  ] as const;
  const coalesce = new Set([
    "title_ko",
    "artist_ko",
    "short_description_ko",
    "historical_context_ko",
    "movement",
    "period",
  ]);
  const header = [
    "-- Generated by scripts/localize-catalog-expansion.ts",
    `-- Generated at: ${generatedAt}`,
    "-- Korean-localized expansion batch for the current 670-row catalog.",
    `-- Valid artworks: ${rows.length}`,
    "-- Paste into the Supabase SQL Editor once.",
    "-- This file does not modify schema and does not write via service-role keys.",
    "-- Keep supabase/catalog-expansion-final.sql as the untranslated backup.",
    "",
  ];
  const statements = rows.map((row) => {
    const values = [
      sqlLiteral(row.external_source),
      sqlLiteral(row.external_id),
      sqlLiteral(row.title),
      sqlLiteral(row.title_ko),
      sqlLiteral(row.artist),
      sqlLiteral(row.artist_ko),
      sqlLiteral(row.year_text),
      sqlLiteral(row.movement),
      sqlLiteral(row.period),
      sqlLiteral(row.medium),
      sqlLiteral(row.museum),
      sqlLiteral(row.country),
      sqlLiteral(row.short_description),
      sqlLiteral(row.short_description_ko),
      sqlLiteral(row.historical_context),
      sqlLiteral(row.historical_context_ko),
      sqlLiteral(row.image_url),
      sqlLiteral(row.source_url),
      sqlLiteral(row.image_license),
      sqlLiteral(row.is_public_domain),
    ];
    const updates = columns
      .filter((column) => column !== "external_source" && column !== "external_id")
      .map((column) =>
        coalesce.has(column)
          ? `  ${column} = COALESCE(EXCLUDED.${column}, public.artworks.${column})`
          : `  ${column} = EXCLUDED.${column}`,
      )
      .join(",\n");
    return [
      `INSERT INTO public.artworks (${columns.join(", ")})`,
      "VALUES (",
      `  ${values.join(",\n  ")}`,
      ")",
      "ON CONFLICT (external_source, external_id)",
      "DO UPDATE SET",
      updates,
      ";",
    ].join("\n");
  });
  return [...header, ...statements, ""].join("\n");
}

function markUnresolved(
  job: TranslationJob,
  titleStat: FillStat,
  descStat: FillStat,
  histStat: FillStat,
): void {
  if (job.kind === "title") titleStat.unresolved += 1;
  if (job.kind === "artwork_description") descStat.unresolved += 1;
  if (job.kind === "historical_context") histStat.unresolved += 1;
}

function applyTranslation(
  row: LocalizedRow,
  job: TranslationJob,
  korean: string,
  titleStat: FillStat,
  descStat: FillStat,
  histStat: FillStat,
  mode: "reused" | "translated",
): void {
  if (job.kind === "title") {
    row.title_ko = korean;
    titleStat[mode] += 1;
    titleStat.covered += 1;
  } else if (job.kind === "artwork_description") {
    row.short_description_ko = korean;
    descStat[mode] += 1;
    descStat.covered += 1;
  } else {
    row.historical_context_ko = korean;
    histStat[mode] += 1;
    histStat.covered += 1;
  }
}

function coverageLine(label: string, stat: FillStat): string {
  const pct = stat.applicable === 0 ? "n/a" : `${Math.round((stat.covered / stat.applicable) * 100)}%`;
  return `- ${label}: ${stat.covered}/${stat.applicable} (${pct}); reused ${stat.reused}, translated ${stat.translated}, unresolved ${stat.unresolved}`;
}

async function main(): Promise<void> {
  await loadLocalEnvFiles();
  const model =
    process.env.OPENAI_TRANSLATE_MODEL?.trim() ||
    process.env.OPENAI_DOCENT_MODEL?.trim() ||
    DEFAULT_MODEL;
  const apiKey = process.env.OPENAI_API_KEY?.trim() ?? "";
  const catalog = await loadArtworkCatalogIndex();
  const selected = await loadSelectedRows();
  const cache = await loadCache(model);
  const hashCache = cacheByHash(cache);

  const titleStat: FillStat = { reused: 0, translated: 0, unresolved: 0, covered: 0, applicable: selected.length };
  const artistStat: FillStat = { reused: 0, translated: 0, unresolved: 0, covered: 0, applicable: selected.length };
  const descStat: FillStat = { reused: 0, translated: 0, unresolved: 0, covered: 0, applicable: 0 };
  const histStat: FillStat = { reused: 0, translated: 0, unresolved: 0, covered: 0, applicable: 0 };

  const localized: LocalizedRow[] = [];
  const pending: TranslationJob[] = [];

  for (const row of selected) {
    const glossary = buildGlossary(row);
    const artistMapped = artistKoFor(row.artist);
    if (artistMapped) {
      artistStat.reused += 1;
      artistStat.covered += 1;
    } else {
      artistStat.unresolved += 1;
    }

    const mappedTitle =
      (hasHangul(row.title) ? row.title : null) ??
      titleKoFromCatalog(row.title, catalog) ??
      famousTitleKo(row.title) ??
      objectTitleKo(row.title, row.medium, row.country) ??
      hashCache.get(sha256(row.title)) ??
      cache.entries[`artworks:${identityKey(row)}:title_ko`]?.translation;
    let titleKo = mappedTitle && hasHangul(mappedTitle) ? mappedTitle : null;
    if (mappedTitle) {
      titleStat.reused += 1;
      titleStat.covered += 1;
    } else {
      pending.push({
        cacheKey: `artworks:${identityKey(row)}:title_ko`,
        sourceHash: sha256(row.title),
        kind: "title",
        id: identityKey(row),
        label: row.title,
        source: row.title,
        glossary,
      });
    }

    const desc = trimText(row.short_description);
    let descKo: string | null = hasHangul(desc) ? desc : null;
    if (desc) {
      descStat.applicable += 1;
      if (descKo) {
        descStat.reused += 1;
        descStat.covered += 1;
      } else {
        const cached = hashCache.get(sha256(desc));
        if (cached) {
          descKo = cached;
          descStat.reused += 1;
          descStat.covered += 1;
        } else {
          pending.push({
            cacheKey: `artworks:${identityKey(row)}:short_description_ko`,
            sourceHash: sha256(desc),
            kind: "artwork_description",
            id: identityKey(row),
            label: row.title,
            source: desc,
            glossary,
          });
        }
      }
    }

    const hist = trimText(row.historical_context);
    let histKo: string | null = hasHangul(hist) ? hist : null;
    if (hist) {
      histStat.applicable += 1;
      if (histKo) {
        histStat.reused += 1;
        histStat.covered += 1;
      } else {
        const cached = hashCache.get(sha256(hist));
        if (cached) {
          histKo = cached;
          histStat.reused += 1;
          histStat.covered += 1;
        } else {
          pending.push({
            cacheKey: `artworks:${identityKey(row)}:historical_context_ko`,
            sourceHash: sha256(hist),
            kind: "historical_context",
            id: identityKey(row),
            label: row.title,
            source: hist,
            glossary,
          });
        }
      }
    }

    localized.push({
      ...row,
      title_ko: titleKo,
      artist_ko: artistMapped,
      short_description_ko: descKo,
      historical_context_ko: histKo,
    });
  }

  const byId = new Map(localized.map((row) => [identityKey(row), row]));
  const stillPending = pending.filter((job) => {
    const cached = cache.entries[job.cacheKey];
    if (cached && cached.sourceHash === job.sourceHash && hasHangul(cached.translation)) {
      const row = byId.get(job.id);
      if (!row) return false;
      applyTranslation(row, job, cached.translation, titleStat, descStat, histStat, "reused");
      return false;
    }
    return true;
  });
  if (apiKey && stillPending.length > 0) {
    const batches = planBatches(stillPending);
    console.log(`Translating ${stillPending.length} remaining fields in ${batches.length} batches...`);
    for (const [index, batch] of batches.entries()) {
      console.log(`batch ${index + 1}/${batches.length}`);
      try {
        const results = await requestTranslations(batch, model, apiKey);
        for (const job of batch) {
          const korean = results.get(job.cacheKey);
          const row = byId.get(job.id);
          if (!row || !korean) {
            markUnresolved(job, titleStat, descStat, histStat);
            continue;
          }
          cache.entries[job.cacheKey] = {
            sourceHash: job.sourceHash,
            translation: korean,
            updatedAt: new Date().toISOString(),
          };
          applyTranslation(row, job, korean, titleStat, descStat, histStat, "translated");
        }
        await saveCache(cache);
      } catch (error) {
        console.warn(
          `batch ${index + 1} failed (${error instanceof Error ? error.message : "unknown"}); continuing`,
        );
        for (const job of batch) {
          markUnresolved(job, titleStat, descStat, histStat);
        }
      }
      await sleep(REQUEST_GAP_MS);
    }
  } else if (!apiKey) {
    console.warn("OPENAI_API_KEY is not set; writing mapping-only Korean fields.");
    titleStat.unresolved += stillPending.filter((job) => job.kind === "title").length;
    descStat.unresolved += stillPending.filter((job) => job.kind === "artwork_description").length;
    histStat.unresolved += stillPending.filter((job) => job.kind === "historical_context").length;
  }

  const finalRows = [...byId.values()];
  const sqlPath = await writeSeedFile(OUTPUT_SQL, renderLocalizedSql(finalRows));
  const unresolvedFields =
    titleStat.unresolved + artistStat.unresolved + descStat.unresolved + histStat.unresolved;
  const report = [
    "# Catalog expansion Korean localization",
    "",
    "Generated by `scripts/localize-catalog-expansion.ts`.",
    "SQL was not applied to Supabase.",
    "",
    `- Final artworks: ${finalRows.length}`,
    coverageLine("title_ko", titleStat),
    coverageLine("artist_ko", artistStat),
    coverageLine("short_description_ko", descStat),
    coverageLine("historical_context_ko", histStat),
    `- Reused mapping/cache count: ${titleStat.reused + artistStat.reused + descStat.reused + histStat.reused}`,
    `- Translated count: ${titleStat.translated + artistStat.translated + descStat.translated + histStat.translated}`,
    `- Unresolved Korean fields: ${unresolvedFields}`,
    `- Expected final catalog total: ${670 + finalRows.length}`,
    "",
    `Output SQL: ${sqlPath}`,
    "Untranslated backup: supabase/catalog-expansion-final.sql",
    "",
  ].join("\n");
  await writeSeedFile(OUTPUT_REPORT, report);
  console.log(report);
}

if (process.argv[1]?.replaceAll("\\", "/").endsWith("localize-catalog-expansion.ts")) {
  main().catch((error: unknown) => {
    console.error(error);
    process.exitCode = 1;
  });
}
