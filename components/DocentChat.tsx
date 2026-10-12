"use client";

import {
  artworkDisplaySourceName,
  type Artwork,
  type ArtworkSourceRef,
} from "@/lib/artwork";
import { APP_AI_ROUTES } from "@/lib/ai-api-paths";
import { cn } from "@/lib/utils";
import { ArrowUp } from "lucide-react";
import { useEffect, useRef, useState } from "react";

const LOADING_TEXT = "도슨트가 작품을 살펴보고 있어요...";
const ERROR_TEXT =
  "답변을 불러오는 중 문제가 발생했어요. 잠시 후 다시 시도해 주세요.";
const CHAT_TITLE = "이 작품에 대해 궁금한 점을 물어보세요";
const MAX_VISIBLE_MESSAGES = 20;
const RECENT_MESSAGE_LIMIT = 6;
const DEFAULT_SUGGESTIONS = [
  "이 작품에서 가장 먼저 봐야 할 부분은?",
  "이 작품이 만들어진 시대를 설명해줘",
  "작가의 다른 작품과 어떤 점이 달라?",
] as const;

type ChatLine = {
  id: string;
  role: "user" | "guide";
  text: string;
};

type DocentChatProps = {
  artwork: Artwork;
  sources: ArtworkSourceRef[];
  embedded?: boolean;
};

