import {
  artworkDisplayArtist,
  artworkDisplayMedium,
  artworkDisplayMovement,
  artworkDisplayTitle,
  artworkMuseumName,
  artworkYearLabel,
  type Artwork,
  type ArtworkDocentFacts,
} from "@/lib/artwork";
import {
  IdentifyServiceError,
} from "@/lib/analyze-artwork-image";
import { extractJsonObject } from "@/lib/artwork-identify";
import { lookupCatalogArtworkByUserHint } from "@/lib/artwork-identify-label.server";
import {
  EMPTY_VISUAL_READING,
  IDENTIFY_ERROR_MESSAGE,
  type ArtworkIdentifyAnalysis,
  type NoMatchCatalogMatch,
  type NoMatchFollowUpExplanation,
  type NoMatchVisualExplanation,
  type PersonalArtworkMetadataSource,
} from "@/lib/artwork-identify-types";
import { buildNoMatchVisualFallback } from "@/lib/artwork-identify-visual";
import {
  getPublicArtworkDocentFacts,
} from "@/lib/supabase-artworks";
import {
  EXPLAIN_FOLLOWUP_MAX_OUTPUT_TOKENS,
  EXPLAIN_VISUAL_MAX_OUTPUT_TOKENS,
} from "@/lib/ai-token-limits";

const OPENAI_CHAT_URL = "https://api.openai.com/v1/chat/completions";
const EXPLAIN_TIMEOUT_MS = 22_000;

const VISUAL_SYSTEM_PROMPT = `당신은 미술관 도슨트입니다. 사진에서 보이는 시각적 특징만 한국어로 설명합니다.

JSON만 반환하세요:
{
  "scene": string,
  "color": string,
  "brushwork": string,
  "features": string,
  "similarStyle": string,
  "viewing": string
}

각 필드는 아래 절의 본문입니다.
- scene: 장면과 구도
- color: 색감과 빛
- brushwork: 붓질과 표현 방식. 입체 오브제라면 표면·제작 흔적.
- features: 눈여겨볼 특징. 지금 이 이미지를 볼 때 어디에 주목하면 좋은지.
- similarStyle: 비슷한 화풍. 가능한 시각적 사조/운동, 시각적으로 비슷한 유명 작가 1–3명, 왜 닮아 보이는지.
- viewing: 감상 포인트. 전체를 먼저 보고, 붓질·색의 관계를 살피고, 한 걸음 물러나 전체 인상을 비교하는 등 실질적인 보는 방법 2–3가지.

분량:
- 5–6개 절, 절마다 2–3문장
- 전체 10–15문장, 한글 약 700–1100자
- 한 줄짜리 짧은 절로 끝내지 말 것
- 모바일에서 읽히도록 자연스러운 구어체("~보여요", "~느껴져요")

중요:
- 시각적 유사일 뿐 식별이 아닙니다.
- "이 작품은 모네의 작품입니다"처럼 쓰지 마세요.
- "모네의 작품들과 시각적으로 닮은 특징이 있어요"처럼 쓰세요.
- 작품명, 작가, 제작 연도, 미술관, 소장 내력, 작가 의도를 지어내지 마세요.
- 사진 식별 단계의 제목/작가 추측은 사실이 아닙니다. 쓰지 마세요.
- JSON만 출력하세요.`;

const FOLLOWUP_SYSTEM_PROMPT = `당신은 미술관 도슨트입니다. 사용자가 확인한 작가/작품명과 사진의 시각 분석을 바탕으로 더 깊은 설명을 한국어로 작성합니다.

JSON만 반환하세요:
{
  "understanding": string,
  "artistTraits": string,
  "viewingPoints": string,
  "relatedWorks": string
}

절:
- understanding: 작품 이해하기
- artistTraits: 작가의 특징
- viewingPoints: 이 작품에서 볼 포인트
- relatedWorks: 함께 보면 좋은 작품과 화풍

분량: 한글 약 700–1100자, 유용한 문장 8–12개. 짧은 요약으로 끝내지 말 것.

규칙:
- 작가명/작품명은 검증된 카탈로그 데이터가 아닙니다. USER-PROVIDED 또는 IMAGE-EXTRACTED 후 사용자 확인입니다.
- IMAGE-EXTRACTED이고 카탈로그 매칭이 없으면 반드시 "사진에서 읽고 사용자가 확인한 정보를 기준으로 설명하면"으로 시작하거나 그 취지로 쓰세요.
- USER-PROVIDED이고 카탈로그 매칭이 없으면 "입력해주신 정보를 기준으로 설명하면", "일반적으로 알려진 작가의 특징을 기준으로 보면"처럼 쓰세요.
- 검증된 카탈로그 자료가 있을 때만 연도, 매체, 사조, 소장처를 사실로 말하세요.
- 사진 안내문에서 읽은 연도·미술관·기관명은 확인되지 않았습니다. 사실로 말하지 마세요.
- 자료가 없으면 정확한 연도, 미술관 소장, 인용문, 소장 내력, 확인되지 않은 작가 의도를 만들지 마세요.
- 이 단계도 사진 속 작품을 확정 식별한 것이 아닙니다.
- JSON만 출력하세요.`;

