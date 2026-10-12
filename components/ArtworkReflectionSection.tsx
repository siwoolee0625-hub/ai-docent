"use client";

import {
  ArtworkReflectionError,
  formatReflectionDate,
  REFLECTION_DELETE_CONFIRM,
  REFLECTION_DELETE_ERROR,
  REFLECTION_KEYWORD_MAX,
  REFLECTION_KEYWORD_LENGTH_MAX,
  REFLECTION_KEYWORD_TOO_LONG,
  REFLECTION_KEYWORD_TOO_MANY,
  REFLECTION_SAVE_ERROR,
  REFLECTION_TEXT_MAX,
  sanitizeKeywords,
  todayIsoDate,
  type ArtworkReflection,
} from "@/lib/artwork-reflections";
import {
  deleteArtworkReflection,
  upsertArtworkReflection,
} from "@/app/reflections/actions";
import { useEffect, useState, type FormEvent, type KeyboardEvent } from "react";

type ArtworkReflectionSectionProps = {
  artworkId?: string | null;
  personalArtworkId?: string | null;
  initialReflection: ArtworkReflection | null;
};

export function ArtworkReflectionSection({
  artworkId = null,
  personalArtworkId = null,
  initialReflection,
}: ArtworkReflectionSectionProps) {
  const [reflection, setReflection] = useState<ArtworkReflection | null>(
    initialReflection,
  );
  const [editing, setEditing] = useState(false);
  const [savedFlash, setSavedFlash] = useState(false);

  useEffect(() => {
    setReflection(initialReflection);
  }, [initialReflection]);

  useEffect(() => {
    if (!savedFlash) {
      return;
    }
    const timer = window.setTimeout(() => setSavedFlash(false), 2200);
    return () => window.clearTimeout(timer);
  }, [savedFlash]);

  return (
    <section className="mt-5 border-t border-border/80 pt-4">
      <div className="flex items-baseline justify-between gap-3">
      <h2 className="font-medium text-[1.08rem] leading-snug">나의 감상</h2>
        {savedFlash ? (
          <p className="text-[11px] tracking-wide text-muted-foreground">
            저장했어요
          </p>
        ) : null}
      </div>

      {editing ? (
        <ReflectionEditor
          artworkId={artworkId}
          personalArtworkId={personalArtworkId}
          reflection={reflection}
          onCancel={() => setEditing(false)}
          onSaved={(next) => {
            setReflection(next);
            setEditing(false);
            setSavedFlash(true);
          }}
        />
      ) : reflection ? (
        <SavedReflection
          reflection={reflection}
          onEdit={() => setEditing(true)}
          onDeleted={() => {
            setReflection(null);
            setEditing(false);
            setSavedFlash(false);
          }}
        />
      ) : (
        <div className="mt-2.5">
          <p className="text-[13px] leading-relaxed text-muted-foreground">
            이 작품을 보고 떠오른 생각을 남겨보세요.
          </p>
          <button
            type="button"
            onClick={() => setEditing(true)}
            className="mt-2.5 min-h-9 text-sm tracking-wide text-foreground underline decoration-border underline-offset-4 hover:text-foreground"
          >
            감상 남기기
          </button>
        </div>
      )}
    </section>
  );
}

