import "server-only";

import { isArtworkUuid } from "@/lib/artwork";
import {
  ArtworkPublicNoteError,
  asPublicNoteUuid,
  PUBLIC_NOTE_DELETE_ERROR,
  PUBLIC_NOTE_HIDE_ERROR,
  PUBLIC_NOTE_LIST_LIMIT,
  PUBLIC_NOTE_PUBLISH_REQUIRED,
  PUBLIC_NOTE_REPORT_ERROR,
  PUBLIC_NOTE_RESTRICTED,
  PUBLIC_NOTE_SAVE_ERROR,
  sanitizePublicNickname,
  sanitizePublicNoteBody,
  sanitizePublicNoteReason,
  type ArtworkPublicNote,
} from "@/lib/artwork-public-notes";
import { isDemoModeServer } from "@/lib/demo-mode.server";
import { createClient } from "@/lib/supabase/server";
import type { SupabaseClient, User } from "@supabase/supabase-js";
import { io } from "next/cache";

const NOTE_SELECT =
  "id, artwork_id, body, display_name, created_at, updated_at";

export type ArtworkPublicNotesState = {
  notes: ArtworkPublicNote[];
  nickname: string | null;
};

export async function listArtworkPublicNotes(
  artworkId: string,
): Promise<ArtworkPublicNotesState | null> {
  await io();
  if (await isDemoModeServer() || !isArtworkUuid(artworkId)) {
    return null;
  }

  const supabase = await createClient();
  const user = await getSessionUser(supabase);
  if (!user) {
    return null;
  }

  const { data, error } = await supabase.rpc("list_artwork_public_notes", {
    p_artwork_id: artworkId,
  });

  if (error) {
    if (isMissingRelation(error)) {
      return null;
    }
    console.error("[public-notes] list failed");
    return { notes: [], nickname: await readNickname(supabase, user.id) };
  }

  const notes = (Array.isArray(data) ? data : [])
    .map((row) => parsePublicNote(row))
    .filter((note): note is ArtworkPublicNote => note !== null)
    .slice(0, PUBLIC_NOTE_LIST_LIMIT);

  return {
    notes,
    nickname: await readNickname(supabase, user.id),
  };
}

export async function saveArtworkPublicNote(input: {
  artworkId: string;
  body: string;
  nickname: string;
  publish: boolean;
}): Promise<ArtworkPublicNote> {
  await io();
  if (await isDemoModeServer()) {
    throw new ArtworkPublicNoteError(PUBLIC_NOTE_SAVE_ERROR);
  }
  if (!input.publish) {
    throw new ArtworkPublicNoteError(PUBLIC_NOTE_PUBLISH_REQUIRED, "validation");
  }
  if (!isArtworkUuid(input.artworkId)) {
    throw new ArtworkPublicNoteError(PUBLIC_NOTE_SAVE_ERROR, "validation");
  }

  const supabase = await createClient();
  const user = await requireUser(supabase);
  const body = sanitizePublicNoteBody(input.body);
  const nickname = sanitizePublicNickname(input.nickname);
  await saveNickname(supabase, user.id, nickname);

  const existing = await findOwnNote(supabase, input.artworkId);
  if (existing) {
    const { data, error } = await supabase
      .from("artwork_public_notes")
      .update({
        body,
        display_name: nickname,
      })
      .eq("id", existing.id)
      .select(NOTE_SELECT)
      .single();
    return savedNote(data, error);
  }

  const { data, error } = await supabase
    .from("artwork_public_notes")
    .insert({
      user_id: user.id,
      artwork_id: input.artworkId,
      body,
      display_name: nickname,
    })
    .select(NOTE_SELECT)
    .single();

  if (error && isUniqueViolation(error)) {
    const raced = await findOwnNote(supabase, input.artworkId);
    if (raced) {
      const retry = await supabase
        .from("artwork_public_notes")
        .update({
          body,
          display_name: nickname,
        })
        .eq("id", raced.id)
        .select(NOTE_SELECT)
        .single();
      return savedNote(retry.data, retry.error);
    }
  }

  return savedNote(data, error);
}

export async function deleteArtworkPublicNote(id: string): Promise<void> {
  await io();
  if (await isDemoModeServer()) {
    throw new ArtworkPublicNoteError(PUBLIC_NOTE_DELETE_ERROR);
  }
  const noteId = asPublicNoteUuid(id);
  if (!noteId) {
    throw new ArtworkPublicNoteError(PUBLIC_NOTE_DELETE_ERROR, "validation");
  }

  const supabase = await createClient();
  await requireUser(supabase);
  const { data, error } = await supabase
    .from("artwork_public_notes")
    .delete()
    .eq("id", noteId)
    .select("id")
    .maybeSingle();

  if (error || !data) {
    throw new ArtworkPublicNoteError(PUBLIC_NOTE_DELETE_ERROR);
  }
}

export async function reportArtworkPublicNote(id: string): Promise<void> {
  await io();
  if (await isDemoModeServer()) {
    throw new ArtworkPublicNoteError(PUBLIC_NOTE_REPORT_ERROR);
  }
  const noteId = asPublicNoteUuid(id);
  if (!noteId) {
    throw new ArtworkPublicNoteError(PUBLIC_NOTE_REPORT_ERROR, "validation");
  }

  const supabase = await createClient();
  const user = await requireUser(supabase);
  const { error } = await supabase.from("artwork_public_note_reports").insert({
    note_id: noteId,
    reporter_id: user.id,
    reason: sanitizePublicNoteReason("부적절한 내용"),
  });

  if (error && !isUniqueViolation(error)) {
    throw new ArtworkPublicNoteError(PUBLIC_NOTE_REPORT_ERROR);
  }
}

