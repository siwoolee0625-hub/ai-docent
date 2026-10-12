import {
  ARTWORK_SELECT_COLUMN_CANDIDATES,
  parseArtworkRow,
  type Artwork,
} from "@/lib/artwork";
import {
  notifyDemoModeChanged,
  setDemoModeCookie,
} from "@/lib/demo-mode";
import {
  IDENTIFY_ALLOWED_MIME_TYPES,
  inferImageMimeType,
} from "@/lib/artwork-identify-upload";
import {
  COLLECTION_DUPLICATE_ITEM,
  COLLECTION_ITEM_ADD_ERROR,
  COLLECTION_UNAVAILABLE,
  PERSONAL_ARTWORK_SAVE_ERROR,
  UserLibraryError,
} from "@/lib/library-errors";
import {
  PersonalArtworkError,
  type PersonalArtwork,
  type SavePersonalArtworkInput,
} from "@/lib/personal-artworks";
import { createClient } from "@/lib/supabase/client";
import type {
  CollectionDetail,
  CollectionItem,
  UserCollection,
} from "@/lib/user-library";

export const DEMO_FAVORITES_KEY = "ai-docent-demo-favorites";
export const DEMO_COLLECTION_KEY = "ai-docent-demo-collection";
export const DEMO_PERSONAL_ARTWORKS_KEY = "ai-docent-demo-personal-artworks";

export const DEMO_COLLECTION_NAME = "나의 데모 컬렉션";
export const DEMO_COLLECTION_ID = "d0c00000-0000-4000-8000-000000000001";

const DEMO_OWNER = "demo-local";

type DemoCollectionRecord = {
  id: string;
  name: string;
  description: string | null;
  created_at: string;
};

type DemoCollectionItemRecord = {
  artworkId: string | null;
  personalArtworkId: string | null;
  created_at: string;
};

type DemoCollectionStore = {
  collections: DemoCollectionRecord[];
  items: Record<string, DemoCollectionItemRecord[]>;
};

type DemoPersonalRecord = Omit<PersonalArtwork, "image_url" | "user_id"> & {
  user_id: typeof DEMO_OWNER;
};

const memoryFavorites: string[] = [];
let memoryCollectionStore: DemoCollectionStore | null = null;
const memoryPersonal: DemoPersonalRecord[] = [];
const personalPreviewUrls = new Map<string, string>();

export function enterDemoMode() {
  setDemoModeCookie(true);
  ensureDefaultDemoCollection();
  notifyDemoModeChanged();
}

export function exitDemoMode() {
  revokePersonalPreviewUrls();
  clearDemoStorage();
  setDemoModeCookie(false);
  notifyDemoModeChanged();
}

export function getDemoFavoriteIds(): string[] {
  return uniqueIds(readStringArray(DEMO_FAVORITES_KEY, memoryFavorites));
}

export async function getDemoFavorites(): Promise<Artwork[]> {
  return loadPublicArtworksByIds(getDemoFavoriteIds());
}

export function toggleDemoFavorite(artworkId: string): boolean {
  const id = artworkId.trim();
  if (!id) {
    throw new UserLibraryError("작품을 확인할 수 없어요.", "validation");
  }

  const current = getDemoFavoriteIds();
  const exists = current.includes(id);
  const next = exists ? current.filter((item) => item !== id) : [id, ...current];
  writeStringArray(DEMO_FAVORITES_KEY, next, memoryFavorites);
  return !exists;
}

export function getDemoCollections(): UserCollection[] {
  const store = readCollectionStore();
  return store.collections.map((collection) =>
    toUserCollection(collection, store.items[collection.id]?.length ?? 0),
  );
}

export function createDemoCollection(
  name: string,
  description?: string,
): UserCollection {
  const trimmedName = name.trim();
  if (!trimmedName) {
    throw new UserLibraryError("컬렉션 이름을 입력해 주세요.", "validation");
  }

  const store = readCollectionStore();
  const record: DemoCollectionRecord = {
    id: newDemoId(),
    name: trimmedName,
    description: trimToNull(description),
    created_at: new Date().toISOString(),
  };
  store.collections = [record, ...store.collections];
  store.items[record.id] = [];
  writeCollectionStore(store);
  return toUserCollection(record, 0);
}

export function updateDemoCollection(
  collectionId: string,
  input: { name: string; description?: string | null },
): UserCollection {
  const trimmedName = input.name.trim();
  if (!trimmedName) {
    throw new UserLibraryError("컬렉션 이름을 입력해 주세요.", "validation");
  }

  const store = readCollectionStore();
  const collection = store.collections.find((item) => item.id === collectionId);
  if (!collection) {
    throw new UserLibraryError(COLLECTION_UNAVAILABLE, "not_found");
  }

  collection.name = trimmedName;
  collection.description =
    input.description == null ? null : trimToNull(input.description);
  writeCollectionStore(store);
  return toUserCollection(
    collection,
    store.items[collection.id]?.length ?? 0,
  );
}