function SavedReflection({
  reflection,
  onEdit,
  onDeleted,
}: {
  reflection: ArtworkReflection;
  onEdit: () => void;
  onDeleted: () => void;
}) {
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const viewed = formatReflectionDate(reflection.viewed_on);

  async function handleDelete() {
    if (pending) {
      return;
    }
    const confirmed = window.confirm(REFLECTION_DELETE_CONFIRM);
    if (!confirmed) {
      return;
    }
    setPending(true);
    setError(null);
    try {
      await deleteArtworkReflection(reflection.id);
      onDeleted();
    } catch (caught) {
      setError(actionErrorMessage(caught, REFLECTION_DELETE_ERROR));
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="mt-2.5">
      <p className="whitespace-pre-wrap text-[13px] leading-relaxed text-foreground/85">
        {reflection.reflection_text}
      </p>
      {reflection.keywords.length > 0 ? (
        <p className="mt-2 text-[12px] leading-relaxed text-muted-foreground">
          {reflection.keywords.join(" · ")}
        </p>
      ) : null}
      {viewed ? (
        <p className="mt-1.5 text-[11px] tracking-wide text-muted-foreground">
          {viewed}
        </p>
      ) : null}
      <div className="mt-3 flex items-center gap-4">
        <button
          type="button"
          onClick={onEdit}
          className="min-h-9 text-[13px] tracking-wide text-foreground/80 underline decoration-border underline-offset-4 hover:text-foreground"
        >
          수정
        </button>
        <button
          type="button"
          disabled={pending}
          onClick={() => {
            void handleDelete();
          }}
          className="min-h-9 text-[13px] tracking-wide text-muted-foreground underline decoration-border underline-offset-4 hover:text-foreground disabled:opacity-50"
        >
          삭제
        </button>
      </div>
      {error ? (
        <p className="mt-2 text-[13px] leading-relaxed text-destructive">{error}</p>
      ) : null}
    </div>
  );
}

function ReflectionEditor({
  artworkId,
  personalArtworkId,
  reflection,
  onCancel,
  onSaved,
}: {
  artworkId?: string | null;
  personalArtworkId?: string | null;
  reflection: ArtworkReflection | null;
  onCancel: () => void;
  onSaved: (reflection: ArtworkReflection) => void;
}) {
  const [text, setText] = useState(reflection?.reflection_text ?? "");
  const [keywords, setKeywords] = useState<string[]>(reflection?.keywords ?? []);
  const [keywordDraft, setKeywordDraft] = useState("");
  const [viewedOn, setViewedOn] = useState(
    reflection ? (reflection.viewed_on ?? "") : todayIsoDate(),
  );
  const [error, setError] = useState<string | null>(null);
  const [keywordError, setKeywordError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  function addKeyword(raw: string) {
    const trimmed = raw.trim();
    if (!trimmed) {
      setKeywordDraft("");
      return;
    }
    if (trimmed.length > REFLECTION_KEYWORD_LENGTH_MAX) {
      setKeywordError(REFLECTION_KEYWORD_TOO_LONG);
      return;
    }
    if (keywords.length >= REFLECTION_KEYWORD_MAX && !keywords.includes(trimmed)) {
      setKeywordError(REFLECTION_KEYWORD_TOO_MANY);
      return;
    }
    try {
      const next = sanitizeKeywords([...keywords, trimmed]);
      setKeywords(next);
      setKeywordDraft("");
      setKeywordError(null);
    } catch (caught) {
      setKeywordError(actionErrorMessage(caught, REFLECTION_KEYWORD_TOO_MANY));
    }
  }

  function removeKeyword(value: string) {
    setKeywords((current) => current.filter((item) => item !== value));
    setKeywordError(null);
  }

  function handleKeywordKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === "Enter" || event.key === ",") {
      event.preventDefault();
      addKeyword(keywordDraft);
    }
    if (event.key === "Backspace" && !keywordDraft && keywords.length > 0) {
      removeKeyword(keywords[keywords.length - 1]);
    }
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (pending) {
      return;
    }
    setPending(true);
    setError(null);
    try {
      const nextKeywords = sanitizeKeywords([...keywords, keywordDraft]);
      const saved = await upsertArtworkReflection({
        artworkId,
        personalArtworkId,
        reflectionText: text,
        keywords: nextKeywords,
        viewedOn: viewedOn.trim() ? viewedOn : null,
      });
      onSaved(saved);
    } catch (caught) {
      setError(actionErrorMessage(caught, REFLECTION_SAVE_ERROR));
    } finally {
      setPending(false);
    }
  }

  const remainingSlots = REFLECTION_KEYWORD_MAX - keywords.length;

  return (
    <form
      onSubmit={(event) => {
        void handleSubmit(event);
      }}
      className="mt-3"
    >
      <label htmlFor="artwork-reflection-text" className="sr-only">
        감상
      </label>
      <textarea
        id="artwork-reflection-text"
        value={text}
        onChange={(event) => setText(event.target.value.slice(0, REFLECTION_TEXT_MAX))}
        maxLength={REFLECTION_TEXT_MAX}
        rows={4}
        placeholder="짧은 감상이나 기억하고 싶은 점을 적어 주세요."
        className="min-h-[5.5rem] w-full resize-none border-0 border-b border-border bg-transparent px-0 py-2 text-[13px] leading-relaxed outline-none placeholder:text-muted-foreground focus:border-foreground"
      />
      <p className="mt-1.5 text-right text-[11px] tracking-wide text-muted-foreground">
        {text.length} / {REFLECTION_TEXT_MAX}
      </p>

      <div className="mt-4">
        <p className="text-[11px] tracking-[0.16em] text-muted-foreground">
          키워드
        </p>
        {keywords.length > 0 ? (
          <ul className="mt-2 flex flex-wrap gap-x-3 gap-y-1.5">
            {keywords.map((keyword) => (
              <li key={keyword}>
                <button
                  type="button"
                  onClick={() => removeKeyword(keyword)}
                  className="text-[12px] tracking-wide text-foreground/80 hover:text-foreground"
                  aria-label={`${keyword} 삭제`}
                >
                  {keyword}
                  <span className="ml-1 text-muted-foreground" aria-hidden>
                    ×
                  </span>
                </button>
              </li>
            ))}
          </ul>
        ) : null}
        {remainingSlots > 0 ? (
          <input
            type="text"
            value={keywordDraft}
            onChange={(event) => {
              setKeywordDraft(event.target.value.slice(0, REFLECTION_KEYWORD_LENGTH_MAX));
              setKeywordError(null);
            }}
            onKeyDown={handleKeywordKeyDown}
            onBlur={() => addKeyword(keywordDraft)}
            maxLength={REFLECTION_KEYWORD_LENGTH_MAX}
            placeholder="예: 색감"
            className="mt-2 w-full border-0 border-b border-border bg-transparent px-0 py-1.5 text-[13px] outline-none placeholder:text-muted-foreground focus:border-foreground"
            aria-label="키워드 추가"
          />
        ) : null}
        {keywordError ? (
          <p className="mt-1.5 text-[12px] leading-relaxed text-muted-foreground">
            {keywordError}
          </p>
        ) : (
          <p className="mt-1.5 text-[11px] text-muted-foreground">
            최대 3개 · Enter로 추가
          </p>
        )}
      </div>

      <div className="mt-4">
        <label
          htmlFor="artwork-reflection-date"
          className="text-[11px] tracking-[0.16em] text-muted-foreground"
        >
          관람한 날
        </label>
        <div className="mt-1.5 flex items-center gap-3">
          <input
            id="artwork-reflection-date"
            type="date"
            value={viewedOn}
            onChange={(event) => setViewedOn(event.target.value)}
            className="min-h-9 border-0 border-b border-border bg-transparent px-0 py-1 text-[13px] outline-none focus:border-foreground"
          />
          {viewedOn ? (
            <button
              type="button"
              onClick={() => setViewedOn("")}
              className="min-h-9 text-[12px] tracking-wide text-muted-foreground underline decoration-border underline-offset-4 hover:text-foreground"
            >
              지우기
            </button>
          ) : null}
        </div>
      </div>

      {error ? (
        <p className="mt-3 text-[13px] leading-relaxed text-destructive">{error}</p>
      ) : null}

      <div className="mt-4 flex items-center gap-4">
        <button
          type="submit"
          disabled={pending}
          className="min-h-9 text-sm tracking-wide text-foreground underline decoration-border underline-offset-4 disabled:opacity-50"
        >
          {pending ? "저장하는 중..." : "저장"}
        </button>
        <button
          type="button"
          disabled={pending}
          onClick={onCancel}
          className="min-h-9 text-[13px] tracking-wide text-muted-foreground underline decoration-border underline-offset-4 hover:text-foreground disabled:opacity-50"
        >
          취소
        </button>
      </div>
    </form>
  );
}

function actionErrorMessage(caught: unknown, fallback: string): string {
  if (caught instanceof ArtworkReflectionError) {
    return caught.message;
  }
  if (caught instanceof Error && caught.message && !caught.message.startsWith("An error occurred in the Server Components render")) {
    return caught.message;
  }
  return fallback;
}