export function DocentChat({
  artwork,
  sources,
  embedded = false,
}: DocentChatProps) {
  const [question, setQuestion] = useState("");
  const [messages, setMessages] = useState<ChatLine[]>([]);
  const [loading, setLoading] = useState(false);
  const [showSources, setShowSources] = useState(false);
  const [availableSources, setAvailableSources] = useState(sources);
  const [error, setError] = useState<string | null>(null);
  const inFlightRef = useRef(false);
  const abortRef = useRef<AbortController | null>(null);
  const hasSources = availableSources.length > 0;

  useEffect(() => {
    return () => {
      abortRef.current?.abort();
    };
  }, []);

  useEffect(() => {
    abortRef.current?.abort();
    abortRef.current = null;
    inFlightRef.current = false;
    setMessages([]);
    setQuestion("");
    setError(null);
    setLoading(false);
  }, [artwork.id]);

  async function send(text: string) {
    const trimmed = text.trim();
    if (!trimmed || loading || inFlightRef.current) {
      return;
    }

    const recentMessages = messages.slice(-RECENT_MESSAGE_LIMIT).map((message) => ({
      role: message.role === "guide" ? "assistant" : "user",
      content: message.text,
    }));
    const userMessage: ChatLine = {
      id: `user-${Date.now()}`,
      role: "user",
      text: trimmed,
    };

    inFlightRef.current = true;
    const controller = new AbortController();
    abortRef.current = controller;

    setMessages((current) => [...current, userMessage].slice(-MAX_VISIBLE_MESSAGES));
    setQuestion("");
    setLoading(true);
    setError(null);

    try {
      const response = await fetch(APP_AI_ROUTES.chat, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: controller.signal,
        body: JSON.stringify({
          artworkId: artwork.id,
          historyArtworkId: artwork.id,
          question: trimmed,
          recentMessages,
        }),
      });

      const payload = (await response.json()) as {
        answer?: unknown;
        sources?: unknown;
        error?: unknown;
      };

      const answer = payload.answer;
      if (!response.ok || typeof answer !== "string") {
        const serverMessage =
          typeof payload.error === "string" ? payload.error.trim() : "";
        if (
          serverMessage &&
          (response.status === 400 ||
            response.status === 401 ||
            response.status === 413 ||
            response.status === 429)
        ) {
          setError(serverMessage);
          return;
        }
        throw new Error("docent-error");
      }

      if (Array.isArray(payload.sources)) {
        const nextSources = payload.sources.filter(isSourceRef);
        if (nextSources.length > 0) {
          setAvailableSources(nextSources);
        }
      }

      setMessages((current) =>
        [
          ...current,
          {
            id: `guide-${Date.now()}`,
            role: "guide" as const,
            text: answer,
          },
        ].slice(-MAX_VISIBLE_MESSAGES),
      );
    } catch (caught) {
      if (controller.signal.aborted || isAbortError(caught)) {
        return;
      }
      setError(ERROR_TEXT);
    } finally {
      if (abortRef.current === controller) {
        abortRef.current = null;
        inFlightRef.current = false;
        setLoading(false);
      }
    }
  }

  return (
    <section className={cn(!embedded && "border-t border-border/80")}>
    <h2 className="type-section-title">{CHAT_TITLE}</h2>

      <p className="mt-1.5 text-[11px] leading-relaxed tracking-wide text-muted-foreground">
        AI 답변에는 오류가 있을 수 있습니다 ·{" "}
        {hasSources ? (
          <button
            type="button"
            onClick={() => setShowSources((current) => !current)}
            className="underline decoration-border underline-offset-4 hover:text-foreground"
            aria-expanded={showSources}
          >
            출처 확인
          </button>
        ) : (
          "출처 확인"
        )}
      </p>

      {showSources && hasSources ? (
        <ul className="space-y-1 pt-2">
          {availableSources.map((source) => (
            <li key={source.url}>
              <a
                href={source.url}
                target="_blank"
                rel="noreferrer"
                className="text-[11px] leading-relaxed text-muted-foreground underline decoration-border underline-offset-4 hover:text-foreground"
              >
                {artworkDisplaySourceName(source.name, artwork) ?? source.url}
              </a>
            </li>
          ))}
        </ul>
      ) : null}

      <div className="mt-3 flex gap-2 overflow-x-auto [scrollbar-width:none]">
        {DEFAULT_SUGGESTIONS.map((chip) => (
          <button
            key={chip}
            type="button"
            onClick={() => {
              void send(chip);
            }}
            disabled={loading}
            className="shrink-0 border border-foreground/12 px-3 py-1.5 text-[12px] text-foreground/80 disabled:opacity-50"
          >
            {chip}
          </button>
        ))}
      </div>

      {messages.length > 0 ? (
        <ul className="mt-3 space-y-3">
          {messages.map((message) => (
            <li
              key={message.id}
              className={
                message.role === "user"
                  ? "type-support ml-10 whitespace-pre-wrap text-right text-muted-foreground"
                  : "type-body mr-2 whitespace-pre-wrap text-foreground"
              }
            >
              {message.text}
            </li>
          ))}
        </ul>
      ) : null}

      {loading ? (
        <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
          {LOADING_TEXT}
        </p>
      ) : null}

      {error ? (
        <p className="mt-3 text-sm leading-relaxed text-muted-foreground" role="alert">
          {error}
        </p>
      ) : null}

      <form
        className="mt-3 flex items-end gap-2"
        onSubmit={(event) => {
          event.preventDefault();
          void send(question);
        }}
      >
        <label className="flex-1">
          <span className="sr-only">도슨트에게 질문</span>
          <input
            value={question}
            onChange={(event) => setQuestion(event.target.value)}
            placeholder="이 작품에 대해 질문하기"
            disabled={loading}
            className="h-10 w-full border-b border-border bg-transparent text-sm outline-none placeholder:text-muted-foreground disabled:opacity-50"
          />
        </label>
        <button
          type="submit"
          aria-label="질문 보내기"
          disabled={loading || question.trim().length === 0}
          className="mb-0.5 inline-flex h-11 w-11 items-center justify-center border border-border disabled:opacity-50"
        >
          <ArrowUp className="h-4 w-4" />
        </button>
      </form>
    </section>
  );
}

function isAbortError(error: unknown): boolean {
  return (
    (error instanceof DOMException && error.name === "AbortError") ||
    (error instanceof Error && error.name === "AbortError")
  );
}

function isSourceRef(value: unknown): value is ArtworkSourceRef {
  if (!value || typeof value !== "object") {
    return false;
  }

  const record = value as Record<string, unknown>;
  return (
    typeof record.url === "string" &&
    (record.name === null || typeof record.name === "string")
  );
}
