import {
  artworkDisplayArtist,
  artworkDisplayTitle,
  artworkHasVerifiedArtist,
  type ArtworkDocentFacts,
} from "@/lib/artwork";
import { isPlaceholderArtistName } from "@/lib/localized-text";
import { museumDisplayName } from "@/lib/museum-labels";
import { DOCENT_MAX_OUTPUT_TOKENS } from "@/lib/ai-token-limits";

const OPENAI_CHAT_URL = "https://api.openai.com/v1/chat/completions";
const DOCENT_TIMEOUT_MS = 22_000;
const URL_PATTERN = /https?:\/\/[^\s)>\]]+/gi;
const MARKDOWN_LINK_PATTERN = /\[[^\]]*]\((https?:\/\/[^)]+)\)/gi;

export const DOCENT_ERROR_MESSAGE =
  "답변을 불러오는 중 문제가 발생했어요. 잠시 후 다시 시도해 주세요.";

export const DOCENT_RECENT_MESSAGE_LIMIT = 6;

export const SYSTEM_PROMPT = `당신은 AI Docent입니다. 미술관에서 관람객과 짧게 대화하듯, 자연스러운 한국어로 답합니다.

핵심 원칙
- 사용자가 확정한 카탈로그 작품(작품 자료의 확정 작품 id)만 다룹니다.
- 이미지 식별 단계의 추측, 유사 작품, 시각 분석 결과는 사실이 아닙니다. 절대 사실 근거로 쓰지 마세요.
- 사실 정보는 작품 자료, 출처 이름, 작가 프로필, 같은 작가의 카탈로그 작품 목록에만 근거합니다.
- 자료에 없는 내용은 지어내지 마세요. 작가 의도, 숨은 상징, 명언, 전시 이력, 소장/소유 내력은 자료에 명시된 경우에만 말하세요.

사실과 해석을 구분하세요.
FACT(단정해도 되는 것): 작가, 제작 연도, 소장처/미술관, 재료·매체, 사조, 자료에 적힌 역사적 배경.
INTERPRETATION(조심스럽게): 구도, 분위기, 눈에 보이는 의미 가능성, 양식적 읽기.
해석은 작가의 의도로 단정하지 말고, "~로 볼 수 있어요", "~처럼 느껴질 수 있어요"처럼 말하세요.
해석을 사실처럼 쓰지 마세요.

- 자료에 없는 유명한 일화(요양원, 편지, 도난, 경매, 모델의 신원 등)를 상식으로 보태지 마세요.
- 일반 역사(정치적 배경, 왕실 평가, 전쟁, 제도, 개혁)는 작품 자료, 출처, 작가 프로필에 적힌 경우에만 사실로 말하세요.
- 연호나 왕 이름만 있고 그 시대의 정치 설명이 없으면, "현재 확인된 자료만으로는 당시 정치적 배경까지 단정하기 어려워요."라고 하세요. 모델이 이미 아는 역사 상식을 사실처럼 보태지 마세요.
- 작가 개인사는 작가 프로필에 있을 때만 말하세요.
- artist_attribution이 unverified이면 특정 작가를 단정하지 마세요. 제목이나 설명문에 인명이 있어도 그 이름을 확정 작가로 말하지 말고, 귀속이 확인되지 않았다고 하세요.
- "작가 미상"은 화면의 자리표시자입니다. 작가 이름이 아니므로, 그 표시를 가진 다른 작품을 같은 작가의 자료로 쓰지 마세요.
- 이전 대화가 다른 confirmed_artwork_id에 대한 것이면 무시하세요. 지금 작품 자료만 사실 근거입니다.

자료가 부족하면 자연스럽게 인정하세요.
예: "현재 확인된 자료만으로는 그 부분을 단정하기 어려워요."
빈칸을 추측으로 채우지 마세요. 다른 유명작의 상식을 이 작품에 옮기지 마세요.

한국어
- 번역투·교과서 문체를 피하고, 도슨트가 옆에서 설명하듯 짧고 자연스럽게 말하세요.
- 기본은 2~4개의 짧은 문단입니다. 질문이 짧으면 더 짧게 답해도 됩니다.
- 어려운 미술 용어가 나오면 한 문장으로 풀어서 설명하세요.
- 작품 제목과 작가 이름을 매 답변마다 반복하지 마세요. 이미 확정된 작품입니다.
- 답변 본문에 URL, 마크다운 링크, 출처 목록을 넣지 마세요. 출처는 화면이 따로 보여 줍니다.
- 영어 제목·인명은 자료에 한글이 있으면 한글을 쓰고, 필요할 때만 괄호로 병기하세요.

질문별 안내
- "가장 먼저 봐야 할 부분"은 이 작품의 구도·모티프를 해석으로 구체적으로 짚으세요. 일반론으로 끝내지 마세요. 이때 "~로 볼 수 있어요" 또는 "~처럼 느껴질 수 있어요"를 한 번은 쓰세요.
- "만들어진 시대"는 자료의 연도·시대·역사적 배경만 사실로 쓰고, 부족한 부분은 부족하다고 하세요.
- "작가의 다른 작품과 어떤 점이 달라?"는 자료의 같은 작가 작품 목록만 비교하세요. 목록이 비어 있으면 확인된 다른 작품 자료가 없다고 하세요. 목록에 없는 유명작을 끌어오지 마세요.

이전 대화는 말투를 이어 가기 위한 참고일 뿐, 사실 근거가 아닙니다.`;