export function deleteDemoCollection(collectionId: string) {
  const store = readCollectionStore();
  const exists = store.collections.some((item) => item.id === collectionId);
  if (!exists) {
    throw new UserLibraryError(COLLECTION_UNAVAILABLE, "not_found");
  }

  store.collections = store.collections.filter((item) => item.id !== collectionId);
  delete store.items[collectionId];
  writeCollectionStore(store);
  ensureDefaultDemoCollection();
}

export function addDemoArtworkToCollection(
  collectionId: string,
  artworkId: string,
) {
  addDemoCollectionItem(collectionId, {
    artworkId,
    personalArtworkId: null,
  });
}

export function addDemoPersonalArtworkToCollection(
  collectionId: string,
  personalArtworkId: string,
) {
  addDemoCollectionItem(collectionId, {
    artworkId: null,
    personalArtworkId,
  });
}

export function removeDemoArtworkFromCollection(
  collectionId: string,
  artworkId: string,
) {
  removeDemoCollectionItem(collectionId, (item) => item.artworkId === artworkId);
}

export function removeDemoPersonalArtworkFromCollection(
  collectionId: string,
  personalArtworkId: string,
) {
  removeDemoCollectionItem(
    collectionId,
    (item) => item.personalArtworkId === personalArtworkId,
  );
}

export async function getDemoCollectionDetail(
  collectionId: string,
): Promise<CollectionDetail | null> {
  const store = readCollectionStore();
  const collection = store.collections.find((item) => item.id === collectionId);
  if (!collection) {
    return null;
  }

  const rows = store.items[collectionId] ?? [];
  const catalogIds = uniqueIds(
    rows
      .map((row) => row.artworkId)
      .filter((id): id is string => Boolean(id)),
  );
  const personalIds = uniqueIds(
    rows
      .map((row) => row.personalArtworkId)
      .filter((id): id is string => Boolean(id)),
  );

  const [artworks, personalArtworks] = await Promise.all([
    loadPublicArtworksByIds(catalogIds),
    Promise.resolve(getDemoPersonalArtworksByIds(personalIds)),
  ]);

  const artworkById = new Map(artworks.map((artwork) => [artwork.id, artwork]));
  const personalById = new Map(
    personalArtworks.map((item) => [item.id, item]),
  );

  const items: CollectionItem[] = [];
  for (const row of rows) {
    if (row.artworkId) {
      const artwork = artworkById.get(row.artworkId);
      if (artwork) {
        items.push({ kind: "catalog", artwork });
      }
      continue;
    }
    if (row.personalArtworkId) {
      const personalArtwork = personalById.get(row.personalArtworkId);
      if (personalArtwork) {
        items.push({ kind: "personal", personalArtwork });
      }
    }
  }

  return {
    collection: toUserCollection(collection, items.length),
    items,
  };
}

export function listDemoPersonalArtworks(): PersonalArtwork[] {
  return readPersonalRecords().map(withPreviewUrl);
}

export function getDemoPersonalArtworksByIds(ids: string[]): PersonalArtwork[] {
  const unique = uniqueIds(ids);
  const byId = new Map(readPersonalRecords().map((item) => [item.id, item]));
  return unique
    .map((id) => byId.get(id))
    .filter((item): item is DemoPersonalRecord => Boolean(item))
    .map(withPreviewUrl);
}

export function saveDemoPersonalArtwork(
  input: SavePersonalArtworkInput,
): PersonalArtwork {
  const mimeType = inferImageMimeType(input.file);
  if (!IDENTIFY_ALLOWED_MIME_TYPES.has(mimeType)) {
    throw new PersonalArtworkError(PERSONAL_ARTWORK_SAVE_ERROR, "validation");
  }

  const id = newDemoId();
  const visual = input.analysis.objectVisual;
  const record: DemoPersonalRecord = {
    id,
    user_id: DEMO_OWNER,
    image_path: `demo/${id}`,
    created_at: new Date().toISOString(),
    visual_summary: trimToNull(input.visualSummary),
    colors: trimToNull(
      input.analysis.visualReading.colors ?? visual?.dominantColor,
    ),
    object_category: trimToNull(visual?.objectCategory),
    material: trimToNull(visual?.material),
    style_notes: trimToNull(input.analysis.visualReading.artisticTraits),
    title: trimToNull(input.title),
    user_artist: trimToNull(input.userArtist),
    user_title: trimToNull(input.userTitle),
    metadata_source:
      input.metadataSource === "image_label" ||
      input.metadataSource === "user_entered"
        ? input.metadataSource
        : null,
  };

  rememberPersonalPreview(id, input.file);
  const next = [record, ...readPersonalRecords()];
  writePersonalRecords(next);
  return withPreviewUrl(record);
}