export async function generateNoMatchVisualExplanation(params: {
  analysis: ArtworkIdentifyAnalysis;
  imageBase64?: string;
  mimeType?: string;
}): Promise<NoMatchVisualExplanation> {
  try {
    const generated = await requestExplanationJson({
      system: VISUAL_SYSTEM_PROMPT,
      userText: visualUserPrompt(params.analysis),
      imageBase64: params.imageBase64,
      mimeType: params.mimeType,
      maxTokens: EXPLAIN_VISUAL_MAX_OUTPUT_TOKENS,
    });
    const parsed = parseVisualExplanation(generated);
    if (parsed) {
      return parsed;
    }
  } catch {
    // Fall through to local fallback.
  }
  return buildNoMatchVisualFallback(params.analysis);
}

export async function generateNoMatchFollowUpExplanation(params: {
  analysis: ArtworkIdentifyAnalysis;
  visualExplanation: NoMatchVisualExplanation | null;
  userArtist: string | null;
  userTitle: string | null;
  infoSource?: PersonalArtworkMetadataSource;
  imageBase64?: string;
  mimeType?: string;
}): Promise<{
  explanation: NoMatchFollowUpExplanation;
  catalogMatch: NoMatchCatalogMatch | null;
  userArtist: string | null;
  userTitle: string | null;
}> {
  const userArtist = trimToNull(params.userArtist);
  const userTitle = trimToNull(params.userTitle);
  const infoSource = params.infoSource ?? "user_entered";
  const catalogArtwork = await lookupCatalogArtworkByUserHint({
    artist: userArtist,
    title: userTitle,
  });
  const catalogMatch = catalogArtwork
    ? {
        id: catalogArtwork.id,
        title: artworkDisplayTitle(catalogArtwork),
        artist: artworkDisplayArtist(catalogArtwork),
      }
    : null;
  const catalogFacts = catalogArtwork
    ? await getPublicArtworkDocentFacts(catalogArtwork.id).catch(() => null)
    : null;

  try {
    const generated = await requestExplanationJson({
      system: FOLLOWUP_SYSTEM_PROMPT,
      userText: followUpUserPrompt({
        analysis: params.analysis,
        visualExplanation: params.visualExplanation,
        userArtist,
        userTitle,
        infoSource,
        catalogArtwork,
        catalogFacts,
      }),
      imageBase64: params.imageBase64,
      mimeType: params.mimeType,
      maxTokens: EXPLAIN_FOLLOWUP_MAX_OUTPUT_TOKENS,
    });
    const parsed = parseFollowUpExplanation(generated);
    if (parsed) {
      return {
        explanation: parsed,
        catalogMatch,
        userArtist,
        userTitle,
      };
    }
  } catch {
    // Fall through to local fallback.
  }

  return {
    explanation: buildFollowUpFallback({
      userArtist,
      userTitle,
      infoSource,
      catalogArtwork,
      catalogFacts,
    }),
    catalogMatch,
    userArtist,
    userTitle,
  };
}

export { lookupCatalogArtworkByUserHint };

function visualUserPrompt(analysis: ArtworkIdentifyAnalysis): string {
  const reading = {
    ...EMPTY_VISUAL_READING,
    ...analysis.visualReading,
  };
  return [
    "사진 속 작품을 도슨트처럼 설명해 주세요. 식별하지 마세요.",
    `보이는 색감: ${reading.colors ?? "(없음)"}`,
    `구도: ${reading.composition ?? "(없음)"}`,
    `표현 방식: ${reading.technique ?? "(없음)"}`,
    `소재: ${reading.subjects ?? "(없음)"}`,
    `미술적 특징: ${reading.artisticTraits ?? "(없음)"}`,
    `시각적 사조 힌트(확정 아님): ${analysis.possibleMovement ?? "(없음)"}`,
    `보이는 요소: ${(analysis.visualFeatures ?? []).join(", ") || "(없음)"}`,
    analysis.objectVisual
      ? `입체 오브제 관찰: ${JSON.stringify(analysis.objectVisual)}`
      : "회화/판화/소묘로 보이면 objectVisual은 없습니다.",
  ].join("\n");
}