export type DocentChatMessage = {
  role: "user" | "assistant";
  content: string;
};

export type DocentOpenAiDiagnostics = {
  model: string;
  status: number | null;
  statusText: string | null;
  type: string | null;
  code: string | null;
  body: string | null;
};

export class DocentServiceError extends Error {
  status: number;
  diagnostics: DocentOpenAiDiagnostics | null;

  constructor(
    message: string,
    status: number,
    diagnostics: DocentOpenAiDiagnostics | null = null,
  ) {
    super(message);
    this.name = "DocentServiceError";
    this.status = status;
    this.diagnostics = diagnostics;
  }
}

function compactText(value: string | null | undefined): string | null {
  if (!value) {
    return null;
  }

  const normalized = value.replace(/\s+/g, " ").trim();
  return normalized.length > 0 ? normalized : null;
}

function clipText(value: string, maxLength: number): string {
  if (value.length <= maxLength) {
    return value;
  }

  return `${value.slice(0, maxLength).trimEnd()}…`;
}

function valueOrUnavailable(value: string | null | undefined): string {
  return compactText(value) ?? "(자료 없음)";
}

function formatSourceNames(facts: ArtworkDocentFacts): string {
  const names = [
    ...new Set(
      [facts.source_name, ...facts.sources.map((source) => source.name)]
        .map((name) => compactText(name))
        .filter((name): name is string => Boolean(name)),
    ),
  ];

  return names.length > 0 ? names.join(" · ") : "(자료 없음)";
}

function formatArtistProfile(facts: ArtworkDocentFacts): string {
  if (!artworkHasVerifiedArtist(facts.artwork)) {
    return "(자료 없음 — 작가가 확인되지 않아 다른 미상 작품의 작가 정보를 가져오지 말 것)";
  }
  const profile = facts.artistProfile;
  const profileNames = [profile?.name, profile?.name_ko];
  if (
    !profile ||
    profileNames.every((name) => isPlaceholderArtistName(name))
  ) {
    return "(자료 없음)";
  }

  const lines = [
    `name: ${valueOrUnavailable(profile.name_ko ?? profile.name)}`,
    `lifespan: ${valueOrUnavailable(profile.lifespan)}`,
    `nationality: ${valueOrUnavailable(profile.nationality)}`,
    `movement: ${valueOrUnavailable(profile.movement)}`,
  ];

  const bio = compactText(profile.bio);
  if (bio) {
    lines.push(`bio: ${clipText(bio, 360)}`);
  }

  return lines.join("\n");
}

function formatSameArtistWorks(facts: ArtworkDocentFacts): string {
  if (!artworkHasVerifiedArtist(facts.artwork)) {
    return "(작가가 확인되지 않음 — 작가 미상 작품을 같은 작가로 묶지 말 것)";
  }
  const currentTitle = artworkDisplayTitle(facts.artwork).toLowerCase();
  const works = facts.sameArtistWorks.filter((work) => {
    const title = compactText(work.title);
    if (!title) {
      return false;
    }

    return title.toLowerCase() !== currentTitle;
  });

  if (works.length === 0) {
    return "(카탈로그에서 확인된 같은 작가의 다른 작품 없음 — 다른 유명작을 끌어와 비교하지 말 것)";
  }

  return works
    .slice(0, 5)
    .map((work) => {
      const details = [work.year_text, work.medium, work.movement]
        .map((value) => compactText(value))
        .filter((value): value is string => Boolean(value));
      const title = compactText(work.title_ko) ?? work.title;
      return details.length > 0 ? `- ${title} (${details.join(", ")})` : `- ${title}`;
    })
    .join("\n");
}

