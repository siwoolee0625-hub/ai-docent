import {
  extractJsonObject,
  parseModelAnalysis,
  type ArtworkIdentifyAnalysis,
} from "@/lib/artwork-identify";
import { IDENTIFY_ERROR_MESSAGE } from "@/lib/artwork-identify-types";
import { IDENTIFY_MAX_OUTPUT_TOKENS } from "@/lib/ai-token-limits";

const ANALYSIS_TIMEOUT_MS = 16_000;
const OPENAI_CHAT_URL = "https://api.openai.com/v1/chat/completions";

const SYSTEM_PROMPT = `You are an art identification assistant for a museum-style app.
Analyze the uploaded photograph of an artwork.

Return JSON only with this shape:
{
  "possibleTitle": string | null,
  "possibleArtist": string | null,
  "possibleMovement": string | null,
  "visualFeatures": string[],
  "visualReading": {
    "colors": string | null,
    "composition": string | null,
    "technique": string | null,
    "subjects": string | null,
    "artisticTraits": string | null
  },
  "objectVisual": {
    "objectCategory": string | null,
    "material": string | null,
    "dominantColor": string | null,
    "bodyShape": string | null,
    "neckShape": string | null,
    "rimShape": string | null,
    "baseShape": string | null,
    "surface": string | null,
    "decorationLevel": string | null,
    "visibleMotifs": string[] | null,
    "estimatedTradition": string | null
  } | null,
  "visibleText": {
    "hasArtworkLabel": boolean,
    "visibleText": string | null,
    "detectedArtist": string | null,
    "detectedTitle": string | null,
    "detectedYear": string | null,
    "detectedMuseumOrInstitution": string | null,
    "textConfidence": "high" | "medium" | "low"
  } | null,
  "identityConfidence": "high" | "medium" | "low"
}

Rules:
- If a well-known work is clearly recognizable from COMPOSITION, set possibleTitle to the common English catalog title and possibleArtist to the commonly used name.
  Example: a clear photo of Van Gogh's night village with a flame-like cypress, crescent moon, and swirling sky should return possibleTitle = "The Starry Night" and possibleArtist = "Vincent van Gogh".
- Do not force a title when the specific work is uncertain. Style, artist, or palette guesses are not a title.
- Distinguish works by the same artist. The Starry Night is a NIGHT village with moon and a tall dark cypress. Wheat Field with Cypresses is a DAYTIME/cloudy wheat landscape with green cypresses. Do not interchange them because both are Van Gogh, both use blue/yellow, or both have swirling brushwork.
- possibleTitle and possibleArtist are catalog search hints from COMPOSITION, not confirmed facts.
- Do not copy wall-label / caption / plaque text into possibleTitle or possibleArtist unless the artwork itself is independently recognizable from composition.
- possibleMovement may be a likely style or movement in Korean if possible (e.g. "후기인상주의"), otherwise a cautious label, or null.
- visualFeatures must list short concrete visible elements: colors, composition, brushwork, figures, objects, setting. Write them in Korean when possible.
- visualReading describes ONLY what is visible. Use observational Korean such as "~처럼 보여요" or "~의 특징이 보여요". Never write "이 작품은 ○○입니다".
- objectVisual is only for photographed 3D objects such as ceramics, vessels, or sculpture. For paintings, prints, or drawings set objectVisual to null.
- objectVisual fields are optional and cautious: describe visible form only. Do not invent a specific title, artist, museum, date, or symbolism.
  - objectCategory: e.g. ceramic vessel, jar, bottle, bowl
  - material: e.g. porcelain, celadon, stoneware if clearly suggested
  - dominantColor: glaze or body color
  - bodyShape / neckShape / rimShape / baseShape: silhouette traits
  - surface / decorationLevel / visibleMotifs: glaze and ornament, or plain
  - estimatedTradition: only a cautious label if the form strongly suggests one, else null
- identityConfidence:
  - high: a well-known work whose composition is clearly recognizable
  - medium: a plausible specific title but not certain
  - low: style/visual reading only, or artist/movement without a specific title
- visibleText extracts ONLY characters actually readable in the uploaded image: museum labels, captions, wall text, artist names, titles near the artwork.
  - hasArtworkLabel: true only if a label/caption/plaque is visibly present.
  - visibleText: a conservative transcript of readable label text. Omit unreadable words. Do not paraphrase or complete missing letters.
  - detectedArtist / detectedTitle / detectedYear / detectedMuseumOrInstitution: only if that value is clearly printed in the image. Otherwise null.
  - textConfidence:
    - high: artist and title are both clearly readable
    - medium: partial but usable artist or title
    - low: blurry, truncated, or uncertain
  - If no artwork-related text is visible, set visibleText to null.
  - Never invent missing words, dates, museums, or names.
- Never invent dates, quotations, provenance, museum names, or artist intention.
- Output JSON only. No markdown.`;

const IMAGE_QUALITY_PROMPT = `
Also include "imageQuality": "sufficient" | "insufficient".
- insufficient: the artwork itself is too blurry, too cropped to see the composition, or too dark or bright to compare.
- sufficient: the artwork's composition can be seen.
- Do not use a number. Unreadable wall text alone is not insufficient.`;

export async function analyzeArtworkImage(params: {
  imageBase64: string;
  mimeType: string;
  reportImageQuality?: boolean;
}): Promise<ArtworkIdentifyAnalysis> {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    throw new IdentifyServiceError(IDENTIFY_ERROR_MESSAGE, 500);
  }

  const model = process.env.OPENAI_IDENTIFY_MODEL ?? "gpt-4o-mini";
  const dataUrl = `data:${params.mimeType};base64,${params.imageBase64}`;
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), ANALYSIS_TIMEOUT_MS);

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
        temperature: 0.2,
        response_format: { type: "json_object" },
        max_tokens: IDENTIFY_MAX_OUTPUT_TOKENS,
        messages: [
          {
            role: "system",
            content: params.reportImageQuality
              ? `${SYSTEM_PROMPT}${IMAGE_QUALITY_PROMPT}`
              : SYSTEM_PROMPT,
          },
          {
            role: "user",
            content: [
              {
                type: "text",
                text: "이 사진 속 작품을 분석해 주세요. 유명한 작품이 구도로 분명하면 영어 작품명과 작가를 적어 주세요. 특정 작품이 불확실하면 possibleTitle은 null로 두세요. 같은 작가·화풍만으로 제목을 정하지 마세요. 작품 옆 안내문·캡션·작가명·작품명이 보이면 visibleText에 실제로 읽히는 글자만 적으세요. 안 보이면 visibleText는 null입니다.",
              },
              {
                type: "image_url",
                image_url: { url: dataUrl, detail: "high" },
              },
            ],
          },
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
    throw new IdentifyParseError();
  }

  let parsed: unknown;
  try {
    parsed = extractJsonObject(content);
  } catch {
    throw new IdentifyParseError();
  }

  const analysis = parseModelAnalysis(parsed);
  if (!analysis) {
    throw new IdentifyParseError();
  }

  return analysis;
}

export class IdentifyServiceError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = "IdentifyServiceError";
    this.status = status;
  }
}

export class IdentifyParseError extends IdentifyServiceError {
  constructor() {
    super(IDENTIFY_ERROR_MESSAGE, 502);
    this.name = "IdentifyParseError";
  }
}

function isAbortError(error: unknown): boolean {
  return (
    (error instanceof DOMException && error.name === "AbortError") ||
    (error instanceof Error && error.name === "AbortError")
  );
}
