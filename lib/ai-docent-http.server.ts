import "server-only";

import { isArtworkUuid } from "@/lib/artwork";
import {
  AI_INPUT_TOO_LONG_MESSAGE,
  AI_MAX_CHAT_BODY_BYTES,
  AI_MAX_QUESTION_CHARS,
  AI_QUESTION_TOO_LONG_MESSAGE,
  inspectChatHistory,
  type AiAudience,
} from "@/lib/ai-api-guard";
import {
  aiJsonError,
  authorizeAiRequest,
  enforceAiQuota,
} from "@/lib/ai-api-guard.server";
import {
  DOCENT_ERROR_MESSAGE,
  DocentServiceError,
  generateDocentAnswer,
  recentMessagesForArtwork,
} from "@/lib/docent-chat";
import {
  ArtworkStoreError,
  getPublicArtworkDocentFacts,
} from "@/lib/supabase-artworks";
import { NextResponse } from "next/server";

type DocentChatRequest = {
  artworkId?: unknown;
  historyArtworkId?: unknown;
  question?: unknown;
  recentMessages?: unknown;
};

export async function postDocentChat(request: Request, audience: AiAudience) {
  const access = await authorizeAiRequest({ request, audience });
  if (!access.ok) {
    return access.response;
  }

  const declaredLength = Number(request.headers.get("content-length") ?? "");
  if (Number.isFinite(declaredLength) && declaredLength > AI_MAX_CHAT_BODY_BYTES) {
    return aiJsonError(AI_INPUT_TOO_LONG_MESSAGE, 413);
  }

  try {
    let raw = "";
    try {
      raw = await request.text();
    } catch {
      return aiJsonError("질문을 확인해 주세요.", 400);
    }

    if (Buffer.byteLength(raw, "utf8") > AI_MAX_CHAT_BODY_BYTES) {
      return aiJsonError(AI_INPUT_TOO_LONG_MESSAGE, 413);
    }

    let body: DocentChatRequest;
    try {
      body = JSON.parse(raw) as DocentChatRequest;
    } catch {
      return aiJsonError("질문을 확인해 주세요.", 400);
    }

    const artworkId =
      typeof body.artworkId === "string" ? body.artworkId.trim() : "";
    const question =
      typeof body.question === "string" ? body.question.trim() : "";

    if (!artworkId || !question) {
      return aiJsonError("작품과 질문을 함께 보내 주세요.", 400);
    }

    if (question.length > AI_MAX_QUESTION_CHARS) {
      return aiJsonError(AI_QUESTION_TOO_LONG_MESSAGE, 400);
    }

    const history = inspectChatHistory(body.recentMessages);
    if (!history.ok) {
      return aiJsonError(history.message, 400);
    }

    if (!isArtworkUuid(artworkId)) {
      return aiJsonError("작품을 찾을 수 없어요.", 404);
    }

    const quota = await enforceAiQuota({
      subject: access.subject,
      audience,
      action: "chat",
    });
    if (!quota.ok) {
      return quota.response;
    }

    const facts = await getPublicArtworkDocentFacts(artworkId);

    if (!facts) {
      return aiJsonError("작품을 찾을 수 없어요.", 404);
    }

    const historyArtworkId =
      typeof body.historyArtworkId === "string" ? body.historyArtworkId : null;
    const answer = await generateDocentAnswer({
      facts,
      question,
      recentMessages: recentMessagesForArtwork({
        artworkId,
        historyArtworkId,
        recentMessages: body.recentMessages,
      }),
    });
    return NextResponse.json({
      answer,
      sources: facts.sources,
    });
  } catch (error) {
    if (error instanceof DocentServiceError) {
      const diagnostics = error.diagnostics;
      if (diagnostics) {
        console.error(
          "[docent/openai]",
          `status=${diagnostics.status ?? "n/a"}`,
          `statusText=${diagnostics.statusText ?? "n/a"}`,
          `type=${diagnostics.type ?? "n/a"}`,
          `code=${diagnostics.code ?? "n/a"}`,
          `model=${diagnostics.model}`,
          `body=${diagnostics.body ?? "n/a"}`,
        );
      } else {
        console.error("[docent/openai]", `status=${error.status}`);
      }
      return aiJsonError(error.message, error.status);
    }

    if (error instanceof ArtworkStoreError) {
      console.error(
        "[docent/supabase]",
        `step=${error.step ?? "n/a"}`,
        `code=${error.code ?? "n/a"}`,
        `message=${error.causeMessage ?? error.message}`,
      );
      return aiJsonError(error.message, 503);
    }

    console.error(
      "[docent/chat]",
      error instanceof Error ? error.message : String(error),
    );
    return aiJsonError(DOCENT_ERROR_MESSAGE, 500);
  }
}