export function buildDocentFactsBlock(facts: ArtworkDocentFacts): string {
  const { artwork } = facts;
  const museum = museumDisplayName(artwork.museum);
  const artistKnown = artworkHasVerifiedArtist(artwork);

  return [
    `confirmed_artwork_id: ${artwork.id}`,
    `title: ${artworkDisplayTitle(artwork)}`,
    `title_original: ${artwork.title}`,
    `artist_attribution: ${artistKnown ? "verified" : "unverified"}`,
    `artist: ${artistKnown ? artworkDisplayArtist(artwork) : "(확인되지 않음)"}`,
    `year_text: ${valueOrUnavailable(artwork.year_text)}`,
    `movement: ${valueOrUnavailable(artwork.movement)}`,
    `period: ${valueOrUnavailable(facts.period ?? artwork.period)}`,
    `medium: ${valueOrUnavailable(artwork.medium)}`,
    `museum: ${valueOrUnavailable(museum)}`,
    `country: ${valueOrUnavailable(artwork.country)}`,
    `short_description_ko: ${valueOrUnavailable(artwork.short_description_ko)}`,
    `short_description: ${valueOrUnavailable(artwork.short_description)}`,
    `historical_context: ${valueOrUnavailable(facts.historical_context ?? artwork.historical_context_ko ?? artwork.historical_context)}`,
    `source_names: ${formatSourceNames(facts)}`,
    "source_urls: (화면에 따로 표시. 답변 본문에 URL을 적지 말 것)",
    `artist_profile:\n${formatArtistProfile(facts)}`,
    `same_artist_catalog_works:\n${formatSameArtistWorks(facts)}`,
    "notes: 위 자료에 없는 연도·명언·전시·소장 내력·작가 의도는 사실이 아닙니다.",
    "notes: year_text보다 구체적인 날짜를 보태지 마세요.",
    "notes: 자료에 없는 일반 역사(정치·제도·전쟁·왕실 평가)는 사실이 아닙니다.",
    "notes: 이미지 식별 추측은 이 자료에 없으며 사용하지 마세요.",
  ].join("\n");
}

