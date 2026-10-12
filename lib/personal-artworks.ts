import {
  IMAGE_LABEL_INFO_PREFIX,
  PERSONAL_ARTWORK_DEFAULT_TITLE,
  USER_PROVIDED_INFO_PREFIX,
  type ArtworkIdentifyAnalysis,
  type PersonalArtworkMetadataSource,
} from "@/lib/artwork-identify-types";
import { formatUserProvidedLine } from "@/lib/artwork-identify-visual";
import {
  IDENTIFY_ALLOWED_MIME_TYPES,
  inferImageMimeType,
} from "@/lib/artwork-identify-upload";
import { UUID_PATTERN } from "@/lib/artwork";
import { isDemoModeClient } from "@/lib/demo-mode";
import {
  getDemoPersonalArtworksByIds,
  listDemoPersonalArtworks,
  saveDemoPersonalArtwork,
} from "@/lib/demo-library";
import { createClient } from "@/lib/supabase/client";
import type { SupabaseClient, User } from "@supabase/supabase-js";

export const PERSONAL_ARTWORKS_BUCKET = "personal-artworks";
export const PERSONAL_ARTWORK_SAVE_ERROR =
  "저장하지 못했어요. 잠시 후 다시 시도해 주세요.";
export const PERSONAL_ARTWORK_DELETE_ERROR =
  "목록에서 삭제하지 못했어요. 잠시 후 다시 시도해 주세요.";
export const PERSONAL_ARTWORK_DELETE_CONFIRM =
  "이 작품을 목록에서 삭제할까요? 이 작품의 비공개 감상, 관람 기록, 컬렉션 연결도 함께 삭제됩니다. 공용 작품 자료와 다른 사람의 기록은 삭제되지 않습니다.";
export const PERSONAL_ARTWORK_DELETE_STORAGE_WARNING =
  "목록에서는 삭제됐어요. 사진 파일은 아직 남아 있을 수 있어요.";

export type DeletePersonalArtworkResult = {
  id: string;
  storageRemoved: boolean;
};

export class PersonalArtworkError extends Error {
  code: "unauthenticated" | "validation" | "unknown";

  constructor(
    message: string,
    code: PersonalArtworkError["code"] = "unknown",
  ) {
    super(message);
    this.name = "PersonalArtworkError";
    this.code = code;
  }
}

const PERSONAL_ARTWORK_SELECT =
  "id, user_id, image_path, created_at, visual_summary, colors, object_category, material, style_notes, title, user_artist, user_title, metadata_source";
const PERSONAL_ARTWORK_SELECT_USER_META =
  "id, user_id, image_path, created_at, visual_summary, colors, object_category, material, style_notes, title, user_artist, user_title";
const PERSONAL_ARTWORK_SELECT_BASE =
  "id, user_id, image_path, created_at, visual_summary, colors, object_category, material, style_notes, title";

const SIGNED_URL_SECONDS = 60 * 60;

export type PersonalArtwork = {
  id: string;
  user_id: string;
  image_path: string;
  image_url: string | null;
  created_at: string;
  visual_summary: string | null;
  colors: string | null;
  object_category: string | null;
  material: string | null;
  style_notes: string | null;
  title: string | null;
  user_artist: string | null;
  user_title: string | null;
  metadata_source: PersonalArtworkMetadataSource | null;
};

export type SavePersonalArtworkInput = {
  file: File;
  analysis: ArtworkIdentifyAnalysis;
  visualSummary: string | null;
  title?: string | null;
  userArtist?: string | null;
  userTitle?: string | null;
  metadataSource?: PersonalArtworkMetadataSource | null;
};

export function personalArtworkDisplayTitle(item: {
  title?: string | null;
}): string {
  const title = item.title?.trim();
  return title || PERSONAL_ARTWORK_DEFAULT_TITLE;
}

export function personalArtworkUserProvidedLabel(item: {
  user_artist?: string | null;
  user_title?: string | null;
  metadata_source?: PersonalArtworkMetadataSource | null;
}): string | null {
  const line = formatUserProvidedLine(item.user_artist, item.user_title);
  if (!line) {
    return null;
  }
  const prefix =
    item.metadata_source === "image_label"
      ? IMAGE_LABEL_INFO_PREFIX
      : USER_PROVIDED_INFO_PREFIX;
  return `${prefix} ${line}`;
}