function followUpUserPrompt(params: {
  analysis: ArtworkIdentifyAnalysis;
  visualExplanation: NoMatchVisualExplanation | null;
  userArtist: string | null;
  userTitle: string | null;
  infoSource: PersonalArtworkMetadataSource;
  catalogArtwork: Artwork | null;
  catalogFacts: ArtworkDocentFacts | null;
}): string {
  const reading = {
    ...EMPTY_VISUAL_READING,
    ...params.analysis.visualReading,
  };
  const visualText = params.visualExplanation
    ? JSON.stringify(params.visualExplanation)
    : "(없음)";
  const fromImageLabel = params.infoSource === "image_label";
  const catalogBlock = params.catalogArtwork
    ? formatCatalogFacts(params.catalogArtwork, params.catalogFacts)
    : fromImageLabel
      ? "NO verified catalog match. Treat artist/title as image-extracted metadata confirmed by the user, not catalog facts."
      : "NO verified catalog match. Treat artist/title as unverified user-provided information.";
  const extracted = params.analysis.visibleText;

  return [
    fromImageLabel
      ? "IMAGE-EXTRACTED metadata confirmed by the user (not verified catalog data):"
      : "USER-PROVIDED 정보(검증된 카탈로그 데이터가 아님):",
    `작가명: ${params.userArtist ?? "(없음)"}`,
    `작품명: ${params.userTitle ?? "(없음)"}`,
    fromImageLabel
      ? "If there is no verified catalog match, phrase the explanation as: 사진에서 읽고 사용자가 확인한 정보를 기준으로 설명하면..."
      : "",
    extracted
      ? [
          "Other image-extracted fields (NOT facts; do not state year/museum unless catalog verifies them):",
          `visibleText: ${extracted.visibleText ?? "(없음)"}`,
          `detectedYear: ${extracted.detectedYear ?? "(없음)"}`,
          `detectedMuseumOrInstitution: ${extracted.detectedMuseumOrInstitution ?? "(없음)"}`,
          `textConfidence: ${extracted.textConfidence}`,
        ].join("\n")
      : "",
    "",
    "원래 시각 분석:",
    `색감: ${reading.colors ?? "(없음)"}`,
    `구도: ${reading.composition ?? "(없음)"}`,
    `표현 방식: ${reading.technique ?? "(없음)"}`,
    `소재: ${reading.subjects ?? "(없음)"}`,
    `미술적 특징: ${reading.artisticTraits ?? "(없음)"}`,
    "",
    `시각 설명: ${visualText}`,
    "",
    catalogBlock,
  ]
    .filter((line) => line !== "")
    .join("\n");
}

function formatCatalogFacts(
  artwork: Artwork,
  facts: ArtworkDocentFacts | null,
): string {
  const profile = facts?.artistProfile;
  const related =
    facts?.sameArtistWorks
      .map((work) => work.title_ko || work.title)
      .filter(Boolean)
      .slice(0, 5)
      .join(", ") || "(없음)";

  return [
    "VERIFIED CATALOG DATA for the named work (not photo identification):",
    `title: ${artworkDisplayTitle(artwork)}`,
    `artist: ${artworkDisplayArtist(artwork)}`,
    `year: ${artworkYearLabel(artwork) ?? "(자료 없음)"}`,
    `movement: ${artworkDisplayMovement(artwork) ?? artwork.movement ?? "(자료 없음)"}`,
    `medium: ${artworkDisplayMedium(artwork) ?? artwork.medium ?? "(자료 없음)"}`,
    `museum: ${artworkMuseumName(artwork) ?? "(자료 없음)"}`,
    `short_description: ${artwork.short_description_ko ?? artwork.short_description ?? "(자료 없음)"}`,
    `historical_context: ${facts?.historical_context ?? "(자료 없음)"}`,
    `artist_profile: ${
      profile
        ? [profile.name_ko ?? profile.name, profile.lifespan, profile.movement, profile.bio]
            .filter(Boolean)
            .join(" / ")
        : "(자료 없음)"
    }`,
    `same_artist_works: ${related}`,
  ].join("\n");
}

