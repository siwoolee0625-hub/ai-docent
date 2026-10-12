import "server-only";

import { findSimilarArtworks } from "@/lib/artwork-identify";
import {
  IDENTIFY_ERROR_MESSAGE,
  type ArtworkIdentifyAnalysis,
  type ArtworkSimilarSearchResponse,
} from "@/lib/artwork-identify-types";
import {
  IDENTIFY_ALLOWED_MIME_TYPES,
  IDENTIFY_FILE_TOO_LARGE_MESSAGE,
  IDENTIFY_MAX_FILE_BYTES,
  IDENTIFY_MISSING_FILE_MESSAGE,
  IDENTIFY_UNSUPPORTED_TYPE_MESSAGE,
  inferImageMimeType,
} from "@/lib/artwork-identify-upload";
import {
  AI_INPUT_TOO_LONG_MESSAGE,
  AI_MAX_ANALYSIS_CHARS,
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

export async function postSimilarArtworks(request: Request, audience: AiAudience) {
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
      return aiJsonError(IDENTIFY_MISSING_FILE_MESSAGE, 400);
    }

    const analysisText = formData.get("analysis");
    if (typeof analysisText === "string" && analysisText.length > AI_MAX_ANALYSIS_CHARS) {
      return aiJsonError(AI_INPUT_TOO_LONG_MESSAGE, 400);
    }

    const analysis = parseAnalysis(analysisText);
    if (!analysis) {
      return aiJsonError(IDENTIFY_ERROR_MESSAGE, 400);
    }

    const image = formData.get("image");
    let photo: { imageBase64: string; mimeType: string } | undefined;

    if (image instanceof File && image.size > 0) {
      const mimeType = inferImageMimeType(image);
      if (!IDENTIFY_ALLOWED_MIME_TYPES.has(mimeType)) {
        return aiJsonError(IDENTIFY_UNSUPPORTED_TYPE_MESSAGE, 415);
      }
      if (image.size > IDENTIFY_MAX_FILE_BYTES) {
        return aiJsonError(IDENTIFY_FILE_TOO_LARGE_MESSAGE, 413);
      }
      photo = {
        imageBase64: Buffer.from(await image.arrayBuffer()).toString("base64"),
        mimeType,
      };
    }

    const quota = await enforceAiQuota({
      subject: access.subject,
      audience,
      action: "similar",
    });
    if (!quota.ok) {
      return quota.response;
    }

    const similarArtworks = await findSimilarArtworks(analysis, photo);
    return NextResponse.json<ArtworkSimilarSearchResponse>({
      similarArtworks,
    });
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

function parseAnalysis(value: FormDataEntryValue | null): ArtworkIdentifyAnalysis | null {
  if (typeof value !== "string" || !value.trim()) {
    return null;
  }

  try {
    const parsed = JSON.parse(value) as unknown;
    if (!parsed || typeof parsed !== "object") {
      return null;
    }
    const record = parsed as Partial<ArtworkIdentifyAnalysis>;
    if (!record.visualReading || typeof record.visualReading !== "object") {
      return null;
    }
    return record as ArtworkIdentifyAnalysis;
  } catch {
    return null;
  }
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