export function ownedPersonalArtworkStoragePath(
  userId: string,
  imagePath: unknown,
): string | null {
  if (typeof imagePath !== "string" || !userId) {
    return null;
  }
  const path = imagePath.trim();
  const prefix = `${userId}/`;
  if (
    !path.startsWith(prefix) ||
    path.length <= prefix.length ||
    path.includes("..") ||
    path.startsWith("/") ||
    path.includes("\\")
  ) {
    return null;
  }
  return path;
}

export async function deletePersonalArtwork(
  id: string,
): Promise<DeletePersonalArtworkResult> {
  if (isDemoModeClient()) {
    throw new PersonalArtworkError(PERSONAL_ARTWORK_DELETE_ERROR);
  }
  if (!UUID_PATTERN.test(id)) {
    throw new PersonalArtworkError(PERSONAL_ARTWORK_DELETE_ERROR, "validation");
  }

  const supabase = createClient();
  const user = await requireUser(supabase);
  const { data, error } = await supabase
    .from("personal_artworks")
    .select("id, image_path")
    .eq("id", id)
    .eq("user_id", user.id)
    .maybeSingle();

  if (error || !data || data.id !== id) {
    throw new PersonalArtworkError(PERSONAL_ARTWORK_DELETE_ERROR);
  }

  const imagePath = ownedPersonalArtworkStoragePath(user.id, data.image_path);
  const deleted = await supabase
    .from("personal_artworks")
    .delete()
    .eq("id", id)
    .eq("user_id", user.id)
    .select("id")
    .maybeSingle();

  if (deleted.error || deleted.data?.id !== id) {
    throw new PersonalArtworkError(PERSONAL_ARTWORK_DELETE_ERROR);
  }

  if (!imagePath) {
    return { id, storageRemoved: false };
  }

  return {
    id,
    storageRemoved: await removeOwnedStorageObject(supabase, imagePath),
  };
}

async function removeOwnedStorageObject(
  supabase: SupabaseClient,
  imagePath: string,
): Promise<boolean> {
  for (let attempt = 0; attempt < 2; attempt += 1) {
    const { error } = await supabase.storage
      .from(PERSONAL_ARTWORKS_BUCKET)
      .remove([imagePath]);
    if (!error) {
      return true;
    }
  }
  console.error("[personal-artworks] storage remove failed");
  return false;
}

export async function listPersonalArtworks(): Promise<PersonalArtwork[]> {
  if (isDemoModeClient()) {
    return listDemoPersonalArtworks();
  }

  const supabase = createClient();
  const user = await requireUser(supabase);
  const { data, error } = await selectPersonalArtworkRows((columns) =>
      supabase
        .from("personal_artworks")
        .select(columns)
        .eq("user_id", user.id)
        .order("created_at", { ascending: false }),
  );

  if (error) {
    throw new PersonalArtworkError(PERSONAL_ARTWORK_SAVE_ERROR);
  }

  const rows = asRowList(data)
    .map(parsePersonalArtworkRow)
    .filter((row): row is PersonalArtwork => row !== null);

  return withPersonalArtworkSignedUrls(supabase, rows);
}

export async function getPersonalArtworksByIds(
  ids: string[],
): Promise<PersonalArtwork[]> {
  if (isDemoModeClient()) {
    return getDemoPersonalArtworksByIds(ids);
  }

  const unique = uniqueIds(ids);
  if (unique.length === 0) {
    return [];
  }

  const supabase = createClient();
  const user = await requireUser(supabase);
  const { data, error } = await selectPersonalArtworkRows((columns) =>
      supabase
        .from("personal_artworks")
        .select(columns)
        .eq("user_id", user.id)
        .in("id", unique),
  );

  if (error) {
    throw new PersonalArtworkError(PERSONAL_ARTWORK_SAVE_ERROR);
  }

  const byId = new Map<string, PersonalArtwork>();
  for (const row of asRowList(data)) {
    const parsed = parsePersonalArtworkRow(row);
    if (parsed) {
      byId.set(parsed.id, parsed);
    }
  }

  const ordered = unique
    .map((id) => byId.get(id))
    .filter((row): row is PersonalArtwork => row !== undefined);

  return withPersonalArtworkSignedUrls(supabase, ordered);
}

