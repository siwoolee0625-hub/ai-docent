"use client";

import {
  deleteArtworkPublicNote,
  hideArtworkPublicNote,
  reportArtworkPublicNote,
  saveArtworkPublicNote,
} from "@/app/public-notes/actions";
import { formatReflectionDate } from "@/lib/artwork-reflections";
import {
  PUBLIC_NOTE_DELETE_CONFIRM,
  PUBLIC_NOTE_DELETE_ERROR,
  PUBLIC_NOTE_HIDE_CONFIRM,
  PUBLIC_NOTE_HIDE_ERROR,
  PUBLIC_NOTE_NAME_MAX,
  PUBLIC_NOTE_PUBLISH_REQUIRED,
  PUBLIC_NOTE_REPORT_CONFIRM,
  PUBLIC_NOTE_REPORT_ERROR,
  PUBLIC_NOTE_SAVE_ERROR,
  PUBLIC_NOTE_TEXT_MAX,
  sanitizePublicNickname,
  sanitizePublicNoteBody,
  ArtworkPublicNoteError,
  type ArtworkPublicNote,
} from "@/lib/artwork-public-notes";
import { useState, type FormEvent } from "react";

type ArtworkPublicNotesSectionProps = {
  artworkId: string;
  initialNotes: ArtworkPublicNote[];
  initialNickname: string | null;
};

export function ArtworkPublicNotesSection({
  artworkId,
  initialNotes,
  initialNickname,
}: ArtworkPublicNotesSectionProps) {
  const [notes, setNotes] = useState(initialNotes);
  const [nickname, setNickname] = useState(initialNickname ?? "");
  const mine = notes.find((note) => note.mine) ?? null;
  const others = notes.filter((note) => !note.mine);

  return (
    <section className="mt-5 border-t border-border/80 pt-4">
      <h2 className="font-medium text-[1.08rem] leading-snug">
        다른 사람들의 감상
      </h2>
      <p className="mt-1.5 text-[12px] leading-relaxed text-muted-foreground">
        로그인한 사람에게 닉네임과 감상, 작성일이 보입니다. 나의 비공개 감상과는
        따로 저장됩니다.
      </p>

      {mine ? (
        <OwnPublicNote
          note={mine}
          onChange={(next) => {
            setNotes((current) =>
              current.map((note) => (note.id === next.id ? next : note)),
            );
          }}
          onDeleted={(id) => {
            setNotes((current) => current.filter((note) => note.id !== id));
          }}
        />
      ) : (
        <PublicNoteComposer
          artworkId={artworkId}
          nickname={nickname}
          onNicknameChange={setNickname}
          onSaved={(note) => {
            setNotes((current) => [note, ...current.filter((item) => !item.mine)]);
            setNickname(note.displayName);
          }}
        />
      )}

      {others.length > 0 ? (
        <ul className="mt-4 space-y-4">
          {others.map((note) => (
            <PublicNoteItem
              key={note.id}
              note={note}
              onHidden={(id) => {
                setNotes((current) => current.filter((item) => item.id !== id));
              }}
            />
          ))}
        </ul>
      ) : (
        <p className="mt-3 text-[13px] leading-relaxed text-muted-foreground">
          아직 다른 사람의 공개 감상이 없어요.
        </p>
      )}
    </section>
  );
}

