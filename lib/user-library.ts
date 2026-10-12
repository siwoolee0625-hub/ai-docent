import {
  ARTWORK_SELECT_COLUMN_CANDIDATES,
  parseArtworkRow,
  type Artwork,
} from "@/lib/artwork";
import { isDemoModeClient } from "@/lib/demo-mode";
import {
  addDemoArtworkToCollection,
  addDemoPersonalArtworkToCollection,
  createDemoCollection,
  deleteDemoCollection,
  getDemoCollectionDetail,
  getDemoCollections,
  getDemoFavoriteIds,
  getDemoFavorites,
  removeDemoArtworkFromCollection,
  removeDemoPersonalArtworkFromCollection,
  toggleDemoFavorite,
  updateDemoCollection,
} from "@/lib/demo-library";
import {
  getPersonalArtworksByIds,
  type PersonalArtwork,
} from "@/lib/personal-artworks";
import { createClient } from "@/lib/supabase/client";
import type { SupabaseClient, User } from "@supabase/supabase-js";

export {
  COLLECTION_CREATE_ERROR,
  COLLECTION_DELETE_ERROR,
  COLLECTION_DUPLICATE_ITEM,
  COLLECTION_ITEM_ADD_ERROR,
  COLLECTION_ITEM_REMOVE_ERROR,
  COLLECTION_UNAVAILABLE,
  COLLECTION_UPDATE_ERROR,
  FAVORITE_SAVE_ERROR,
  UserLibraryError,
} from "@/lib/library-errors";
import {
  COLLECTION_CREATE_ERROR,
  COLLECTION_DELETE_ERROR,
  COLLECTION_DUPLICATE_ITEM,
  COLLECTION_ITEM_ADD_ERROR,
  COLLECTION_ITEM_REMOVE_ERROR,
  COLLECTION_UNAVAILABLE,
  COLLECTION_UPDATE_ERROR,
  FAVORITE_SAVE_ERROR,
  UserLibraryError,
} from "@/lib/library-errors";

export type UserCollection = {
  id: string;
  user_id: string;
  name: string;
  description: string | null;
  created_at: string;
  artworkCount: number;
};

export type CollectionCatalogItem = {
  kind: "catalog";
  artwork: Artwork;
};

export type CollectionPersonalItem = {
  kind: "personal";
  personalArtwork: PersonalArtwork;
};

export type CollectionItem = CollectionCatalogItem | CollectionPersonalItem;

export type CollectionDetail = {
  collection: UserCollection;
  items: CollectionItem[];
};

type LibraryClient = SupabaseClient;

function client(): LibraryClient {
  return createClient();
}

export async function getFavoriteIds(
  supabase: LibraryClient = client(),
): Promise<string[]> {
  if (isDemoModeClient()) {
    return getDemoFavoriteIds();
  }

  const user = await requireUser(supabase);
  const { data, error } = await supabase
    .from("favorites")
    .select("artwork_id, created_at")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  if (error) {
    throw new UserLibraryError(FAVORITE_SAVE_ERROR);
  }

  return uniqueIds(
    (data ?? [])
      .map((row) => asNonEmptyString(row.artwork_id))
      .filter((id): id is string => Boolean(id)),
  );
}

export async function getFavorites(
  supabase: LibraryClient = client(),
): Promise<Artwork[]> {
  if (isDemoModeClient()) {
    return getDemoFavorites();
  }

  const user = await requireUser(supabase);
  const { data, error } = await supabase
    .from("favorites")
    .select("artwork_id, created_at")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  if (error) {
    throw new UserLibraryError(FAVORITE_SAVE_ERROR);
  }

  const ids = uniqueIds(
    (data ?? [])
      .map((row) => asNonEmptyString(row.artwork_id))
      .filter((id): id is string => Boolean(id)),
  );

  return loadArtworksByIds(supabase, ids);
}

export async function toggleFavorite(
  artworkId: string,
  supabase: LibraryClient = client(),
): Promise<boolean> {
  if (isDemoModeClient()) {
    return toggleDemoFavorite(artworkId);
  }

  const user = await requireUser(supabase);
  const existing = await hasFavorite(supabase, user.id, artworkId);

  if (existing) {
    const { error } = await supabase
      .from("favorites")
      .delete()
      .eq("user_id", user.id)
      .eq("artwork_id", artworkId);

    if (error) {
      throw new UserLibraryError(FAVORITE_SAVE_ERROR);
    }

    return false;
  }

  const { error } = await supabase.from("favorites").insert({
    user_id: user.id,
    artwork_id: artworkId,
  });

  if (error) {
    if (isUniqueViolation(error)) {
      return true;
    }
    throw new UserLibraryError(FAVORITE_SAVE_ERROR);
  }

  return true;
}