function ensureDefaultDemoCollection() {
  readCollectionStore();
}

function addDemoCollectionItem(
  collectionId: string,
  input: { artworkId: string | null; personalArtworkId: string | null },
) {
  const store = readCollectionStore();
  const collection = store.collections.find((item) => item.id === collectionId);
  if (!collection) {
    throw new UserLibraryError(COLLECTION_UNAVAILABLE, "not_found");
  }

  const rows = store.items[collectionId] ?? [];
  const duplicate = rows.some((item) =>
    input.artworkId
      ? item.artworkId === input.artworkId
      : item.personalArtworkId === input.personalArtworkId,
  );
  if (duplicate) {
    throw new UserLibraryError(COLLECTION_DUPLICATE_ITEM, "duplicate");
  }

  if (!input.artworkId && !input.personalArtworkId) {
    throw new UserLibraryError(COLLECTION_ITEM_ADD_ERROR);
  }

  rows.unshift({
    artworkId: input.artworkId,
    personalArtworkId: input.personalArtworkId,
    created_at: new Date().toISOString(),
  });
  store.items[collectionId] = rows;
  writeCollectionStore(store);
}

function removeDemoCollectionItem(
  collectionId: string,
  match: (item: DemoCollectionItemRecord) => boolean,
) {
  const store = readCollectionStore();
  if (!store.collections.some((item) => item.id === collectionId)) {
    throw new UserLibraryError(COLLECTION_UNAVAILABLE, "not_found");
  }
  store.items[collectionId] = (store.items[collectionId] ?? []).filter(
    (item) => !match(item),
  );
  writeCollectionStore(store);
}

function toUserCollection(
  record: DemoCollectionRecord,
  artworkCount: number,
): UserCollection {
  return {
    id: record.id,
    user_id: DEMO_OWNER,
    name: record.name,
    description: record.description,
    created_at: record.created_at,
    artworkCount,
  };
}

async function loadPublicArtworksByIds(ids: string[]): Promise<Artwork[]> {
  const unique = uniqueIds(ids);
  if (unique.length === 0) {
    return [];
  }

  try {
    const supabase = createClient();
    let data: unknown = null;
    for (const columns of ARTWORK_SELECT_COLUMN_CANDIDATES) {
      const result = await supabase.from("artworks").select(columns).in("id", unique);
      if (!result.error) {
        data = result.data;
        break;
      }
    }

    if (!Array.isArray(data)) {
      return [];
    }

    const byId = new Map<string, Artwork>();
    for (const row of data) {
      const artwork = parseArtworkRow(row);
      if (artwork) {
        byId.set(artwork.id, artwork);
      }
    }

    return unique
      .map((id) => byId.get(id))
      .filter((artwork): artwork is Artwork => Boolean(artwork));
  } catch {
    return [];
  }
}

function readCollectionStore(): DemoCollectionStore {
  const parsed = readJson<DemoCollectionStore | null>(DEMO_COLLECTION_KEY, null);
  const collections = Array.isArray(parsed?.collections)
    ? parsed.collections.filter(isCollectionRecord)
    : memoryCollectionStore?.collections ?? [];
  const items: Record<string, DemoCollectionItemRecord[]> = {
    ...(memoryCollectionStore?.items ?? {}),
  };
  if (parsed?.items && typeof parsed.items === "object") {
    for (const [id, rows] of Object.entries(parsed.items)) {
      items[id] = Array.isArray(rows) ? rows.filter(isCollectionItemRecord) : [];
    }
  }

  const store: DemoCollectionStore =
    collections.length > 0
      ? { collections, items }
      : memoryCollectionStore ?? emptyCollectionStore();

  if (!store.collections.some((item) => item.id === DEMO_COLLECTION_ID)) {
    store.collections = [
      {
        id: DEMO_COLLECTION_ID,
        name: DEMO_COLLECTION_NAME,
        description: null,
        created_at: new Date().toISOString(),
      },
      ...store.collections,
    ];
    store.items[DEMO_COLLECTION_ID] = store.items[DEMO_COLLECTION_ID] ?? [];
    memoryCollectionStore = store;
    writeCollectionStore(store);
    return store;
  }

  memoryCollectionStore = store;
  return store;
}

function writeCollectionStore(store: DemoCollectionStore) {
  memoryCollectionStore = store;
  writeJson(DEMO_COLLECTION_KEY, store);
}

