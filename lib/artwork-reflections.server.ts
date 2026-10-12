import {
  ARTWORK_CARD_SELECT_COLUMN_CANDIDATES,
  artworkDisplayArtist,
  artworkDisplayTitle,
  parseArtworkRow,
  UUID_PATTERN,
  type Artwork,
} from "@/lib/artwork";
import {
  ArtworkReflectionError,
  parseArtworkReflection,
  parseReflectionTarget,
  REFLECTION_DELETE_ERROR,
  REFLECTION_SAVE_ERROR,
  REFLECTION_TARGET_INVALID,
  sanitizeKeywords,
  sanitizeReflectionText,
  sanitizeViewedOn,
  USER_REFLECTIONS_LIMIT,
  type ArtworkReflection,
  type ReflectionJournalItem,
  type UpsertArtworkReflectionInput,
} from "@/lib/artwork-reflections";
import { PERSONAL_ARTWORK_DEFAULT_TITLE } from "@/lib/artwork-identify-types";
import { isDemoModeServer } from "@/lib/demo-mode.server";
import { createClient } from "@/lib/supabase/server";
import type { SupabaseClient, User } from "@supabase/supabase-js";
import { io } from "next/cache";

const REFLECTION_SELECT =
  "id, user_id, artwork_id, personal_artwork_id, reflection_text, keywords, viewed_on, created_at, updated_at";
const PERSONAL_CARD_SELECT =
  "id, title, user_title, user_artist, image_path";
const PERSONAL_ARTWORKS_BUCKET = "personal-artworks";
const SIGNED_URL_SECONDS = 60 * 60;

export async function getArtworkReflection(input: {
  artworkId?: string | null;
  personalArtworkId?: string | null;
}): Promise<ArtworkReflection | null> {
  await io();
  if (await isDemoModeServer()) {
    return null;
  }

  try {
    const supabase = await createClient();
    const user = await getSessionUser(supabase);
    if (!user) {
      return null;
    }

    const target = parseReflectionTarget(input);
    const { data, error } = await reflectionQuery(
      supabase,
      user.id,
      target,
    ).maybeSingle();
    if (error) {
      logReflectionLoadFailure("getArtworkReflection", error);
      return null;
    }
    return parseArtworkReflection(data);
  } catch (error) {
    logReflectionLoadFailure("getArtworkReflection", error);
    return null;
  }
}

export async function upsertArtworkReflection(
  input: UpsertArtworkReflectionInput,
): Promise<ArtworkReflection> {
  await io();
  if (await isDemoModeServer()) {
    throw new ArtworkReflectionError(REFLECTION_SAVE_ERROR);
  }

  const supabase = await createClient();
  const user = await requireUser(supabase);
  const target = parseReflectionTarget(input);
  await assertTargetExists(supabase, user.id, target);

  const payload = {
    user_id: user.id,
    artwork_id: target.artworkId,
    personal_artwork_id: target.personalArtworkId,
    reflection_text: sanitizeReflectionText(input.reflectionText),
    keywords: sanitizeKeywords(input.keywords),
    viewed_on: sanitizeViewedOn(input.viewedOn),
    updated_at: new Date().toISOString(),
  };

  const existing = await findOwnedReflection(supabase, user.id, target);
  if (existing) {
    const { data, error } = await supabase
      .from("artwork_reflections")
      .update({
        reflection_text: payload.reflection_text,
        keywords: payload.keywords,
        viewed_on: payload.viewed_on,
        updated_at: payload.updated_at,
      })
      .eq("id", existing.id)
      .eq("user_id", user.id)
      .select(REFLECTION_SELECT)
      .single();

    if (error) {
      throw new ArtworkReflectionError(REFLECTION_SAVE_ERROR);
    }
    const updated = parseArtworkReflection(data);
    if (!updated) {
      throw new ArtworkReflectionError(REFLECTION_SAVE_ERROR);
    }
    return updated;
  }

  const { data, error } = await supabase
    .from("artwork_reflections")
    .insert(payload)
    .select(REFLECTION_SELECT)
    .single();

  if (error) {
    if (isUniqueViolation(error)) {
      const raced = await findOwnedReflection(supabase, user.id, target);
      if (raced) {
        const retry = await supabase
          .from("artwork_reflections")
          .update({
            reflection_text: payload.reflection_text,
            keywords: payload.keywords,
            viewed_on: payload.viewed_on,
            updated_at: payload.updated_at,
          })
          .eq("id", raced.id)
          .eq("user_id", user.id)
          .select(REFLECTION_SELECT)
          .single();
        const updated = parseArtworkReflection(retry.data);
        if (!retry.error && updated) {
          return updated;
        }
      }
    }
    throw new ArtworkReflectionError(REFLECTION_SAVE_ERROR);
  }

  const created = parseArtworkReflection(data);
  if (!created) {
    throw new ArtworkReflectionError(REFLECTION_SAVE_ERROR);
  }
  return created;
}