export async function addFavorites(
  artworkIds: readonly string[],
  supabase: LibraryClient = client(),
): Promise<string[]> {
  if (isDemoModeClient()) {
    const saved: string[] = [];
    for (const artworkId of uniqueIds([...artworkIds])) {
      const ids = getDemoFavoriteIds();
      if (ids.includes(artworkId)) {
        saved.push(artworkId);
        continue;
      }
      await toggleDemoFavorite(artworkId);
      saved.push(artworkId);
    }
    return saved;
  }

  const user = await requireUser(supabase);
  const unique = uniqueIds([...artworkIds]);
  if (unique.length === 0) {
    return [];
  }

  const existing = new Set(await getFavoriteIds(supabase));
  const toInsert = unique.filter((id) => !existing.has(id));
  if (toInsert.length === 0) {
    return unique;
  }

  const { error } = await supabase.from("favorites").insert(
    toInsert.map((artwork_id) => ({
      user_id: user.id,
      artwork_id,
    })),
  );

  if (!error) {
    return unique;
  }
  if (isUniqueViolation(error)) {
    return unique;
  }

  const saved: string[] = unique.filter((id) => existing.has(id));
  for (const artworkId of toInsert) {
    const { error: insertError } = await supabase.from("favorites").insert({
      user_id: user.id,
      artwork_id: artworkId,
    });
    if (!insertError || isUniqueViolation(insertError)) {
      saved.push(artworkId);
      continue;
    }
    throw new UserLibraryError(FAVORITE_SAVE_ERROR);
  }
  return saved;
}

export async function getCollections(
  supabase: LibraryClient = client(),
): Promise<UserCollection[]> {
  if (isDemoModeClient()) {
    return getDemoCollections();
  }

  const user = await requireUser(supabase);
  const { data, error } = await supabase
    .from("collections")
    .select("id, user_id, name, description, created_at")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  if (error) {
    throw new UserLibraryError(COLLECTION_CREATE_ERROR);
  }

  const collections = (data ?? [])
    .map((row) => parseCollectionRow(row, 0))
    .filter((row): row is UserCollection => Boolean(row));

  if (collections.length === 0) {
    return [];
  }

  const counts = await countCollectionItems(
    supabase,
    collections.map((collection) => collection.id),
  );

  return collections.map((collection) => ({
    ...collection,
    artworkCount: counts.get(collection.id) ?? 0,
  }));
}

export async function createCollection(
  name: string,
  description?: string,
  supabase: LibraryClient = client(),
): Promise<UserCollection> {
  if (isDemoModeClient()) {
    return createDemoCollection(name, description);
  }

  const trimmedName = name.trim();
  if (!trimmedName) {
    throw new UserLibraryError("컬렉션 이름을 입력해 주세요.", "validation");
  }

  const user = await requireUser(supabase);
  const trimmedDescription = description?.trim() || null;

  const { data, error } = await supabase
    .from("collections")
    .insert({
      user_id: user.id,
      name: trimmedName,
      description: trimmedDescription,
    })
    .select("id, user_id, name, description, created_at")
    .single();

  if (error || !data) {
    throw new UserLibraryError(COLLECTION_CREATE_ERROR);
  }

  const collection = parseCollectionRow(data, 0);
  if (!collection) {
    throw new UserLibraryError(COLLECTION_CREATE_ERROR);
  }

  return collection;
}

export async function updateCollection(
  collectionId: string,
  input: { name: string; description?: string | null },
  supabase: LibraryClient = client(),
): Promise<UserCollection> {
  if (isDemoModeClient()) {
    return updateDemoCollection(collectionId, input);
  }

  const trimmedName = input.name.trim();
  if (!trimmedName) {
    throw new UserLibraryError("컬렉션 이름을 입력해 주세요.", "validation");
  }

  const user = await requireUser(supabase);
  const description =
    input.description == null ? null : input.description.trim() || null;

  const { data, error } = await supabase
    .from("collections")
    .update({
      name: trimmedName,
      description,
    })
    .eq("id", collectionId)
    .eq("user_id", user.id)
    .select("id, user_id, name, description, created_at")
    .maybeSingle();

  if (error) {
    throw new UserLibraryError(COLLECTION_UPDATE_ERROR);
  }

  const collection = parseCollectionRow(data, 0);
  if (!collection) {
    throw new UserLibraryError(COLLECTION_UNAVAILABLE, "not_found");
  }

  return collection;
}