function buildFollowUpFallback(params: {
  userArtist: string | null;
  userTitle: string | null;
  infoSource: PersonalArtworkMetadataSource;
  catalogArtwork: Artwork | null;
  catalogFacts: ArtworkDocentFacts | null;
}): NoMatchFollowUpExplanation {
  const who = params.userArtist ?? "입력해주신 작가";
  const work = params.userTitle ?? "이 작품";
  const catalog = params.catalogArtwork;
  const basis =
    params.infoSource === "image_label"
      ? "사진에서 읽고 사용자가 확인한 정보를 기준으로 설명하면"
      : "입력해주신 정보를 기준으로 설명하면";

  if (catalog) {
    const year = artworkYearLabel(catalog);
    const movement = artworkDisplayMovement(catalog) ?? catalog.movement;
    const medium = artworkDisplayMedium(catalog) ?? catalog.medium;
    const related =
      params.catalogFacts?.sameArtistWorks
        .map((item) => item.title_ko || item.title)
        .filter(Boolean)
        .slice(0, 3) ?? [];
    return {
      understanding: `${basis} 데이터베이스에서 찾아 설명하면, ${artworkDisplayArtist(catalog)}의 ${artworkDisplayTitle(catalog)}와 이름이 강하게 맞아요.${year ? ` 확인된 자료의 제작 시기는 ${year}예요.` : ""} ${medium ? `매체는 ${medium}로 알려져 있어요.` : "매체는 확인된 자료 범위에서만 말할 수 있어요."} 다만 이 설명이 사진 속 작품을 새로 식별한 결과는 아니에요.`,
      artistTraits: `일반적으로 알려진 작가의 특징을 자료와 함께 보면, ${artworkDisplayArtist(catalog)}${movement ? `는 ${movement}와 자주 연결돼요.` : "의 작업에서 반복되는 시각적 습관이 있어요."} ${params.catalogFacts?.artistProfile?.bio ? "작가 소개에 적힌 범위 안에서만 배경을 말할 수 있어요." : "확인된 작가 소개가 많지 않아, 개인사나 숨은 의도까지 단정하지는 않을게요."} 색과 형태를 다루는 방식은 같은 작가의 다른 작품과 비교할 때 더 분명해져요.`,
      viewingPoints: `이 작품에서 볼 포인트는 먼저 전체 구도를 한눈에 읽고, 그다음 색과 붓질이 맞닿는 자리를 천천히 살피는 거예요. 사진에서 보였던 시각적 특징과 자료에 적힌 작품 정보를 나란히 두면, 어느 부분이 잘 맞는지 가늠하기 쉬워요. 세부를 본 뒤에는 한 걸음 물러나 처음 받은 인상을 다시 비교해 보세요.`,
      relatedWorks:
        related.length > 0
          ? `함께 보면 좋은 작품으로는 ${related.join(", ")}을 들 수 있어요. 같은 작가의 다른 화면과 비교하면 소재나 색의 선택이 어떻게 달라지는지 보여요. ${movement ? `${movement} 화풍의 다른 작품들과 나란히 두어도 도움이 돼요.` : "비슷한 분위기의 작품과 함께 보면 이 화면의 특징이 더 잘 드러나요."}`
          : `함께 보면 좋은 작품은 같은 작가의 다른 화면, 그리고 비슷한 화풍의 작품들예요. 구도와 색의 온도를 비교하면 이 작품만의 리듬이 더 분명해져요. 자료에 없는 유명작을 억지로 연결하지는 않을게요.`,
    };
  }

  return {
    understanding: `${basis}, ${who}${params.userTitle ? `의 ${work}` : ""}에 해당하는 작품으로 보고 이야기를 이어갈 수 있어요. 다만 데이터베이스에서 같은 이름과 강하게 맞는 작품을 확인하지는 못했어요. 정확한 제작 시기나 소장처는 현재 자료만으로는 단정하지 않을게요.`,
    artistTraits: `일반적으로 알려진 작가의 특징을 기준으로 보면, ${who}의 작업에서 자주 거론되는 색·구도·필치의 습관을 참고할 수 있어요. 이는 널리 알려진 인상에 기대는 설명일 뿐, 이 사진이 그 작가의 특정 작품이라고 확정한 것은 아니에요. 확인되지 않은 일화나 인용, 숨은 의도는 덧붙이지 않을게요.`,
    viewingPoints: `이 작품에서 볼 포인트는 먼저 전체 장면을 한눈에 읽고, 그다음 색이 만나는 자리와 붓질·표면의 결을 천천히 살피는 거예요. 확인하신 작가·작품명을 염두에 두되, 지금 사진에서 실제로 보이는 것과 어긋나는 부분은 무리해서 맞추지 마세요. 마지막에는 한 걸음 물러나 전체 인상을 다시 비교해 보면 좋아요.`,
    relatedWorks: `함께 보면 좋은 작품은 ${who}의 다른 화면, 그리고 비슷한 색감이나 구도를 가진 작품들예요. 같은 작가로 알려진 작품들과 나란히 두면 소재와 리듬의 차이를 가늠하기 쉬워요. 자료로 확인되지 않은 제목이나 소장처를 만들어 연결하지는 않을게요.`,
  };
}