export async function deleteArtworkReflection(id: string): Promise<void> {
  await io();
  if (await isDemoModeServer()) {
    throw new ArtworkReflectionError(REFLECTION_DELETE_ERROR);
  }

  const supabase = await createClient();
  const user = await requireUser(supabase);
  const reflectionId = id.trim();
  if (!UUID_PATTERN.test(reflectionId)) {
    throw new ArtworkReflectionError(REFLECTION_DELETE_ERROR, "validation");
  }

  const { data, error } = await supabase
    .from("artwork_reflections")
    .delete()
    .eq("id", reflectionId)
    .eq("user_id", user.id)
    .select("id")
    .maybeSingle();

  if (error) {
    throw new ArtworkReflectionError(REFLECTION_DELETE_ERROR);
  }
  if (!data) {
    throw new ArtworkReflectionError(REFLECTION_DELETE_ERROR, "not_found");
  }
}

export async function listUserReflections(): Promise<ReflectionJournalItem[]> {
  await io();
  if (await isDemoModeServer()) {
    return [];
  }

  try {
    const supabase = await createClient();
    const user = await getSessionUser(supabase);
    if (!user) {
      return [];
    }

    const { data, error } = await supabase
      .from("artwork_reflections")
      .select(REFLECTION_SELECT)
      .eq("user_id", user.id)
      .order("updated_at", { ascending: false })
      .limit(USER_REFLECTIONS_LIMIT);

    if (error) {
      logReflectionLoadFailure("listUserReflections", error);
      return [];
    }

    const reflections = (data ?? [])
      .map(parseArtworkReflection)
      .filter((row): row is ArtworkReflection => row !== null);

    if (reflections.length === 0) {
      return [];
    }

    const artworkIds = uniqueIds(
      reflections
        .map((row) => row.artwork_id)
        .filter((id): id is string => Boolean(id)),
    );
    const personalIds = uniqueIds(
      reflections
        .map((row) => row.personal_artwork_id)
        .filter((id): id is string => Boolean(id)),
    );

    const [artworks, personalCards] = await Promise.all([
      loadArtworksByIds(supabase, artworkIds),
      loadPersonalCards(supabase, personalIds),
    ]);

    const artworkById = new Map(artworks.map((artwork) => [artwork.id, artwork]));
    const personalById = new Map(personalCards.map((item) => [item.id, item]));

    const items: ReflectionJournalItem[] = [];
    for (const reflection of reflections) {
      if (reflection.artwork_id) {
        const artwork = artworkById.get(reflection.artwork_id);
        if (!artwork) {
          continue;
        }
        items.push({
          reflection,
          kind: "catalog",
          href: `/artwork/${artwork.id}`,
          title: artworkDisplayTitle(artwork),
          artist: artworkDisplayArtist(artwork),
          artwork,
          imageUrl: artwork.image_url,
        });
        continue;
      }

      if (reflection.personal_artwork_id) {
        const personal = personalById.get(reflection.personal_artwork_id);
        if (!personal) {
          continue;
        }
        items.push({
          reflection,
          kind: "personal",
          href: "/collections",
          title: personal.title,
          artist: personal.artist,
          artwork: null,
          imageUrl: personal.imageUrl,
        });
      }
    }

    return items;
  } catch (error) {
    logReflectionLoadFailure("listUserReflections", error);
    return [];
  }
}

type ReflectionTargetResolved =
  | { artworkId: string; personalArtworkId: null }
  | { artworkId: null; personalArtworkId: string };

function reflectionQuery(
  supabase: SupabaseClient,
  userId: string,
  target: ReflectionTargetResolved,
) {
  const query = supabase
    .from("artwork_reflections")
    .select(REFLECTION_SELECT)
    .eq("user_id", userId);
  if (target.artworkId) {
    return query.eq("artwork_id", target.artworkId).is("personal_artwork_id", null);
  }
  return query
    .eq("personal_artwork_id", target.personalArtworkId)
    .is("artwork_id", null);
}

async function findOwnedReflection(
  supabase: SupabaseClient,
  userId: string,
  target: ReflectionTargetResolved,
): Promise<ArtworkReflection | null> {
  const { data, error } = await reflectionQuery(supabase, userId, target).maybeSingle();
  if (error) {
    throw new ArtworkReflectionError(REFLECTION_SAVE_ERROR);
  }
  return parseArtworkReflection(data);
}

