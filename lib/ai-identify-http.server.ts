import "server-only";

import {
  identifyArtworks,
  type ArtworkIdentifyResponse,
} from "@/lib/artwork-identify";
import {
  analyzeArtworkImage,
  IdentifyServiceError,
} from "@/lib/analyze-artwork-image";
import { IDENTIFY_ERROR_MESSAGE } from "@/lib/artwork-identify-types";
import {
  IDENTIFY_ALLOWED_MIME_TYPES,
  IDENTIFY_FILE_TOO_LARGE_MESSAGE,
  IDENTIFY_MAX_FILE_BYTES,
  IDENTIFY_MISSING_FILE_MESSAGE,
  IDENTIFY_UNSUPPORTED_TYPE_MESSAGE,
  inferImageMimeType,
} from "@/lib/artwork-identify-upload";
import {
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

export async function postArtworkIdentify(request: Request, audience: AiAudience) {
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

    const image = formData.get("image");

    if (!image || !(image instanceof File) || image.size === 0) {
      return aiJsonError(IDENTIFY_MISSING_FILE_MESSAGE, 400);
    }

    const mimeType = inferImageMimeType(image);
    if (!IDENTIFY_ALLOWED_MIME_TYPES.has(mimeType)) {
      return aiJsonError(IDENTIFY_UNSUPPORTED_TYPE_MESSAGE, 415);
    }

    if (image.size > IDENTIFY_MAX_FILE_BYTES) {
      return aiJsonError(IDENTIFY_FILE_TOO_LARGE_MESSAGE, 413);
    }

    const quota = await enforceAiQuota({
      subject: access.subject,
      audience,
      action: "identify",
    });
    if (!quota.ok) {
      return quota.response;
    }

    const buffer = Buffer.from(await image.arrayBuffer());
    const separateSimilarWorks = formData.get("separateSimilar") === "1";
    const analysis = await analyzeArtworkImage({
      imageBase64: buffer.toString("base64"),
      mimeType,
      reportImageQuality: separateSimilarWorks,
    });

    const result = await identifyArtworks(
      analysis,
      {
        imageBase64: buffer.toString("base64"),
        mimeType,
      },
      { includeSimilar: false, separateSimilarWorks },
    );
    return NextResponse.json<ArtworkIdentifyResponse>(result);
  } catch (error) {
    if (error instanceof ArtworkStoreError) {
      return aiJsonError(IDENTIFY_ERROR_MESSAGE, 502);
    }

    if (error instanceof IdentifyServiceError) {
      return aiJsonError(IDENTIFY_ERROR_MESSAGE, error.status);
    }

    if (isTimeoutError(error)) {
      return aiJsonError(IDENTIFY_ERROR_MESSAGE, 504);
    }

    return aiJsonError(IDENTIFY_ERROR_MESSAGE, 500);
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
