import type { Artwork } from "@/lib/artwork";
import { parseShortlist, parseVerification } from "@/lib/artwork-identify-match";
import {
  MAX_STAGE2_CANDIDATES,
  MAX_VISUAL_VERIFY_CANDIDATES,
} from "@/lib/artwork-identify-retrieve";
import { MAX_SIMILAR_ARTWORKS } from "@/lib/artwork-identify-similar";
import { getArtworkImageUrls } from "@/lib/artwork-image";
import type {
  ArtworkSimilarWork,
  IdentityVisualVerification,
} from "@/lib/artwork-identify-types";
import {
  IDENTIFY_SIMILAR_RERANK_MAX_OUTPUT_TOKENS,
  IDENTIFY_VERIFY_COMPARE_MAX_OUTPUT_TOKENS,
  IDENTIFY_VERIFY_SHORTLIST_MAX_OUTPUT_TOKENS,
} from "@/lib/ai-token-limits";

const DIRECT_COMPARE_LIMIT = 6;
const VERIFY_TIMEOUT_MS = 20_000;
const OPENAI_CHAT_URL = "https://api.openai.com/v1/chat/completions";
export const MAX_VERIFY_CANDIDATES = MAX_VISUAL_VERIFY_CANDIDATES;

export type { IdentityVisualVerification };

type CatalogImage = {
  artwork: Artwork;
  imageUrl: string;
};

const STAGE1_PROMPT = `You shortlist catalog photographs that might depict the SAME artwork as the user photograph.

Return JSON only:
{
  "shortlistIds": string[]
}

Rules:
- Compare the uploaded photograph to each catalog IMAGE. Composition decides: subject placement, sky vs land, night vs day, architecture, figures, distinctive objects.
- Title and artist text are labels only. Do not pick because names match.
- Same artist, movement, palette, or swirling brushwork is NOT enough.
- shortlistIds must contain 2 to 4 of the provided catalog ids.
- If none are compositionally close, return {"shortlistIds":[]}.
- Never invent an id. Output JSON only.`;

const STAGE2_PROMPT = `You verify whether a photographed artwork is the SAME physical composition as one catalog image.

Return JSON only:
{
  "matchId": string | null,
  "confidence": "high" | "medium" | "low"
}

Rules:
- Look at the uploaded photograph and each catalog IMAGE. Choose the catalog id whose image depicts the SAME artwork.
- Compare composition: subject placement, sky vs land, night vs day, architecture, figures, distinctive objects.
- Title and artist text are labels only. Do not choose from names.
- Same artist, style, palette, or similar composition is NOT enough.
- A night village with a flame-like cypress, crescent moon, and swirling sky is not a sunlit wheat field with cypresses.
- If the photographed composition does not match any catalog image, matchId must be null.
- matchId must be one of the provided catalog ids, or null. Never invent an id.
- Output JSON only.`;

const SIMILAR_OBJECT_PROMPT = `You rank catalog photographs that RESEMBLE the photographed object. They are similar works, not the same object.

Return JSON only:
{
  "rankedIds": string[],
  "reasons": { [id: string]: string }
}

Rules:
- Rank by visual similarity: silhouette, proportions, material/color, neck/rim/base, and decoration.
- Do NOT treat similarity as identity. Never claim it is the same object.
- Title and artist text are labels only. Do not rank because names match.
- Prefer the same object category (for example ceramic vessels) over paintings.
- rankedIds: best first, at most 3 ids from the provided catalog list.
- reasons: optional short Korean phrases such as "둥근 형태와 백색 유약이 비슷해요." or "짧은 목과 넓은 몸체가 유사해요."
- Output JSON only.`;

export async function verifyIdentityAgainstImages(params: {
  imageBase64: string;
  mimeType: string;
  candidates: Artwork[];
}): Promise<IdentityVisualVerification> {
  const catalog = await catalogImages(params.candidates);
  if (catalog.length === 0) {
    return { matchId: null, confidence: "low", skipped: true, skipReason: "no_images" };
  }

  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    return { matchId: null, confidence: "low", skipped: true, skipReason: "no_api_key" };
  }

  const photoUrl = `data:${params.mimeType};base64,${params.imageBase64}`;
  const stage2 =
    catalog.length <= DIRECT_COMPARE_LIMIT
      ? catalog
      : await shortlistCatalog({
          apiKey,
          photoUrl,
          catalog,
        });

  if (stage2.length === 0) {
    return { matchId: null, confidence: "low" };
  }

  return compareCatalogImages({
    apiKey,
    photoUrl,
    catalog: stage2,
  });
}

