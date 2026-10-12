import "server-only";

import { ACCOUNT_DELETE_ERROR } from "@/lib/account";
import { userAiUsageSubject } from "@/lib/ai-api-guard";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import type { SupabaseClient } from "@supabase/supabase-js";

const PERSONAL_ARTWORKS_BUCKET = "personal-artworks";
const STORAGE_LIST_LIMIT = 100;
const STORAGE_REMOVE_BATCH = 100;

type DeleteStage =
  | "auth"
  | "storage"
  | "owned-rows"
  | "usage"
  | "auth-user"
  | "sign-out";

export class AccountDeletionError extends Error {
  stage: DeleteStage;

  constructor(stage: DeleteStage, message = ACCOUNT_DELETE_ERROR) {
    super(message);
    this.name = "AccountDeletionError";
    this.stage = stage;
  }
}

/**
 * Deletes the current authenticated user and their private data.
 *
 * Auth user id is taken from the verified session only. The client cannot
 * pass a target user id.
 *
 * Cascade (auth.users ON DELETE CASCADE) from tracked migrations:
 * - personal_artworks
 * - artwork_views
 * - artwork_reflections
 * - exhibition_saves
 * - exhibition_visits → exhibition_visit_items
 * - artwork_public_notes, and their reports and hides
 * - artwork_public_note_reports.reporter_id
 * - artwork_public_note_hides.user_id
 * - collection_items.personal_artwork_id → personal_artworks
 *
 * Manual cleanup before auth deletion:
 * - personal-artworks storage objects (storage does not cascade)
 * - favorites / collections / collection_items — original library tables are
 *   not in tracked migrations, so cascade is not assumed
 * - profiles — only if the table exists; ignored when missing
 *   (includes taste_starter_status for the normal app)
 * - ai_api_usage rows for subject user:{this user id} only, via
 *   delete_ai_api_usage_for_user. Demo ip: rows and other users are not
 *   matched. The table is not writable by service_role, so this RPC is
 *   required. A missing function or delete error stops account deletion.

 *
 * Public catalog (artworks, exhibitions, artwork_sources, artist_profiles,
 * artwork-images) is never deleted.
 */
export async function deleteCurrentAccount(): Promise<void> {
  const supabase = await createClient();
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError || !user?.id) {
    throw new AccountDeletionError("auth");
  }

  const userId = user.id;
  let admin: SupabaseClient;

  try {
    admin = createAdminClient();
  } catch (error) {
    logDeletionFailure("auth-user", error);
    throw new AccountDeletionError("auth-user");
  }

  try {
    await deletePersonalArtworkStorage(admin, userId);
  } catch (error) {
    logDeletionFailure("storage", error);
    throw new AccountDeletionError("storage");
  }

  try {
    await deleteUnconfirmedOwnedRows(admin, userId);
  } catch (error) {
    logDeletionFailure("owned-rows", error);
    throw new AccountDeletionError("owned-rows");
  }

  try {
    await deleteUserAiUsage(admin, userId);
  } catch (error) {
    logDeletionFailure("usage", error);
    throw new AccountDeletionError("usage");
  }

  const { error: deleteUserError } = await admin.auth.admin.deleteUser(userId);
  if (deleteUserError) {
    logDeletionFailure("auth-user", deleteUserError);
    throw new AccountDeletionError("auth-user");
  }

  const { error: signOutError } = await supabase.auth.signOut();
  if (signOutError) {
    logDeletionFailure("sign-out", signOutError);
  }
}

async function deletePersonalArtworkStorage(
  admin: SupabaseClient,
  userId: string,
): Promise<void> {
  const paths = new Set<string>();

  const { data: rows, error: rowError } = await admin
    .from("personal_artworks")
    .select("image_path")
    .eq("user_id", userId);

  if (rowError && !isMissingRelationError(rowError)) {
    throw rowError;
  }

  for (const row of rows ?? []) {
    const path = asStoragePath(row.image_path, userId);
    if (path) {
      paths.add(path);
    }
  }

  for (const path of await listStoragePaths(admin, userId)) {
    paths.add(path);
  }

  const toRemove = [...paths];
  for (let index = 0; index < toRemove.length; index += STORAGE_REMOVE_BATCH) {
    const batch = toRemove.slice(index, index + STORAGE_REMOVE_BATCH);
    const { error } = await admin.storage
      .from(PERSONAL_ARTWORKS_BUCKET)
      .remove(batch);
    if (error) {
      throw error;
    }
  }
}