async function requestExplanationJson(params: {
  system: string;
  userText: string;
  imageBase64?: string;
  mimeType?: string;
  maxTokens: number;
}): Promise<unknown> {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    throw new IdentifyServiceError(IDENTIFY_ERROR_MESSAGE, 500);
  }

  const model = process.env.OPENAI_IDENTIFY_MODEL ?? "gpt-4o-mini";
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), EXPLAIN_TIMEOUT_MS);
  const userContent: Array<
    | { type: "text"; text: string }
    | { type: "image_url"; image_url: { url: string; detail: "low" | "high" } }
  > = [{ type: "text", text: params.userText }];

  if (params.imageBase64 && params.mimeType) {
    userContent.push({
      type: "image_url",
      image_url: {
        url: `data:${params.mimeType};base64,${params.imageBase64}`,
        detail: "high",
      },
    });
  }

  let response: Response;
  try {
    response = await fetch(OPENAI_CHAT_URL, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      signal: controller.signal,
      body: JSON.stringify({
        model,
        temperature: 0.4,
        response_format: { type: "json_object" },
        max_tokens: params.maxTokens,
        messages: [
          { role: "system", content: params.system },
          { role: "user", content: userContent },
        ],
      }),
    });
  } catch (error) {
    if (isAbortError(error)) {
      throw new IdentifyServiceError(IDENTIFY_ERROR_MESSAGE, 504);
    }
    throw new IdentifyServiceError(IDENTIFY_ERROR_MESSAGE, 502);
  } finally {
    clearTimeout(timeout);
  }

  if (!response.ok) {
    throw new IdentifyServiceError(IDENTIFY_ERROR_MESSAGE, 502);
  }

  const payload = (await response.json()) as {
    choices?: Array<{ message?: { content?: string | null } }>;
  };
  const content = payload.choices?.[0]?.message?.content;
  if (!content) {
    throw new IdentifyServiceError(IDENTIFY_ERROR_MESSAGE, 502);
  }

  try {
    return extractJsonObject(content);
  } catch {
    throw new IdentifyServiceError(IDENTIFY_ERROR_MESSAGE, 502);
  }
}

export function parseVisualExplanation(
  raw: unknown,
): NoMatchVisualExplanation | null {
  if (!raw || typeof raw !== "object") {
    return null;
  }
  const record = raw as Record<string, unknown>;
  const scene = asSectionText(record.scene ?? record.장면과구도);
  const color = asSectionText(record.color ?? record.색감과빛);
  const brushwork = asSectionText(
    record.brushwork ?? record.technique ?? record.붓질과표현방식,
  );
  const features = asSectionText(record.features ?? record.눈여겨볼특징);
  const similarStyle = asSectionText(
    record.similarStyle ?? record.similar_style ?? record.비슷한화풍,
  );
  const viewing = asSectionText(record.viewing ?? record.감상포인트);
  if (!scene || !color || !brushwork || !features || !similarStyle || !viewing) {
    return null;
  }
  return { scene, color, brushwork, features, similarStyle, viewing };
}

export function parseFollowUpExplanation(
  raw: unknown,
): NoMatchFollowUpExplanation | null {
  if (!raw || typeof raw !== "object") {
    return null;
  }
  const record = raw as Record<string, unknown>;
  const understanding = asSectionText(
    record.understanding ?? record.작품이해하기,
  );
  const artistTraits = asSectionText(
    record.artistTraits ?? record.artist_traits ?? record.작가의특징,
  );
  const viewingPoints = asSectionText(
    record.viewingPoints ?? record.viewing_points ?? record.이작품에서볼포인트,
  );
  const relatedWorks = asSectionText(
    record.relatedWorks ?? record.related_works ?? record.함께보면좋은작품과화풍,
  );
  if (!understanding || !artistTraits || !viewingPoints || !relatedWorks) {
    return null;
  }
  return { understanding, artistTraits, viewingPoints, relatedWorks };
}

function asSectionText(value: unknown): string | null {
  if (typeof value !== "string") {
    return null;
  }
  const trimmed = value.replace(/\s+/g, " ").trim();
  if (trimmed.length < 40) {
    return null;
  }
  return trimmed;
}

function trimToNull(value: string | null | undefined): string | null {
  const trimmed = value?.trim();
  return trimmed ? trimmed : null;
}

function isAbortError(error: unknown): boolean {
  return (
    (error instanceof DOMException && error.name === "AbortError") ||
    (error instanceof Error && error.name === "AbortError")
  );
}