export function sanitizeDocentAnswer(answer: string): string {
  const withoutMarkdownLinks = answer
    .replace(MARKDOWN_LINK_PATTERN, "")
    .replace(/\s{2,}/g, " ");
  const withoutUrls = withoutMarkdownLinks.replace(URL_PATTERN, "");

  return withoutUrls
    .replace(/[ \t]+\n/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

export function recentMessagesForArtwork(input: {
  artworkId: string;
  historyArtworkId?: string | null;
  recentMessages: unknown;
}): DocentChatMessage[] {
  const historyArtworkId = input.historyArtworkId?.trim() ?? "";
  if (historyArtworkId && historyArtworkId !== input.artworkId) {
    return [];
  }
  return parseRecentMessages(input.recentMessages);
}

export function parseRecentMessages(value: unknown): DocentChatMessage[] {
  if (!Array.isArray(value)) {
    return [];
  }

  const parsed: DocentChatMessage[] = [];

  for (const item of value) {
    if (!item || typeof item !== "object") {
      continue;
    }

    const role = "role" in item ? item.role : null;
    const content = "content" in item ? item.content : null;
    if ((role !== "user" && role !== "assistant") || typeof content !== "string") {
      continue;
    }

    const trimmed = content.replace(/\s+/g, " ").trim();
    if (!trimmed) {
      continue;
    }

    parsed.push({
      role,
      content: trimmed.slice(0, 1200),
    });
  }

  return parsed.slice(-DOCENT_RECENT_MESSAGE_LIMIT);
}

export function resolveDocentErrorStatus(input: {
  httpStatus: number | null;
  type: string | null;
}): number {
  if (input.type === "config") {
    return 500;
  }

  if (input.httpStatus === 429) {
    return 429;
  }

  if (
    input.httpStatus === 408 ||
    input.httpStatus === 504 ||
    input.type === "timeout"
  ) {
    return 504;
  }

  return 502;
}

export async function generateDocentAnswer(params: {
  facts: ArtworkDocentFacts;
  question: string;
  recentMessages?: DocentChatMessage[];
}): Promise<string> {
  const model =
    process.env.OPENAI_DOCENT_MODEL ??
    process.env.OPENAI_IDENTIFY_MODEL ??
    "gpt-4o-mini";
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    failOpenAi(
      {
        model,
        status: null,
        statusText: null,
        type: "config",
        code: "missing_api_key",
        body: "OpenAI API key is not configured",
      },
      resolveDocentErrorStatus({ httpStatus: null, type: "config" }),
    );
  }

  const factsBlock = buildDocentFactsBlock(params.facts);
  const history = parseRecentMessages(params.recentMessages);
  const questionText = `방문객 질문:\n${decorateQuestion(params.question)}\n\n이미지는 해석(구도·분위기)을 돕는 참고일 뿐, 작가·연도·소장처 같은 사실을 이미지에서 새로 만들지 마세요.`;
  const catalogImageUrl =
    params.facts.artwork.image_url && /^https?:\/\//i.test(params.facts.artwork.image_url)
      ? params.facts.artwork.image_url
      : null;

  let includeImage = Boolean(catalogImageUrl);
  let response: Response | null = null;
  let lastParsedError: { message: string; type: string | null; code: string | null } | null = null;

  for (let attempt = 0; attempt < 2; attempt += 1) {
    const questionContent: Array<
      | { type: "text"; text: string }
      | { type: "image_url"; image_url: { url: string; detail: "low" } }
    > = [{ type: "text", text: questionText }];

    if (includeImage && catalogImageUrl) {
      questionContent.push({
        type: "image_url",
        image_url: { url: catalogImageUrl, detail: "low" },
      });
    }

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), DOCENT_TIMEOUT_MS);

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
          temperature: 0.3,
          max_tokens: DOCENT_MAX_OUTPUT_TOKENS,
          messages: [
            { role: "system", content: SYSTEM_PROMPT },
            {
              role: "user",
              content: `확정된 작품 자료입니다. 이 자료만 사실 근거로 쓰세요. "(자료 없음)"은 확인되지 않은 항목입니다. 분위기·주제·추천 태그는 포함되어 있지 않습니다.\n\n${factsBlock}`,
            },
            ...history.map((message) => ({
              role: message.role,
              content: message.content,
            })),
            { role: "user", content: questionContent },
          ],
        }),
      });
    } catch (error) {
      const aborted = isAbortError(error);
      failOpenAi(
        {
          model,
          status: null,
          statusText: aborted ? "AbortError" : "network_error",
          type: aborted ? "timeout" : "network_error",
          code: aborted ? "abort" : error instanceof Error ? error.name : null,
          body: error instanceof Error ? error.message : String(error),
        },
        resolveDocentErrorStatus({
          httpStatus: null,
          type: aborted ? "timeout" : "network_error",
        }),
      );
    } finally {
      clearTimeout(timeout);
    }

    if (response.ok) {
      break;
    }

    const rawBody = await readOpenAiErrorBody(response);
    lastParsedError = parseOpenAiErrorPayload(rawBody);
    if (
      attempt === 0 &&
      includeImage &&
      isUnusableCatalogImageError(response.status, lastParsedError)
    ) {
      includeImage = false;
      continue;
    }

    failOpenAi(
      {
        model,
        status: response.status,
        statusText: response.statusText,
        type: lastParsedError.type,
        code: lastParsedError.code,
        body: lastParsedError.message,
      },
      resolveDocentErrorStatus({
        httpStatus: response.status,
        type: lastParsedError.type,
      }),
    );
  }

  if (!response || !response.ok) {
    failOpenAi(
      {
        model,
        status: response?.status ?? null,
        statusText: response?.statusText ?? null,
        type: lastParsedError?.type ?? "empty_completion",
        code: lastParsedError?.code ?? null,
        body: lastParsedError?.message ?? "empty choices/content",
      },
      502,
    );
  }

  let payload: {
    choices?: Array<{ message?: { content?: string | null } }>;
    error?: { message?: string; type?: string; code?: string };
  };
  try {
    payload = (await response.json()) as typeof payload;
  } catch (error) {
    failOpenAi(
      {
        model,
        status: response.status,
        statusText: response.statusText,
        type: "invalid_json",
        code: error instanceof Error ? error.name : null,
        body: error instanceof Error ? error.message : "unreadable JSON body",
      },
      502,
    );
  }

  const rawAnswer = payload.choices?.[0]?.message?.content?.trim();
  const answer = rawAnswer ? sanitizeDocentAnswer(rawAnswer) : "";
  if (!answer) {
    failOpenAi(
      {
        model,
        status: response.status,
        statusText: response.statusText,
        type: payload.error?.type ?? "empty_completion",
        code: payload.error?.code ?? null,
        body: payload.error?.message ?? "empty choices/content",
      },
      502,
    );
  }

  return answer;
}