async function assertTargetExists(
  supabase: SupabaseClient,
  userId: string,
  target: ReflectionTargetResolved,
): Promise<void> {
  if (target.artworkId) {
    const { data, error } = await supabase
      .from("artworks")
      .select("id")
      .eq("id", target.artworkId)
      .maybeSingle();
    if (error || !data) {
      throw new ArtworkReflectionError(REFLECTION_TARGET_INVALID, "not_found");
    }
    return;
  }

  const { data, error } = await supabase
    .from("personal_artworks")
    .select("id")
    .eq("id", target.personalArtworkId)
    .eq("user_id", userId)
    .maybeSingle();
  if (error || !data) {
    throw new ArtworkReflectionError(REFLECTION_TARGET_INVALID, "not_found");
  }
}

async function getSessionUser(supabase: SupabaseClient): Promise<User | null> {
  const { data, error } = await supabase.auth.getUser();
  if (error || !data.user) {
    return null;
  }
  return data.user;
}

async function requireUser(supabase: SupabaseClient): Promise<User> {
  const user = await getSessionUser(supabase);
  if (!user) {
    throw new ArtworkReflectionError("로그인이 필요해요.", "unauthenticated");
  }
  return user;
}

async function loadArtworksByIds(
  supabase: SupabaseClient,
  ids: string[],
): Promise<Artwork[]> {
  if (ids.length === 0) {
    return [];
  }

  let data: unknown = null;
  for (const columns of ARTWORK_CARD_SELECT_COLUMN_CANDIDATES) {
    const result = await supabase.from("artworks").select(columns).in("id", ids);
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

  return ids
    .map((id) => byId.get(id))
    .filter((artwork): artwork is Artwork => Boolean(artwork));
}

async function loadPersonalCards(
  supabase: SupabaseClient,
  ids: string[],
): Promise<
  { id: string; title: string; artist: string | null; imageUrl: string | null }[]
> {
  if (ids.length === 0) {
    return [];
  }

  const { data, error } = await supabase
    .from("personal_artworks")
    .select(PERSONAL_CARD_SELECT)
    .in("id", ids);
  if (error || !Array.isArray(data)) {
    return [];
  }

  const rows = data
    .map((row) => {
      if (!row || typeof row !== "object") {
        return null;
      }
      const record = row as Record<string, unknown>;
      const id = typeof record.id === "string" ? record.id : null;
      const imagePath =
        typeof record.image_path === "string" ? record.image_path : null;
      if (!id || !imagePath) {
        return null;
      }
      const userTitle =
        typeof record.user_title === "string" ? record.user_title.trim() : "";
      const title =
        userTitle ||
        (typeof record.title === "string" && record.title.trim()
          ? record.title.trim()
          : PERSONAL_ARTWORK_DEFAULT_TITLE);
      const artist =
        typeof record.user_artist === "string" && record.user_artist.trim()
          ? record.user_artist.trim()
          : null;
      return { id, title, artist, imagePath, imageUrl: null as string | null };
    })
    .filter(
      (row): row is {
        id: string;
        title: string;
        artist: string | null;
        imagePath: string;
        imageUrl: string | null;
      } => row !== null,
    );

  if (rows.length === 0) {
    return rows;
  }

  const { data: signed } = await supabase.storage
    .from(PERSONAL_ARTWORKS_BUCKET)
    .createSignedUrls(
      rows.map((row) => row.imagePath),
      SIGNED_URL_SECONDS,
    );

  const urlByPath = new Map<string, string>();
  for (const item of signed ?? []) {
    if (item.path && item.signedUrl) {
      urlByPath.set(item.path, item.signedUrl);
    }
  }

  return rows.map((row) => ({
    id: row.id,
    title: row.title,
    artist: row.artist,
    imageUrl: urlByPath.get(row.imagePath) ?? null,
  }));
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

function isUniqueViolation(error: { code?: string; message?: string }): boolean {
  const code = error.code ?? "";
  const message = error.message ?? "";
  return code === "23505" || /duplicate key|already exists/i.test(message);
}

function logReflectionLoadFailure(step: string, error: unknown): void {
  const details = describeQueryError(error);
  console.error(
    `[reflections] load failed step=${step} table=artwork_reflections code=${details.code ?? "n/a"} message=${details.message ?? "unavailable"}${details.hint ? ` hint=${details.hint}` : ""}`,
  );
}

function describeQueryError(error: unknown): {
  code?: string;
  message?: string;
  hint?: string;
} {
  if (!error || typeof error !== "object") {
    return {};
  }
  const record = error as { code?: unknown; message?: unknown; hint?: unknown };
  return {
    code: typeof record.code === "string" ? record.code : undefined,
    message: typeof record.message === "string" ? record.message : undefined,
    hint: typeof record.hint === "string" ? record.hint : undefined,
  };
}