function emptyCollectionStore(): DemoCollectionStore {
  return {
    collections: [
      {
        id: DEMO_COLLECTION_ID,
        name: DEMO_COLLECTION_NAME,
        description: null,
        created_at: new Date().toISOString(),
      },
    ],
    items: { [DEMO_COLLECTION_ID]: [] },
  };
}

function readPersonalRecords(): DemoPersonalRecord[] {
  const parsed = readJson<DemoPersonalRecord[]>(
    DEMO_PERSONAL_ARTWORKS_KEY,
    memoryPersonal,
  );
  const records = Array.isArray(parsed)
    ? parsed.filter(isPersonalRecord)
    : [...memoryPersonal];
  memoryPersonal.splice(0, memoryPersonal.length, ...records);
  return records;
}

function writePersonalRecords(records: DemoPersonalRecord[]) {
  memoryPersonal.splice(0, memoryPersonal.length, ...records);
  writeJson(DEMO_PERSONAL_ARTWORKS_KEY, records);
}

function withPreviewUrl(record: DemoPersonalRecord): PersonalArtwork {
  return {
    ...record,
    image_url: personalPreviewUrls.get(record.id) ?? null,
  };
}

function rememberPersonalPreview(id: string, file: File) {
  const previous = personalPreviewUrls.get(id);
  if (previous) {
    URL.revokeObjectURL(previous);
  }
  personalPreviewUrls.set(id, URL.createObjectURL(file));
}

function revokePersonalPreviewUrls() {
  for (const url of personalPreviewUrls.values()) {
    URL.revokeObjectURL(url);
  }
  personalPreviewUrls.clear();
}

function clearDemoStorage() {
  memoryFavorites.splice(0, memoryFavorites.length);
  memoryCollectionStore = null;
  memoryPersonal.splice(0, memoryPersonal.length);
  removeStorageKey(DEMO_FAVORITES_KEY);
  removeStorageKey(DEMO_COLLECTION_KEY);
  removeStorageKey(DEMO_PERSONAL_ARTWORKS_KEY);
}

function readStringArray(key: string, fallback: string[]): string[] {
  if (typeof window === "undefined") {
    return [...fallback];
  }
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) {
      return [...fallback];
    }
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      return [...fallback];
    }
    const values = parsed.filter(
      (value): value is string => typeof value === "string" && value.trim().length > 0,
    );
    fallback.splice(0, fallback.length, ...values);
    return values;
  } catch {
    return [...fallback];
  }
}

function writeStringArray(key: string, value: string[], fallback: string[]) {
  fallback.splice(0, fallback.length, ...value);
  writeJson(key, value);
}

function readJson<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") {
    return fallback;
  }
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) {
      return fallback;
    }
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeJson(key: string, value: unknown) {
  if (typeof window === "undefined") {
    return;
  }
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Private mode / quota: keep the in-memory copy for this session.
  }
}

function removeStorageKey(key: string) {
  if (typeof window === "undefined") {
    return;
  }
  try {
    window.localStorage.removeItem(key);
  } catch {
    // Ignore storage access errors.
  }
}

function isCollectionRecord(value: unknown): value is DemoCollectionRecord {
  if (!value || typeof value !== "object") {
    return false;
  }
  const record = value as DemoCollectionRecord;
  return (
    typeof record.id === "string" &&
    typeof record.name === "string" &&
    (record.description === null || typeof record.description === "string") &&
    typeof record.created_at === "string"
  );
}

function isCollectionItemRecord(value: unknown): value is DemoCollectionItemRecord {
  if (!value || typeof value !== "object") {
    return false;
  }
  const record = value as DemoCollectionItemRecord;
  return (
    (record.artworkId === null || typeof record.artworkId === "string") &&
    (record.personalArtworkId === null ||
      typeof record.personalArtworkId === "string") &&
    typeof record.created_at === "string"
  );
}

function isPersonalRecord(value: unknown): value is DemoPersonalRecord {
  if (!value || typeof value !== "object") {
    return false;
  }
  const record = value as DemoPersonalRecord;
  return typeof record.id === "string" && typeof record.image_path === "string";
}

function uniqueIds(ids: Array<string | null | undefined>): string[] {
  const seen = new Set<string>();
  const unique: string[] = [];
  for (const id of ids) {
    const trimmed = id?.trim();
    if (!trimmed || seen.has(trimmed)) {
      continue;
    }
    seen.add(trimmed);
    unique.push(trimmed);
  }
  return unique;
}

function trimToNull(value: string | null | undefined): string | null {
  const trimmed = value?.trim();
  return trimmed ? trimmed : null;
}

function newDemoId(): string {
  return crypto.randomUUID();
}