export async function deleteCollection(
  collectionId: string,
  supabase: LibraryClient = client(),
): Promise<void> {
  if (isDemoModeClient()) {
    deleteDemoCollection(collectionId);
    return;
  }

  const user = await requireUser(supabase);
  const owned = await getOwnedCollection(supabase, user, collectionId);
  if (!owned) {
    throw new UserLibraryError(COLLECTION_UNAVAILABLE, "not_found");
  }

  const { error: itemsError } = await supabase
    .from("collection_items")
    .delete()
    .eq("collection_id", collectionId);

  if (itemsError) {
    throw new UserLibraryError(COLLECTION_DELETE_ERROR);
  }

  const { error } = await supabase
    .from("collections")
    .delete()
    .eq("id", collectionId)
    .eq("user_id", user.id);

  if (error) {
    throw new UserLibraryError(COLLECTION_DELETE_ERROR);
  }
}

export async function addArtworkToCollection(
  collectionId: string,
  artworkId: string,
  supabase: LibraryClient = client(),
): Promise<void> {
  if (isDemoModeClient()) {
    addDemoArtworkToCollection(collectionId, artworkId);
    return;
  }

  const user = await requireUser(supabase);
  const owned = await getOwnedCollection(supabase, user, collectionId);
  if (!owned) {
    throw new UserLibraryError(COLLECTION_UNAVAILABLE, "not_found");
  }

  const { data: existing, error: lookupError } = await supabase
    .from("collection_items")
    .select("artwork_id")
    .eq("collection_id", collectionId)
    .eq("artwork_id", artworkId)
    .limit(1);

  if (lookupError) {
    throw new UserLibraryError(COLLECTION_ITEM_ADD_ERROR);
  }

  if ((existing ?? []).length > 0) {
    throw new UserLibraryError(COLLECTION_DUPLICATE_ITEM, "duplicate");
  }

  const { error } = await supabase.from("collection_items").insert({
    collection_id: collectionId,
    artwork_id: artworkId,
  });

  if (error) {
    if (isUniqueViolation(error)) {
      throw new UserLibraryError(COLLECTION_DUPLICATE_ITEM, "duplicate");
    }
    throw new UserLibraryError(COLLECTION_ITEM_ADD_ERROR);
  }
}

export async function addPersonalArtworkToCollection(
  collectionId: string,
  personalArtworkId: string,
  supabase: LibraryClient = client(),
): Promise<void> {
  if (isDemoModeClient()) {
    addDemoPersonalArtworkToCollection(collectionId, personalArtworkId);
    return;
  }

  const user = await requireUser(supabase);
  const owned = await getOwnedCollection(supabase, user, collectionId);
  if (!owned) {
    throw new UserLibraryError(COLLECTION_UNAVAILABLE, "not_found");
  }

  const { data: personal, error: personalError } = await supabase
    .from("personal_artworks")
    .select("id")
    .eq("id", personalArtworkId)
    .eq("user_id", user.id)
    .maybeSingle();

  if (personalError || !personal) {
    throw new UserLibraryError(COLLECTION_ITEM_ADD_ERROR);
  }

  const { data: existing, error: lookupError } = await supabase
    .from("collection_items")
    .select("personal_artwork_id")
    .eq("collection_id", collectionId)
    .eq("personal_artwork_id", personalArtworkId)
    .limit(1);

  if (lookupError) {
    throw new UserLibraryError(COLLECTION_ITEM_ADD_ERROR);
  }

  if ((existing ?? []).length > 0) {
    throw new UserLibraryError(COLLECTION_DUPLICATE_ITEM, "duplicate");
  }

  const { error } = await supabase.from("collection_items").insert({
    collection_id: collectionId,
    personal_artwork_id: personalArtworkId,
  });

  if (error) {
    if (isUniqueViolation(error)) {
      throw new UserLibraryError(COLLECTION_DUPLICATE_ITEM, "duplicate");
    }
    throw new UserLibraryError(COLLECTION_ITEM_ADD_ERROR);
  }
}