async function listStoragePaths(
  admin: SupabaseClient,
  prefix: string,
): Promise<string[]> {
  const paths: string[] = [];
  let offset = 0;

  for (;;) {
    const { data, error } = await admin.storage
      .from(PERSONAL_ARTWORKS_BUCKET)
      .list(prefix, { limit: STORAGE_LIST_LIMIT, offset });

    if (error) {
      if (isMissingStorageFolderError(error)) {
        return paths;
      }
      throw error;
    }

    const items = data ?? [];
    for (const item of items) {
      const name = item.name?.trim();
      if (!name || name === "." || name === "..") {
        continue;
      }
      const childPath = `${prefix}/${name}`;
      if (!item.id) {
        paths.push(...(await listStoragePaths(admin, childPath)));
        continue;
      }
      paths.push(childPath);
    }

    if (items.length < STORAGE_LIST_LIMIT) {
      break;
    }
    offset += STORAGE_LIST_LIMIT;
  }

  return paths;
}

async function deleteUserAiUsage(
  admin: SupabaseClient,
  userId: string,
): Promise<void> {
  if (!userAiUsageSubject(userId)) {
    throw new Error("invalid-user");
  }

  const { error } = await admin.rpc("delete_ai_api_usage_for_user", {
    p_user_id: userId,
  });
  if (error) {
    throw error;
  }
}

async function deleteUnconfirmedOwnedRows(
  admin: SupabaseClient,
  userId: string,
): Promise<void> {
  const { data: collections, error: collectionsError } = await admin
    .from("collections")
    .select("id")
    .eq("user_id", userId);

  if (collectionsError && !isMissingRelationError(collectionsError)) {
    throw collectionsError;
  }

  const collectionIds = (collections ?? [])
    .map((row) => asNonEmptyString(row.id))
    .filter((id): id is string => Boolean(id));

  if (collectionIds.length > 0) {
    const { error: itemsError } = await admin
      .from("collection_items")
      .delete()
      .in("collection_id", collectionIds);
    if (itemsError && !isMissingRelationError(itemsError)) {
      throw itemsError;
    }

    const { error: deleteCollectionsError } = await admin
      .from("collections")
      .delete()
      .eq("user_id", userId);
    if (
      deleteCollectionsError &&
      !isMissingRelationError(deleteCollectionsError)
    ) {
      throw deleteCollectionsError;
    }
  }

  const { error: favoritesError } = await admin
    .from("favorites")
    .delete()
    .eq("user_id", userId);
  if (favoritesError && !isMissingRelationError(favoritesError)) {
    throw favoritesError;
  }

  const { error: profilesError } = await admin
    .from("profiles")
    .delete()
    .eq("id", userId);
  if (profilesError && !isMissingRelationError(profilesError)) {
    const { error: profilesUserError } = await admin
      .from("profiles")
      .delete()
      .eq("user_id", userId);
    if (profilesUserError && !isMissingRelationError(profilesUserError)) {
      throw profilesUserError;
    }
  }
}

function asStoragePath(value: unknown, userId: string): string | null {
  const path = asNonEmptyString(value);
  if (!path) {
    return null;
  }
  if (path.includes("..") || path.startsWith("/")) {
    return null;
  }
  if (path !== userId && !path.startsWith(`${userId}/`)) {
    return null;
  }
  return path;
}

function asNonEmptyString(value: unknown): string | null {
  if (typeof value !== "string") {
    return null;
  }
  const trimmed = value.trim();
  return trimmed ? trimmed : null;
}

function isMissingRelationError(error: { code?: string; message?: string }) {
  const code = error.code ?? "";
  const message = (error.message ?? "").toLowerCase();
  return (
    code === "PGRST205" ||
    code === "42P01" ||
    code === "42703" ||
    message.includes("does not exist") ||
    message.includes("could not find the table") ||
    message.includes("schema cache")
  );
}

function isMissingStorageFolderError(error: { message?: string; statusCode?: string }) {
  const message = (error.message ?? "").toLowerCase();
  const status = error.statusCode ?? "";
  return (
    status === "404" ||
    message.includes("not found") ||
    message.includes("the resource was not found")
  );
}

function logDeletionFailure(stage: DeleteStage, error: unknown) {
  const code =
    error && typeof error === "object" && "code" in error
      ? String((error as { code?: unknown }).code ?? "")
      : "";
  const name = error instanceof Error ? error.name : typeof error;
  console.error(
    "[account] delete failed",
    `stage=${stage}`,
    `name=${name}`,
    code ? `code=${code}` : "code=n/a",
  );
}