function PublicNoteComposer({
  artworkId,
  nickname,
  onNicknameChange,
  onSaved,
}: {
  artworkId: string;
  nickname: string;
  onNicknameChange: (value: string) => void;
  onSaved: (note: ArtworkPublicNote) => void;
}) {
  const [body, setBody] = useState("");
  const [publish, setPublish] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setError(null);
    if (!publish) {
      setError(PUBLIC_NOTE_PUBLISH_REQUIRED);
      return;
    }
    let nextBody = "";
    let nextName = "";
    try {
      nextBody = sanitizePublicNoteBody(body);
      nextName = sanitizePublicNickname(nickname);
    } catch (caught) {
      setError(
        caught instanceof ArtworkPublicNoteError
          ? caught.message
          : PUBLIC_NOTE_SAVE_ERROR,
      );
      return;
    }

    setPending(true);
    try {
      const saved = await saveArtworkPublicNote({
        artworkId,
        body: nextBody,
        nickname: nextName,
        publish: true,
      });
      setBody("");
      setPublish(false);
      onSaved(saved);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : PUBLIC_NOTE_SAVE_ERROR);
    } finally {
      setPending(false);
    }
  }

  return (
    <form className="mt-3" onSubmit={(event) => void onSubmit(event)}>
      <label className="block text-[12px] text-muted-foreground" htmlFor="public-note-name">
        닉네임
      </label>
      <input
        id="public-note-name"
        value={nickname}
        maxLength={PUBLIC_NOTE_NAME_MAX}
        onChange={(event) => onNicknameChange(event.target.value)}
        className="mt-1 w-full border-0 border-b border-border bg-transparent px-0 py-2 text-[13px] outline-none focus:border-foreground"
      />
      <label className="mt-3 block text-[12px] text-muted-foreground" htmlFor="public-note-body">
        감상
      </label>
      <textarea
        id="public-note-body"
        value={body}
        maxLength={PUBLIC_NOTE_TEXT_MAX}
        rows={4}
        onChange={(event) => setBody(event.target.value.slice(0, PUBLIC_NOTE_TEXT_MAX))}
        className="mt-1 min-h-[5.5rem] w-full resize-none border-0 border-b border-border bg-transparent px-0 py-2 text-[13px] leading-relaxed outline-none focus:border-foreground"
      />
      <p className="mt-1.5 text-right text-[11px] tracking-wide text-muted-foreground">
        {body.length} / {PUBLIC_NOTE_TEXT_MAX}
      </p>
      <label className="mt-2 flex items-start gap-2 text-[13px] leading-relaxed">
        <input
          type="checkbox"
          className="mt-1"
          checked={publish}
          onChange={(event) => setPublish(event.target.checked)}
        />
        이 감상을 다른 사람에게 공개
      </label>
      {error ? (
        <p className="mt-2 text-[13px] leading-relaxed text-destructive">{error}</p>
      ) : null}
      <button
        type="submit"
        className="mt-3 min-h-9 text-[13px] tracking-wide underline decoration-border underline-offset-4 disabled:opacity-50"
        disabled={pending}
      >
        공개 감상 저장
      </button>
    </form>
  );
}