export async function rerankSimilarObjectArtworks(params: {
  imageBase64: string;
  mimeType: string;
  candidates: ArtworkSimilarWork[];
}): Promise<ArtworkSimilarWork[]> {
  const fallback = params.candidates.slice(0, MAX_SIMILAR_ARTWORKS);
  const catalog = await catalogImages(params.candidates);
  if (catalog.length === 0) {
    return fallback;
  }

  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    return fallback;
  }

  const raw = await requestJson({
    apiKey,
    prompt: SIMILAR_OBJECT_PROMPT,
    content: buildComparisonContent({
      photoUrl: `data:${params.mimeType};base64,${params.imageBase64}`,
      catalog,
      intro:
        "User photograph of an object. Then catalog IMAGES follow. Rank ids whose IMAGES resemble the photographed object. Similarity is not identity.",
    }),
    maxTokens: IDENTIFY_SIMILAR_RERANK_MAX_OUTPUT_TOKENS,
  });
  if (raw == null) {
    return fallback;
  }

  const rankedIds = parseSimilarObjectRanking(
    raw,
    catalog.map((item) => item.artwork.id),
    MAX_SIMILAR_ARTWORKS,
  );
  if (rankedIds.length === 0) {
    return fallback;
  }

  const byId = new Map(
    params.candidates.map((artwork) => [artwork.id, artwork]),
  );
  const reasons = similarObjectReasons(raw);
  const ranked: ArtworkSimilarWork[] = [];
  for (const id of rankedIds) {
    const artwork = byId.get(id);
    if (!artwork) {
      continue;
    }
    ranked.push({
      ...artwork,
      similarReason: reasons[id] ?? artwork.similarReason ?? null,
    });
  }

  return ranked.length > 0 ? ranked : fallback;
}

function parseSimilarObjectRanking(
  raw: unknown,
  allowedIds: string[],
  limit: number,
): string[] {
  if (!raw || typeof raw !== "object") {
    return [];
  }

  const record = raw as Record<string, unknown>;
  const value =
    record.rankedIds ??
    record.ranked_ids ??
    record.shortlistIds ??
    record.ids;
  const allowed = new Set(allowedIds);
  const ids = Array.isArray(value) ? value : typeof value === "string" ? [value] : [];
  const picked: string[] = [];

  for (const item of ids) {
    if (typeof item !== "string") {
      continue;
    }
    const id = item.trim();
    if (!id || /^(none|null|unknown)$/i.test(id) || !allowed.has(id)) {
      continue;
    }
    if (!picked.includes(id)) {
      picked.push(id);
    }
    if (picked.length >= limit) {
      break;
    }
  }

  return picked;
}

function similarObjectReasons(raw: unknown): Record<string, string> {
  if (!raw || typeof raw !== "object") {
    return {};
  }
  const record = raw as Record<string, unknown>;
  const value = record.reasons;
  if (!value || typeof value !== "object") {
    return {};
  }

  const reasons: Record<string, string> = {};
  for (const [id, reason] of Object.entries(value as Record<string, unknown>)) {
    if (typeof reason !== "string") {
      continue;
    }
    const trimmed = reason.trim();
    if (!trimmed || /이 작품이 맞나요/.test(trimmed)) {
      continue;
    }
    reasons[id] = trimmed;
  }
  return reasons;
}

async function shortlistCatalog(params: {
  apiKey: string;
  photoUrl: string;
  catalog: CatalogImage[];
}): Promise<CatalogImage[]> {
  const ids = await requestShortlist({
    apiKey: params.apiKey,
    photoUrl: params.photoUrl,
    catalog: params.catalog,
    limit: MAX_STAGE2_CANDIDATES,
  });
  if (ids.length === 0) {
    return params.catalog.slice(0, MAX_STAGE2_CANDIDATES);
  }

  const picked = params.catalog.filter((item) => ids.includes(item.artwork.id));
  return picked.length > 0 ? picked : params.catalog.slice(0, MAX_STAGE2_CANDIDATES);
}

async function requestShortlist(params: {
  apiKey: string;
  photoUrl: string;
  catalog: CatalogImage[];
  limit: number;
}): Promise<string[]> {
  const content = buildComparisonContent({
    photoUrl: params.photoUrl,
    catalog: params.catalog,
    intro:
      "User photograph of the artwork. Then catalog IMAGES follow. Shortlist ids whose IMAGES show the same composition.",
  });

  const raw = await requestJson({
    apiKey: params.apiKey,
    prompt: STAGE1_PROMPT,
    content,
    maxTokens: IDENTIFY_VERIFY_SHORTLIST_MAX_OUTPUT_TOKENS,
  });
  if (raw == null) {
    return [];
  }

  return parseShortlist(
    raw,
    params.catalog.map((item) => item.artwork.id),
    params.limit,
  );
}