export async function savePersonalArtwork(
  input: SavePersonalArtworkInput,
): Promise<PersonalArtwork> {
  if (isDemoModeClient()) {
    return saveDemoPersonalArtwork(input);
  }

  const supabase = createClient();
  const user = await requireUser(supabase);
  const mimeType = inferImageMimeType(input.file);
  if (!IDENTIFY_ALLOWED_MIME_TYPES.has(mimeType)) {
    throw new PersonalArtworkError(PERSONAL_ARTWORK_SAVE_ERROR, "validation");
  }

  const imagePath = `${user.id}/${crypto.randomUUID()}.${extensionForMime(mimeType)}`;
  const { error: uploadError } = await supabase.storage
    .from(PERSONAL_ARTWORKS_BUCKET)
    .upload(imagePath, input.file, {
      contentType: mimeType,
      upsert: false,
    });

  if (uploadError) {
    throw new PersonalArtworkError(PERSONAL_ARTWORK_SAVE_ERROR);
  }

  const visual = input.analysis.objectVisual;
  const payload = {
    user_id: user.id,
    image_path: imagePath,
    visual_summary: trimToNull(input.visualSummary),
    colors: trimToNull(
      input.analysis.visualReading.colors ?? visual?.dominantColor,
    ),
    object_category: trimToNull(visual?.objectCategory),
    material: trimToNull(visual?.material),
    style_notes: trimToNull(input.analysis.visualReading.artisticTraits),
    title: trimToNull(input.title),
  };
  const payloadWithUserMeta = {
    ...payload,
    user_artist: trimToNull(input.userArtist),
    user_title: trimToNull(input.userTitle),
  };
  const payloadWithSource = {
    ...payloadWithUserMeta,
    metadata_source: normalizeMetadataSource(input.metadataSource),
  };

  let { data, error } = await supabase
    .from("personal_artworks")
    .insert(payloadWithSource)
    .select(PERSONAL_ARTWORK_SELECT)
    .single();

  if (error && isMissingMetadataSourceColumn(error)) {
    ({ data, error } = await supabase
      .from("personal_artworks")
      .insert(payloadWithUserMeta)
      .select(PERSONAL_ARTWORK_SELECT_USER_META)
      .single());
  }

  if (error && isMissingUserMetaColumn(error)) {
    ({ data, error } = await supabase
      .from("personal_artworks")
      .insert(payload)
      .select(PERSONAL_ARTWORK_SELECT_BASE)
      .single());
  }

  if (error) {
    await supabase.storage.from(PERSONAL_ARTWORKS_BUCKET).remove([imagePath]);
    throw new PersonalArtworkError(PERSONAL_ARTWORK_SAVE_ERROR);
  }

  const saved = parsePersonalArtworkRow(data);
  if (!saved) {
    throw new PersonalArtworkError(PERSONAL_ARTWORK_SAVE_ERROR);
  }

  return saved;
}

async function withPersonalArtworkSignedUrls(
  supabase: SupabaseClient,
  rows: PersonalArtwork[],
): Promise<PersonalArtwork[]> {
  if (rows.length === 0) {
    return [];
  }

  const { data: signed, error: signedError } = await supabase.storage
    .from(PERSONAL_ARTWORKS_BUCKET)
    .createSignedUrls(
      rows.map((row) => row.image_path),
      SIGNED_URL_SECONDS,
    );

  if (signedError) {
    return rows;
  }

  const urlByPath = new Map<string, string>();
  for (const item of signed ?? []) {
    if (item.path && item.signedUrl) {
      urlByPath.set(item.path, item.signedUrl);
    }
  }

  return rows.map((row) => ({
    ...row,
    image_url: urlByPath.get(row.image_path) ?? null,
  }));
}