export async function removeArtworkFromCollection(
  collectionId: string,
  artworkId: string,
  supabase: LibraryClient = client(),
): Promise<void> {
  if (isDemoModeClient()) {
    removeDemoArtworkFromCollection(collectionId, artworkId);
    return;
  }

  const user = await requireUser(supabase);
  const owned = await getOwnedCollection(supabase, user, collectionId);
  if (!owned) {
    throw new UserLibraryError(COLLECTION_UNAVAILABLE, "not_found");
  }

  const { error } = await supabase
    .from("collection_items")
    .delete()
    .eq("collection_id", collectionId)
    .eq("artwork_id", artworkId);

  if (error) {
    throw new UserLibraryError(COLLECTION_ITEM_REMOVE_ERROR);
  }
}

export async function removePersonalArtworkFromCollection(
  collectionId: string,
  personalArtworkId: string,
  supabase: LibraryClient = client(),
): Promise<void> {
  if (isDemoModeClient()) {
    removeDemoPersonalArtworkFromCollection(collectionId, personalArtworkId);
    return;
  }

  const user = await requireUser(supabase);
  const owned = await getOwnedCollection(supabase, user, collectionId);
  if (!owned) {
    throw new UserLibraryError(COLLECTION_UNAVAILABLE, "not_found");
  }

  const { error } = await supabase
    .from("collection_items")
    .delete()
    .eq("collection_id", collectionId)
    .eq("personal_artwork_id", personalArtworkId);

  if (error) {
    throw new UserLibraryError(COLLECTION_ITEM_REMOVE_ERROR);
  }
}

export async function getCollectionDetail(
  collectionId: string,
  supabase: LibraryClient = client(),
): Promise<CollectionDetail | null> {
  if (isDemoModeClient()) {
    return getDemoCollectionDetail(collectionId);
  }

  const user = await requireUser(supabase);
  const collection = await getOwnedCollection(supabase, user, collectionId);
  if (!collection) {
    return null;
  }

  const { data, error } = await supabase
    .from("collection_items")
    .select("artwork_id, personal_artwork_id, created_at")
    .eq("collection_id", collectionId)
    .order("created_at", { ascending: false });

  let rows: Array<Record<string, unknown>> = [];
  if (error) {
    if (!isMissingArtworkColumnError(error)) {
      throw new UserLibraryError(COLLECTION_UNAVAILABLE);
    }
    const fallback = await supabase
      .from("collection_items")
      .select("artwork_id, created_at")
      .eq("collection_id", collectionId)
      .order("created_at", { ascending: false });
    if (fallback.error) {
      throw new UserLibraryError(COLLECTION_UNAVAILABLE);
    }
    rows = (fallback.data ?? []) as Array<Record<string, unknown>>;
  } else {
    rows = (data ?? []) as Array<Record<string, unknown>>;
  }
  const catalogIds = uniqueIds(
    rows
      .map((row) => asNonEmptyString(row.artwork_id))
      .filter((id): id is string => Boolean(id)),
  );
  const personalIds = uniqueIds(
    rows
      .map((row) => asNonEmptyString(row.personal_artwork_id))
      .filter((id): id is string => Boolean(id)),
  );

  const [artworks, personalArtworks] = await Promise.all([
    loadArtworksByIds(supabase, catalogIds),
    getPersonalArtworksByIds(personalIds),
  ]);

  const artworkById = new Map(
    artworks.map((artwork) => [artwork.id, artwork] as const),
  );
  const personalById = new Map(
    personalArtworks.map((item) => [item.id, item] as const),
  );

  const items: CollectionItem[] = [];
  for (const row of rows) {
    const artworkId = asNonEmptyString(row.artwork_id);
    const personalArtworkId = asNonEmptyString(row.personal_artwork_id);
    if (artworkId) {
      const artwork = artworkById.get(artworkId);
      if (artwork) {
        items.push({ kind: "catalog", artwork });
      }
      continue;
    }
    if (personalArtworkId) {
      const personalArtwork = personalById.get(personalArtworkId);
      if (personalArtwork) {
        items.push({ kind: "personal", personalArtwork });
      }
    }
  }

  return {
    collection: {
      ...collection,
      artworkCount: items.length,
    },
    items,
  };
}

async function requireUser(supabase: LibraryClient): Promise<User> {
  const { data, error } = await supabase.auth.getUser();
  if (error || !data.user) {
    throw new UserLibraryError("로그인이 필요해요.", "unauthenticated");
  }
  return data.user;
}