async function compareCatalogImages(params: {
  apiKey: string;
  photoUrl: string;
  catalog: CatalogImage[];
}): Promise<IdentityVisualVerification> {
  const content = buildComparisonContent({
    photoUrl: params.photoUrl,
    catalog: params.catalog,
    intro:
      "User photograph of the artwork. Then catalog IMAGES follow. Choose the catalog IMAGE that depicts the SAME artwork, or null.",
  });

  const raw = await requestJson({
    apiKey: params.apiKey,
    prompt: STAGE2_PROMPT,
    content,
    maxTokens: IDENTIFY_VERIFY_COMPARE_MAX_OUTPUT_TOKENS,
  });
  if (raw == null) {
    return { matchId: null, confidence: "low", skipped: true, skipReason: "request_failed" };
  }

  return parseVerification(
    raw,
    params.catalog.map((item) => item.artwork.id),
  );
}

function buildComparisonContent(params: {
  photoUrl: string;
  catalog: CatalogImage[];
  intro: string;
}): Array<Record<string, unknown>> {
  const content: Array<Record<string, unknown>> = [
    { type: "text", text: params.intro },
    { type: "image_url", image_url: { url: params.photoUrl, detail: "low" } },
  ];

  for (const item of params.catalog) {
    content.push({
      type: "text",
      text: `id: ${item.artwork.id}\ntitle: ${item.artwork.title}\nartist: ${item.artwork.artist ?? ""}`,
    });
    content.push({
      type: "image_url",
      image_url: { url: item.imageUrl, detail: "low" },
    });
  }

  return content;
}

async function requestJson(params: {
  apiKey: string;
  prompt: string;
  content: Array<Record<string, unknown>>;
  maxTokens: number;
}): Promise<unknown | null> {
  const model = process.env.OPENAI_IDENTIFY_MODEL ?? "gpt-4o-mini";
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), VERIFY_TIMEOUT_MS);

  try {
    const response = await fetch(OPENAI_CHAT_URL, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${params.apiKey}`,
        "Content-Type": "application/json",
      },
      signal: controller.signal,
      body: JSON.stringify({
        model,
        temperature: 0,
        response_format: { type: "json_object" },
        max_tokens: params.maxTokens,
        messages: [
          { role: "system", content: params.prompt },
          { role: "user", content: params.content },
        ],
      }),
    });

    if (!response.ok) {
      const body = await response.text().catch(() => "");
      console.warn(
        "[identify-verify] openai status",
        response.status,
        body.slice(0, 300),
      );
      return null;
    }

    const payload = (await response.json()) as {
      choices?: Array<{ message?: { content?: string | null } }>;
    };
    const raw = payload.choices?.[0]?.message?.content;
    if (!raw) {
      return null;
    }
    return extractJsonObject(raw);
  } catch (error) {
    console.warn(
      "[identify-verify] request failed",
      error instanceof Error ? error.name : "unknown",
    );
    return null;
  } finally {
    clearTimeout(timeout);
  }
}

async function catalogImages(candidates: Artwork[]): Promise<CatalogImage[]> {
  const selected = candidates.slice(0, MAX_VERIFY_CANDIDATES);
  const resolved = await Promise.all(
    selected.map(async (artwork) => {
      const imageUrl = await resolveCatalogImage(artwork);
      return imageUrl ? { artwork, imageUrl } : null;
    }),
  );
  return resolved.filter((item): item is CatalogImage => item !== null);
}

async function resolveCatalogImage(artwork: Artwork): Promise<string | null> {
  const raw = artwork.image_url?.trim() ?? "";
  if (/^data:image\/(gif|jpeg|jpg|png|webp);base64,/i.test(raw)) {
    return raw;
  }

  const remote = getArtworkImageUrls(artwork, "card").candidates[0]?.url ?? raw;
  if (!remote || !/^https?:\/\//i.test(remote)) {
    return null;
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 5_000);
  try {
    const response = await fetch(remote, {
      signal: controller.signal,
      headers: {
        Accept: "image/*",
        "User-Agent": "AI-Docent/1.0 (artwork identification)",
      },
    });
    if (!response.ok) {
      return null;
    }
    const contentType = (response.headers.get("content-type") ?? "image/jpeg")
      .split(";")[0]
      ?.trim()
      .toLowerCase();
    if (!contentType || !contentType.startsWith("image/")) {
      return null;
    }
    const bytes = Buffer.from(await response.arrayBuffer());
    if (bytes.length < 32 || bytes.length > 1_200_000) {
      return null;
    }
    const mime =
      contentType === "image/jpg" ? "image/jpeg" : contentType;
    return `data:${mime};base64,${bytes.toString("base64")}`;
  } catch {
    return null;
  } finally {
    clearTimeout(timeout);
  }
}

function extractJsonObject(text: string): unknown {
  const trimmed = text.trim();
  const fenced = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
  const payload = fenced?.[1]?.trim() ?? trimmed;
  const start = payload.indexOf("{");
  const end = payload.lastIndexOf("}");
  if (start < 0 || end <= start) {
    return null;
  }
  return JSON.parse(payload.slice(start, end + 1)) as unknown;
}