function OwnPublicNote({
  note,
  onChange,
  onDeleted,
}: {
  note: ArtworkPublicNote;
  onChange: (note: ArtworkPublicNote) => void;
  onDeleted: (id: string) => void;
}) {
  const [editing, setEditing] = useState(false);
  const [body, setBody] = useState(note.body);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function save(event: FormEvent) {
    event.preventDefault();
    setError(null);
    let nextBody = "";
    try {
      nextBody = sanitizePublicNoteBody(body);
    } catch (caught) {
      setError(
        caught instanceof ArtworkPublicNoteError
          ? caught.message
          : PUBLIC_NOTE_SAVE_ERROR,
      );
      return;
    }
    setPending(true);
    try {
      const saved = await saveArtworkPublicNote({
        artworkId: note.artworkId,
        body: nextBody,
        nickname: note.displayName,
        publish: true,
      });
      onChange(saved);
      setEditing(false);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : PUBLIC_NOTE_SAVE_ERROR);
    } finally {
      setPending(false);
    }
  }

  async function remove() {
    if (!window.confirm(PUBLIC_NOTE_DELETE_CONFIRM)) {
      return;
    }
    setPending(true);
    setError(null);
    try {
      await deleteArtworkPublicNote(note.id);
      onDeleted(note.id);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : PUBLIC_NOTE_DELETE_ERROR);
      setPending(false);
    }
  }

  if (editing) {
    return (
      <form className="mt-3" onSubmit={(event) => void save(event)}>
        <textarea
          value={body}
          maxLength={PUBLIC_NOTE_TEXT_MAX}
          rows={4}
          onChange={(event) => setBody(event.target.value.slice(0, PUBLIC_NOTE_TEXT_MAX))}
          className="min-h-[5.5rem] w-full resize-none border-0 border-b border-border bg-transparent px-0 py-2 text-[13px] leading-relaxed outline-none focus:border-foreground"
        />
        <p className="mt-1.5 text-right text-[11px] tracking-wide text-muted-foreground">
          {body.length} / {PUBLIC_NOTE_TEXT_MAX}
        </p>
        {error ? (
          <p className="mt-2 text-[13px] text-destructive">{error}</p>
        ) : null}
        <div className="mt-2 flex gap-3">
          <button
            type="submit"
            className="min-h-9 text-[13px] underline decoration-border underline-offset-4 disabled:opacity-50"
            disabled={pending}
          >
            저장
          </button>
          <button
            type="button"
            className="min-h-9 text-[13px] text-muted-foreground underline decoration-border underline-offset-4 disabled:opacity-50"
            disabled={pending}
            onClick={() => {
              setBody(note.body);
              setEditing(false);
              setError(null);
            }}
          >
            취소
          </button>
        </div>
      </form>
    );
  }

  return (
    <div className="mt-3">
      <NoteBody note={note} />
      {error ? (
        <p className="mt-2 text-[13px] text-destructive">{error}</p>
      ) : null}
      <div className="mt-2 flex gap-3">
        <button
          type="button"
          className="min-h-9 text-[13px] underline decoration-border underline-offset-4 disabled:opacity-50"
          disabled={pending}
          onClick={() => setEditing(true)}
        >
          수정
        </button>
        <button
          type="button"
          className="min-h-9 text-[13px] text-muted-foreground underline decoration-border underline-offset-4 disabled:opacity-50"
          disabled={pending}
          onClick={() => void remove()}
        >
          삭제
        </button>
      </div>
    </div>
  );
}

function PublicNoteItem({
  note,
  onHidden,
}: {
  note: ArtworkPublicNote;
  onHidden: (id: string) => void;
}) {
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  async function report() {
    if (!window.confirm(PUBLIC_NOTE_REPORT_CONFIRM)) {
      return;
    }
    setPending(true);
    setMessage(null);
    try {
      await reportArtworkPublicNote(note.id);
      setMessage("신고했어요.");
    } catch (caught) {
      setMessage(caught instanceof Error ? caught.message : PUBLIC_NOTE_REPORT_ERROR);
    } finally {
      setPending(false);
    }
  }

  async function hide() {
    if (!window.confirm(PUBLIC_NOTE_HIDE_CONFIRM)) {
      return;
    }
    setPending(true);
    setMessage(null);
    try {
      await hideArtworkPublicNote(note.id);
      onHidden(note.id);
    } catch (caught) {
      setMessage(caught instanceof Error ? caught.message : PUBLIC_NOTE_HIDE_ERROR);
      setPending(false);
    }
  }

  return (
    <li>
      <NoteBody note={note} />
      {message ? (
        <p className="mt-2 text-[12px] text-muted-foreground">{message}</p>
      ) : null}
      <div className="mt-2 flex gap-3">
        <button
          type="button"
          className="text-[12px] text-muted-foreground"
          disabled={pending}
          onClick={() => void report()}
        >
          신고
        </button>
        <button
          type="button"
          className="text-[12px] text-muted-foreground"
          disabled={pending}
          onClick={() => void hide()}
        >
          숨기기
        </button>
      </div>
    </li>
  );
}

function NoteBody({ note }: { note: ArtworkPublicNote }) {
  const date = formatReflectionDate(note.createdAt);
  return (
    <div>
      <p className="text-[12px] text-muted-foreground">
        {note.displayName}
        {date ? ` · ${date}` : ""}
      </p>
      <p className="mt-1 whitespace-pre-wrap break-keep text-[13px] leading-relaxed">
        {note.body}
      </p>
    </div>
  );
}