async function hasFavorite(
  supabase: LibraryClient,
  userId: string,
  artworkId: string,
): Promise<boolean> {
  const { data, error } = await supabase
    .from("favorites")
    .select("artwork_id")
    .eq("user_id", userId)
    .eq("artwork_id", artworkId)
    .limit(1);

  if (error) {
    throw new UserLibraryError(FAVORITE_SAVE_ERROR);
  }

  return (data ?? []).length > 0;
}

async function getOwnedCollection(
  supabase: LibraryClient,
  user: User,
  collectionId: string,
): Promise<UserCollection | null> {
  const { data, error } = await supabase
    .from("collections")
    .select("id, user_id, name, description, created_at")
    .eq("id", collectionId)
    .eq("user_id", user.id)
    .maybeSingle();

  if (error) {
    throw new UserLibraryError(COLLECTION_UNAVAILABLE);
  }

  return parseCollectionRow(data, 0);
}

async function countCollectionItems(
  supabase: LibraryClient,
  collectionIds: string[],
): Promise<Map<string, number>> {
  const counts = new Map<string, number>();
  if (collectionIds.length === 0) {
    return counts;
  }

  const { data, error } = await supabase
    .from("collection_items")
    .select("collection_id")
    .in("collection_id", collectionIds);

  if (error) {
    return counts;
  }

  for (const row of data ?? []) {
    const id = asNonEmptyString(row.collection_id);
    if (!id) {
      continue;
    }
    counts.set(id, (counts.get(id) ?? 0) + 1);
  }

  return counts;
}

async function loadArtworksByIds(
  supabase: LibraryClient,
  ids: string[],
): Promise<Artwork[]> {
  if (ids.length === 0) {
    return [];
  }

  let data: unknown = null;
  for (const columns of ARTWORK_SELECT_COLUMN_CANDIDATES) {
    const result = await supabase.from("artworks").select(columns).in("id", ids);
    if (!result.error) {
      data = result.data;
      break;
    }
    if (!isMissingArtworkColumnError(result.error)) {
      throw new UserLibraryError(FAVORITE_SAVE_ERROR);
    }
  }

  if (!data) {
    throw new UserLibraryError(FAVORITE_SAVE_ERROR);
  }

  if (!Array.isArray(data)) {
    throw new UserLibraryError(FAVORITE_SAVE_ERROR);
  }

  const byId = new Map<string, Artwork>();
  for (const row of data) {
    const artwork = parseArtworkRow(row);
    if (artwork) {
      byId.set(artwork.id, artwork);
    }
  }

  return ids
    .map((id) => byId.get(id))
    .filter((artwork): artwork is Artwork => Boolean(artwork));
}

function parseCollectionRow(
  row: unknown,
  artworkCount: number,
): UserCollection | null {
  if (!row || typeof row !== "object") {
    return null;
  }

  const record = row as Record<string, unknown>;
  const id = asNonEmptyString(record.id);
  const userId = asNonEmptyString(record.user_id);
  const name = asNonEmptyString(record.name);
  const createdAt =
    typeof record.created_at === "string" ? record.created_at : "";

  if (!id || !userId || !name) {
    return null;
  }

  const description =
    typeof record.description === "string" && record.description.trim()
      ? record.description.trim()
      : null;

  return {
    id,
    user_id: userId,
    name,
    description,
    created_at: createdAt,
    artworkCount,
  };
}

function uniqueIds(ids: string[]): string[] {
  const seen = new Set<string>();
  const unique: string[] = [];
  for (const id of ids) {
    if (seen.has(id)) {
      continue;
    }
    seen.add(id);
    unique.push(id);
  }
  return unique;
}

function isMissingArtworkColumnError(error: unknown): boolean {
  if (!error || typeof error !== "object") {
    return false;
  }
  const record = error as { code?: unknown; message?: unknown };
  const code = typeof record.code === "string" ? record.code.toUpperCase() : "";
  const message = typeof record.message === "string" ? record.message : "";
  return (
    code === "42703" ||
    code === "PGRST204" ||
    /column .* does not exist|could not find the .* column/i.test(message)
  );
}

function asNonEmptyString(value: unknown): string | null {
  if (typeof value !== "string") {
    return null;
  }
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : null;
}

function isUniqueViolation(error: { code?: string; message?: string }): boolean {
  const code = error.code ?? "";
  const message = error.message ?? "";
  return code === "23505" || /duplicate key|already exists/i.test(message);
}
