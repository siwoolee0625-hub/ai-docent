import "server-only";

import { parseModelAnalysis } from "@/lib/artwork-identify";
import {
  IDENTIFY_ERROR_MESSAGE,
  type ArtworkIdentifyAnalysis,
  type NoMatchExplainFollowUpResponse,
  type NoMatchExplainVisualResponse,
  type NoMatchVisualExplanation,
} from "@/lib/artwork-identify-types";
import {
  IDENTIFY_ALLOWED_MIME_TYPES,
  IDENTIFY_FILE_TOO_LARGE_MESSAGE,
  IDENTIFY_MAX_FILE_BYTES,
  IDENTIFY_UNSUPPORTED_TYPE_MESSAGE,
  inferImageMimeType,
} from "@/lib/artwork-identify-upload";
import {
  generateNoMatchFollowUpExplanation,
  generateNoMatchVisualExplanation,
  parseVisualExplanation,
} from "@/lib/artwork-no-match-explain";
import {
  AI_INPUT_TOO_LONG_MESSAGE,
  AI_MAX_ANALYSIS_CHARS,
  AI_MAX_HINT_CHARS,
  AI_MAX_VISUAL_EXPLANATION_CHARS,
  textFieldTooLong,
  uploadContentLengthError,
  type AiAudience,
} from "@/lib/ai-api-guard";
import {
  aiJsonError,
  authorizeAiRequest,
  enforceAiQuota,
} from "@/lib/ai-api-guard.server";
import { ArtworkStoreError } from "@/lib/supabase-artworks";
import { NextResponse } from "next/server";

export async function postNoMatchExplanation(request: Request, audience: AiAudience) {
  const access = await authorizeAiRequest({ request, audience });
  if (!access.ok) {
    return access.response;
  }

  const lengthError = uploadContentLengthError(request.headers.get("content-length"));
  if (lengthError) {
    return aiJsonError(lengthError, 413);
  }

  try {
    let formData: FormData;
    try {
      formData = await request.formData();
    } catch {
      return aiJsonError(IDENTIFY_ERROR_MESSAGE, 400);
    }

    const intent = String(formData.get("intent") ?? "").trim();
    const analysisField = formData.get("analysis");
    if (typeof analysisField === "string" && analysisField.length > AI_MAX_ANALYSIS_CHARS) {
      return aiJsonError(AI_INPUT_TOO_LONG_MESSAGE, 400);
    }

    const analysis = parseAnalysis(analysisField);
    if (!analysis) {
      return aiJsonError(IDENTIFY_ERROR_MESSAGE, 400);
    }

    const visualField = formData.get("visualExplanation");
    if (
      typeof visualField === "string" &&
      visualField.length > AI_MAX_VISUAL_EXPLANATION_CHARS
    ) {
      return aiJsonError(AI_INPUT_TOO_LONG_MESSAGE, 400);
    }

    const photo = await parsePhoto(formData.get("image"));
    if (photo && "error" in photo) {
      return aiJsonError(photo.error, photo.status);
    }

    if (intent === "followup") {
      const userArtist = asOptionalString(formData.get("artist"));
      const userTitle = asOptionalString(formData.get("title"));
      if (
        textFieldTooLong(userArtist, AI_MAX_HINT_CHARS) ||
        textFieldTooLong(userTitle, AI_MAX_HINT_CHARS)
      ) {
        return aiJsonError(AI_INPUT_TOO_LONG_MESSAGE, 400);
      }
      if (!userArtist && !userTitle) {
        return aiJsonError("작가명 또는 작품명을 입력해 주세요.", 400);
      }

      const quota = await enforceAiQuota({
        subject: access.subject,
        audience,
        action: "explain",
      });
      if (!quota.ok) {
        return quota.response;
      }

      const result = await generateNoMatchFollowUpExplanation({
        analysis,
        visualExplanation: parseOptionalVisualExplanation(visualField),
        userArtist,
        userTitle,
        infoSource: parseInfoSource(formData.get("metadataSource")),
        imageBase64: photo?.imageBase64,
        mimeType: photo?.mimeType,
      });
      return NextResponse.json<NoMatchExplainFollowUpResponse>(result);
    }

    const quota = await enforceAiQuota({
      subject: access.subject,
      audience,
      action: "explain",
    });
    if (!quota.ok) {
      return quota.response;
    }

    const explanation = await generateNoMatchVisualExplanation({
      analysis,
      imageBase64: photo?.imageBase64,
      mimeType: photo?.mimeType,
    });
    return NextResponse.json<NoMatchExplainVisualResponse>({ explanation });
  } catch (error) {
    if (error instanceof ArtworkStoreError) {
      return aiJsonError(IDENTIFY_ERROR_MESSAGE, 502);
    }
    if (isTimeoutError(error)) {
      return aiJsonError(IDENTIFY_ERROR_MESSAGE, 504);
    }
    return aiJsonError(IDENTIFY_ERROR_MESSAGE, 500);
  }
}

function parseAnalysis(
  value: FormDataEntryValue | null,
): ArtworkIdentifyAnalysis | null {
  if (typeof value !== "string" || !value.trim()) {
    return null;
  }
  try {
    return parseModelAnalysis(JSON.parse(value));
  } catch {
    return null;
  }
}

function parseOptionalVisualExplanation(
  value: FormDataEntryValue | null,
): NoMatchVisualExplanation | null {
  if (typeof value !== "string" || !value.trim()) {
    return null;
  }
  try {
    return parseVisualExplanation(JSON.parse(value));
  } catch {
    return null;
  }
}

async function parsePhoto(
  image: FormDataEntryValue | null,
): Promise<
  | { imageBase64: string; mimeType: string }
  | { error: string; status: number }
  | null
> {
  if (!(image instanceof File) || image.size === 0) {
    return null;
  }
  const mimeType = inferImageMimeType(image);
  if (!IDENTIFY_ALLOWED_MIME_TYPES.has(mimeType)) {
    return { error: IDENTIFY_UNSUPPORTED_TYPE_MESSAGE, status: 415 };
  }
  if (image.size > IDENTIFY_MAX_FILE_BYTES) {
    return { error: IDENTIFY_FILE_TOO_LARGE_MESSAGE, status: 413 };
  }
  return {
    imageBase64: Buffer.from(await image.arrayBuffer()).toString("base64"),
    mimeType,
  };
}

function asOptionalString(value: FormDataEntryValue | null): string | null {
  if (typeof value !== "string") {
    return null;
  }
  const trimmed = value.trim();
  return trimmed ? trimmed : null;
}

function parseInfoSource(
  value: FormDataEntryValue | null,
): "image_label" | "user_entered" {
  return value === "image_label" ? "image_label" : "user_entered";
}

function isTimeoutError(error: unknown): boolean {
  if (!error || typeof error !== "object") {
    return false;
  }
  const candidate = error as {
    name?: string;
    code?: string;
    status?: number;
    message?: string;
  };
  return (
    candidate.name === "AbortError" ||
    candidate.name === "TimeoutError" ||
    candidate.code === "ETIMEDOUT" ||
    candidate.status === 408 ||
    candidate.status === 504 ||
    (typeof candidate.message === "string" && /timeout/i.test(candidate.message))
  );
}