export async function hideArtworkPublicNote(id: string): Promise<void> {
  await io();
  if (await isDemoModeServer()) {
    throw new ArtworkPublicNoteError(PUBLIC_NOTE_HIDE_ERROR);
  }
  const noteId = asPublicNoteUuid(id);
  if (!noteId) {
    throw new ArtworkPublicNoteError(PUBLIC_NOTE_HIDE_ERROR, "validation");
  }

  const supabase = await createClient();
  const user = await requireUser(supabase);
  const { error } = await supabase.from("artwork_public_note_hides").insert({
    user_id: user.id,
    note_id: noteId,
  });

  if (error && !isUniqueViolation(error)) {
    throw new ArtworkPublicNoteError(PUBLIC_NOTE_HIDE_ERROR);
  }
}

async function saveNickname(
  supabase: SupabaseClient,
  userId: string,
  nickname: string,
): Promise<void> {
  const { data, error } = await supabase
    .from("profiles")
    .update({ nickname })
    .eq("id", userId)
    .select("id")
    .maybeSingle();

  if (error) {
    if (isMissingNicknameColumn(error)) {
      return;
    }
    throw new ArtworkPublicNoteError(PUBLIC_NOTE_SAVE_ERROR);
  }
  if (data?.id === userId) {
    return;
  }

  const inserted = await supabase
    .from("profiles")
    .insert({
      id: userId,
      nickname,
    })
    .select("id")
    .maybeSingle();
  if (inserted.error && !isUniqueViolation(inserted.error)) {
    if (isMissingNicknameColumn(inserted.error)) {
      return;
    }
    throw new ArtworkPublicNoteError(PUBLIC_NOTE_SAVE_ERROR);
  }
  if (!inserted.error && inserted.data?.id !== userId) {
    throw new ArtworkPublicNoteError(PUBLIC_NOTE_RESTRICTED, "restricted");
  }
}

async function readNickname(
  supabase: SupabaseClient,
  userId: string,
): Promise<string | null> {
  const { data, error } = await supabase
    .from("profiles")
    .select("nickname")
    .eq("id", userId)
    .maybeSingle();
  if (error || !data || typeof data.nickname !== "string") {
    return null;
  }
  const trimmed = data.nickname.trim();
  return trimmed || null;
}

async function findOwnNote(
  supabase: SupabaseClient,
  artworkId: string,
): Promise<{ id: string } | null> {
  const { data, error } = await supabase.rpc("own_public_note_id", {
    p_artwork_id: artworkId,
  });
  if (error || typeof data !== "string") {
    return null;
  }
  const id = asPublicNoteUuid(data);
  return id ? { id } : null;
}

function savedNote(
  data: unknown,
  error: { code?: string; message?: string } | null,
): ArtworkPublicNote {
  if (error) {
    if (isRestricted(error)) {
      throw new ArtworkPublicNoteError(PUBLIC_NOTE_RESTRICTED, "restricted");
    }
    throw new ArtworkPublicNoteError(PUBLIC_NOTE_SAVE_ERROR);
  }
  const note = parsePublicNote(data, true);
  if (!note) {
    throw new ArtworkPublicNoteError(PUBLIC_NOTE_SAVE_ERROR);
  }
  return note;
}

function parsePublicNote(row: unknown, mineOverride?: boolean): ArtworkPublicNote | null {
  if (!row || typeof row !== "object") {
    return null;
  }
  const record = row as Record<string, unknown>;
  const id = asPublicNoteUuid(record.id);
  const artworkId = asPublicNoteUuid(record.artwork_id);
  const body = typeof record.body === "string" ? record.body.trim() : "";
  const displayName =
    typeof record.display_name === "string" ? record.display_name.trim() : "";
  const createdAt = typeof record.created_at === "string" ? record.created_at : "";
  const updatedAt = typeof record.updated_at === "string" ? record.updated_at : "";
  const mine =
    typeof mineOverride === "boolean"
      ? mineOverride
      : record.mine === true;
  if (!id || !artworkId || !body || !displayName || !createdAt) {
    return null;
  }
  return {
    id,
    artworkId,
    body,
    displayName,
    createdAt,
    updatedAt: updatedAt || createdAt,
    mine,
  };
}

async function requireUser(supabase: SupabaseClient): Promise<User> {
  const user = await getSessionUser(supabase);
  if (!user) {
    throw new ArtworkPublicNoteError("로그인이 필요해요.", "unauthenticated");
  }
  return user;
}

async function getSessionUser(supabase: SupabaseClient): Promise<User | null> {
  const { data, error } = await supabase.auth.getUser();
  if (error || !data.user) {
    return null;
  }
  return data.user;
}

function isUniqueViolation(error: { code?: string; message?: string }): boolean {
  const code = error.code ?? "";
  const message = error.message ?? "";
  return code === "23505" || /duplicate key|already exists/i.test(message);
}

function isRestricted(error: { code?: string; message?: string }): boolean {
  const message = error.message ?? "";
  return /public_notes_author_allowed|row-level security|42501/i.test(message);
}

function isMissingNicknameColumn(error: { code?: string; message?: string }): boolean {
  const message = error.message ?? "";
  return (
    (error.code === "42703" || error.code === "PGRST204") &&
    /nickname/i.test(message)
  );
}

function isMissingRelation(error: { code?: string; message?: string }): boolean {
  const code = error.code ?? "";
  const message = (error.message ?? "").toLowerCase();
  return (
    code === "PGRST202" ||
    code === "PGRST205" ||
    code === "42883" ||
    code === "42P01" ||
    message.includes("does not exist") ||
    message.includes("could not find the function") ||
    message.includes("could not find the table") ||
    message.includes("schema cache")
  );
}
