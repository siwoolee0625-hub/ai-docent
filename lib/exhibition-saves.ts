import { isDemoModeClient } from "@/lib/demo-mode";
import { isExhibitionUuid, type Exhibition } from "@/lib/exhibition";
import {
  EXHIBITION_SAVE_ERROR,
  UserLibraryError,
} from "@/lib/library-errors";
import { createClient } from "@/lib/supabase/client";
import type { SupabaseClient, User } from "@supabase/supabase-js";

export { EXHIBITION_SAVE_ERROR };

const SAVE_SELECT = "exhibition_id, created_at";

type LibraryClient = SupabaseClient;

function client(): LibraryClient {
  return createClient();
}

export async function getSavedExhibitionIds(
  supabase: LibraryClient = client(),
): Promise<string[]> {
  if (isDemoModeClient()) {
    return [];
  }

  const user = await getSessionUser(supabase);
  if (!user) {
    return [];
  }

  const { data, error } = await supabase
    .from("exhibition_saves")
    .select(SAVE_SELECT)
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  if (error) {
    if (isMissingSavesTable(error)) {
      return [];
    }
    throw new UserLibraryError(EXHIBITION_SAVE_ERROR);
  }

      return uniqueIds(
        (data ?? [])
          .map((row) => asNonEmptyString(row.exhibition_id))
          .filter((id): id is string => id !== null && isExhibitionUuid(id)),
      );
}

export async function toggleExhibitionSave(
  exhibitionId: string,
  supabase: LibraryClient = client(),
): Promise<boolean> {
  if (isDemoModeClient()) {
    throw new UserLibraryError(EXHIBITION_SAVE_ERROR);
  }

  const id = exhibitionId.trim();
  if (!isExhibitionUuid(id)) {
    throw new UserLibraryError(EXHIBITION_SAVE_ERROR);
  }

  const user = await requireUser(supabase);
  const existing = await hasExhibitionSave(supabase, user.id, id);

  if (existing) {
    const { error } = await supabase
      .from("exhibition_saves")
      .delete()
      .eq("user_id", user.id)
      .eq("exhibition_id", id);

    if (error) {
      if (isMissingSavesTable(error)) {
        throw new UserLibraryError(EXHIBITION_SAVE_ERROR);
      }
      throw new UserLibraryError(EXHIBITION_SAVE_ERROR);
    }

    return false;
  }

  const { error } = await supabase.from("exhibition_saves").insert({
    user_id: user.id,
    exhibition_id: id,
  });

  if (error) {
    if (isUniqueViolation(error)) {
      return true;
    }
    if (isMissingSavesTable(error)) {
      throw new UserLibraryError(EXHIBITION_SAVE_ERROR);
    }
    throw new UserLibraryError(EXHIBITION_SAVE_ERROR);
  }

  return true;
}

export function exhibitionsInSavedOrder<T extends { id: string }>(
  exhibitions: readonly T[],
  savedIds: readonly string[],
): T[] {
  const byId = new Map<string, T>();
  for (const exhibition of exhibitions) {
    if (!byId.has(exhibition.id)) {
      byId.set(exhibition.id, exhibition);
    }
  }

  const seen = new Set<string>();
  const ordered: T[] = [];
  for (const id of savedIds) {
    if (seen.has(id)) {
      continue;
    }
    seen.add(id);
    const exhibition = byId.get(id);
    if (exhibition) {
      ordered.push(exhibition);
    }
  }
  return ordered;
}

async function hasExhibitionSave(
  supabase: LibraryClient,
  userId: string,
  exhibitionId: string,
): Promise<boolean> {
  const { data, error } = await supabase
    .from("exhibition_saves")
    .select("exhibition_id")
    .eq("user_id", userId)
    .eq("exhibition_id", exhibitionId)
    .limit(1);

  if (error) {
    if (isMissingSavesTable(error)) {
      return false;
    }
    throw new UserLibraryError(EXHIBITION_SAVE_ERROR);
  }

  return (data ?? []).length > 0;
}

async function requireUser(supabase: LibraryClient): Promise<User> {
  const user = await getSessionUser(supabase);
  if (!user) {
    throw new UserLibraryError("로그인이 필요해요.", "unauthenticated");
  }
  return user;
}

async function getSessionUser(supabase: LibraryClient): Promise<User | null> {
  const { data, error } = await supabase.auth.getUser();
  if (error || !data.user) {
    return null;
  }
  return data.user;
}

export function isMissingSavesTable(error: unknown): boolean {
  const details = describeError(error);
  const code = (details.code ?? "").toUpperCase();
  const message = details.message ?? "";
  return (
    code === "42P01" ||
    code === "PGRST205" ||
    /could not find the table|relation .* does not exist/i.test(message)
  );
}

function isUniqueViolation(error: { code?: string; message?: string }): boolean {
  const code = error.code ?? "";
  const message = error.message ?? "";
  return code === "23505" || /duplicate key|already exists/i.test(message);
}

function describeError(error: unknown): { code?: string; message?: string } {
  if (!error || typeof error !== "object") {
    return {};
  }
  const record = error as { code?: unknown; message?: unknown };
  return {
    code: typeof record.code === "string" ? record.code : undefined,
    message: typeof record.message === "string" ? record.message : undefined,
  };
}

function uniqueIds(ids: string[]): string[] {
  return [...new Set(ids)];
}

function asNonEmptyString(value: unknown): string | null {
  if (typeof value !== "string") {
    return null;
  }
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : null;
}