async function requireUser(supabase: SupabaseClient): Promise<User> {
  const { data, error } = await supabase.auth.getUser();
  if (error || !data.user) {
    throw new PersonalArtworkError("로그인이 필요해요.", "unauthenticated");
  }
  return data.user;
}

function parsePersonalArtworkRow(row: unknown): PersonalArtwork | null {
  if (!row || typeof row !== "object") {
    return null;
  }
  const record = row as Record<string, unknown>;
  const id = asNonEmptyString(record.id);
  const userId = asNonEmptyString(record.user_id);
  const imagePath = asNonEmptyString(record.image_path);
  const createdAt =
    typeof record.created_at === "string" ? record.created_at : "";
  if (!id || !userId || !imagePath) {
    return null;
  }

  return {
    id,
    user_id: userId,
    image_path: imagePath,
    image_url: null,
    created_at: createdAt,
    visual_summary: asNonEmptyString(record.visual_summary),
    colors: asNonEmptyString(record.colors),
    object_category: asNonEmptyString(record.object_category),
    material: asNonEmptyString(record.material),
    style_notes: asNonEmptyString(record.style_notes),
    title: asNonEmptyString(record.title),
    user_artist: asNonEmptyString(record.user_artist),
    user_title: asNonEmptyString(record.user_title),
    metadata_source: parseMetadataSource(record.metadata_source),
  };
}

function asRowList(data: unknown): unknown[] {
  return Array.isArray(data) ? data : [];
}

function isMissingUserMetaColumn(error: {
  message?: string;
  code?: string;
} | null): boolean {
  if (!error) {
    return false;
  }
  const message = error.message ?? "";
  return (
    error.code === "42703" ||
    error.code === "PGRST204" ||
    /user_artist|user_title/i.test(message)
  );
}

function isMissingMetadataSourceColumn(error: {
  message?: string;
  code?: string;
} | null): boolean {
  if (!error) {
    return false;
  }
  const message = error.message ?? "";
  return (
    (error.code === "42703" || error.code === "PGRST204") &&
    /metadata_source/i.test(message)
  );
}

async function selectPersonalArtworkRows(
  build: (columns: string) => PromiseLike<{
    data: unknown;
    error: { message?: string; code?: string } | null;
  }>,
): Promise<{
  data: unknown;
  error: { message?: string; code?: string } | null;
}> {
  const withSource = await build(PERSONAL_ARTWORK_SELECT);
  if (!withSource.error) {
    return withSource;
  }
  if (
    isMissingMetadataSourceColumn(withSource.error) ||
    isMissingUserMetaColumn(withSource.error)
  ) {
    const withMeta = await build(PERSONAL_ARTWORK_SELECT_USER_META);
    if (!withMeta.error || !isMissingUserMetaColumn(withMeta.error)) {
      return withMeta;
    }
    return build(PERSONAL_ARTWORK_SELECT_BASE);
  }
  return withSource;
}

function normalizeMetadataSource(
  value: PersonalArtworkMetadataSource | null | undefined,
): PersonalArtworkMetadataSource | null {
  return value === "image_label" || value === "user_entered" ? value : null;
}

function parseMetadataSource(
  value: unknown,
): PersonalArtworkMetadataSource | null {
  if (value === "image_label" || value === "user_entered") {
    return value;
  }
  return null;
}

function extensionForMime(mimeType: string): string {
  if (mimeType === "image/png") {
    return "png";
  }
  if (mimeType === "image/webp") {
    return "webp";
  }
  if (mimeType === "image/gif") {
    return "gif";
  }
  return "jpg";
}

function trimToNull(value: string | null | undefined): string | null {
  const trimmed = value?.trim();
  return trimmed ? trimmed : null;
}

function asNonEmptyString(value: unknown): string | null {
  if (typeof value !== "string") {
    return null;
  }
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : null;
}

function uniqueIds(ids: string[]): string[] {
  const seen = new Set<string>();
  const unique: string[] = [];
  for (const id of ids) {
    const trimmed = id.trim();
    if (!trimmed || seen.has(trimmed)) {
      continue;
    }
    seen.add(trimmed);
    unique.push(trimmed);
  }
  return unique;
}