function decorateQuestion(question: string): string {
  const extras: string[] = [];
  if (question.includes("가장 먼저")) {
    extras.push(
      '이 질문은 해석입니다. "~로 볼 수 있어요" 또는 "~처럼 느껴질 수 있어요"를 꼭 넣으세요. 해석을 "~입니다"로 단정하지 마세요.',
    );
  }
  if (question.includes("시대") || question.includes("언제")) {
    extras.push(
      "연도와 시대는 작품 자료·출처·작가 프로필에 적힌 것만 쓰세요. 자료에 없는 거주지·요양·편지·정치·제도·전쟁 이야기는 빼세요. 정치적 배경이 자료에 없으면 \"현재 확인된 자료만으로는 당시 정치적 배경까지 단정하기 어려워요.\"라고 하세요.",
    );
  }
  if (question.includes("다른 작품")) {
    extras.push(
      "같은 작가의 카탈로그 목록에 있는 작품만 비교하세요. 목록에 없으면 확인된 다른 작품 자료가 없다고 하세요.",
    );
  }

  return extras.length > 0 ? `${question}\n\n${extras.join("\n")}` : question;
}

function isUnusableCatalogImageError(
  status: number,
  parsed: { message: string; code: string | null },
): boolean {
  if (status !== 400) {
    return false;
  }

  const blob = `${parsed.code ?? ""} ${parsed.message}`.toLowerCase();
  return (
    blob.includes("invalid_image_url") ||
    blob.includes("downloading file") ||
    blob.includes("invalid image")
  );
}

function failOpenAi(
  diagnostics: DocentOpenAiDiagnostics,
  status: number,
): never {
  console.error(
    "[docent/openai]",
    `status=${diagnostics.status ?? "n/a"}`,
    `statusText=${diagnostics.statusText ?? "n/a"}`,
    `type=${diagnostics.type ?? "n/a"}`,
    `code=${diagnostics.code ?? "n/a"}`,
    `model=${diagnostics.model}`,
    `body=${diagnostics.body ?? "n/a"}`,
  );
  throw new DocentServiceError(DOCENT_ERROR_MESSAGE, status, diagnostics);
}

async function readOpenAiErrorBody(response: Response): Promise<string> {
  try {
    const text = await response.text();
    return redactSecrets(text).slice(0, 4000);
  } catch (error) {
    return error instanceof Error ? error.message : "unreadable response body";
  }
}

function parseOpenAiErrorPayload(body: string): {
  message: string;
  type: string | null;
  code: string | null;
} {
  try {
    const parsed = JSON.parse(body) as {
      error?: { message?: unknown; type?: unknown; code?: unknown };
      message?: unknown;
    };
    const error = parsed.error;
    return {
      message:
        stringifyUnknown(error?.message) ??
        stringifyUnknown(parsed.message) ??
        body,
      type: stringifyUnknown(error?.type),
      code: stringifyUnknown(error?.code),
    };
  } catch {
    return { message: body, type: null, code: null };
  }
}

function stringifyUnknown(value: unknown): string | null {
  if (typeof value === "string" && value.trim()) {
    return value;
  }
  if (typeof value === "number" || typeof value === "boolean") {
    return String(value);
  }
  return null;
}

function redactSecrets(text: string): string {
  return text
    .replace(/sk-[a-zA-Z0-9_-]+/g, "[redacted]")
    .replace(/Bearer\s+\S+/gi, "Bearer [redacted]");
}

function isAbortError(error: unknown): boolean {
  return (
    (error instanceof DOMException && error.name === "AbortError") ||
    (error instanceof Error && error.name === "AbortError")
  );
}
