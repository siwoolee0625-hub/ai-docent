import "server-only";

import {
  ARTWORK_CARD_SELECT_COLUMN_CANDIDATES,
  artworkDisplayArtist,
  artworkDisplayTitle,
  parseArtworkRow,
  type Artwork,
} from "@/lib/artwork";
import { PERSONAL_ARTWORK_DEFAULT_TITLE } from "@/lib/artwork-identify-types";
import {
  parseArtworkReflection,
  type ArtworkReflection,
} from "@/lib/artwork-reflections";
import { isDemoModeServer } from "@/lib/demo-mode.server";
import { isExhibitionUuid } from "@/lib/exhibition";
import {
  EXHIBITION_VISIT_ERROR,
  EXHIBITION_VISIT_LOAD_ERROR,
  EXHIBITION_VISIT_UNAUTHENTICATED,
  ExhibitionVisitError,
  VISIT_HISTORY_LIMIT,
  isActiveVisit,
  parseExhibitionVisit,
  parseExhibitionVisitItem,
  parseVisitTarget,
  personalVisitDisplayArtist,
  personalVisitDisplayTitle,
  summarizeVisitCounts,
  type ExhibitionVisit,
  type ExhibitionVisitDetail,
  type ExhibitionVisitItemRecord,
  type ExhibitionVisitListItem,
  type VisitExhibitionCard,
  type VisitItemView,
  type VisitPersonalCard,
} from "@/lib/exhibition-visits";
import { getPublicExhibitionBase } from "@/lib/supabase-exhibitions";
import { listArtworksByIds } from "@/lib/supabase-artworks";
import { createClient } from "@/lib/supabase/server";
import { isVisitUuid } from "@/lib/visit-context";
import type { SupabaseClient, User } from "@supabase/supabase-js";
import { io } from "next/cache";

const VISIT_SELECT =
  "id, user_id, exhibition_id, started_at, ended_at, created_at";
const ITEM_SELECT =
  "id, visit_id, artwork_id, personal_artwork_id, added_at";
const REFLECTION_SELECT =
  "id, user_id, artwork_id, personal_artwork_id, reflection_text, keywords, viewed_on, created_at, updated_at";
const PERSONAL_CARD_SELECT =
  "id, title, user_title, user_artist, image_path";
const PERSONAL_ARTWORKS_BUCKET = "personal-artworks";
const SIGNED_URL_SECONDS = 60 * 60;

export async function startExhibitionVisit(
  exhibitionId: string,
): Promise<ExhibitionVisit> {
  await io();
  if (await isDemoModeServer()) {
    throw new ExhibitionVisitError(EXHIBITION_VISIT_ERROR);
  }

  const id = exhibitionId.trim();
  if (!isExhibitionUuid(id)) {
    throw new ExhibitionVisitError(EXHIBITION_VISIT_ERROR, "validation");
  }

  const supabase = await createClient();
  const user = await requireUser(supabase);

  const existing = await findActiveVisit(supabase, user.id, id);
  if (existing) {
    return existing;
  }

  const exhibition = await getPublicExhibitionBase(id);
  if (!exhibition) {
    throw new ExhibitionVisitError(EXHIBITION_VISIT_ERROR, "not_found");
  }

  const { data, error } = await supabase
    .from("exhibition_visits")
    .insert({
      user_id: user.id,
      exhibition_id: id,
    })
    .select(VISIT_SELECT)
    .single();

  if (error) {
    if (isUniqueViolation(error)) {
      const raced = await findActiveVisit(supabase, user.id, id);
      if (raced) {
        return raced;
      }
    }
    if (isMissingVisitsTable(error)) {
      throw new ExhibitionVisitError(EXHIBITION_VISIT_LOAD_ERROR);
    }
    throw new ExhibitionVisitError(EXHIBITION_VISIT_ERROR);
  }

  const visit = parseExhibitionVisit(data);
  if (!visit) {
    throw new ExhibitionVisitError(EXHIBITION_VISIT_ERROR);
  }
  return visit;
}

export async function endExhibitionVisit(
  visitId: string,
): Promise<ExhibitionVisit> {
  await io();
  if (await isDemoModeServer()) {
    throw new ExhibitionVisitError(EXHIBITION_VISIT_ERROR);
  }

  const supabase = await createClient();
  const user = await requireUser(supabase);
  const visit = await requireOwnedVisit(supabase, user.id, visitId);

  if (!isActiveVisit(visit)) {
    return visit;
  }

  const endedAt = new Date().toISOString();
  const { data, error } = await supabase
    .from("exhibition_visits")
    .update({ ended_at: endedAt })
    .eq("id", visit.id)
    .eq("user_id", user.id)
    .is("ended_at", null)
    .select(VISIT_SELECT)
    .maybeSingle();

  if (error) {
    if (isMissingVisitsTable(error)) {
      throw new ExhibitionVisitError(EXHIBITION_VISIT_LOAD_ERROR);
    }
    throw new ExhibitionVisitError(EXHIBITION_VISIT_ERROR);
  }

  return parseExhibitionVisit(data) ?? { ...visit, ended_at: endedAt };
}

export async function addArtworkToVisit(input: {
  visitId: string;
  artworkId?: string | null;
  personalArtworkId?: string | null;
}): Promise<{
  item: ExhibitionVisitItemRecord;
  alreadyAdded: boolean;
  visit: ExhibitionVisit;
}> {
  await io();
  if (await isDemoModeServer()) {
    throw new ExhibitionVisitError(EXHIBITION_VISIT_ERROR);
  }

  const supabase = await createClient();
  const user = await requireUser(supabase);
  const visit = await requireOwnedVisit(supabase, user.id, input.visitId);
  if (!isActiveVisit(visit)) {
    throw new ExhibitionVisitError(EXHIBITION_VISIT_ERROR, "inactive");
  }

  const target = parseVisitTarget(input);
  await assertVisitTargetExists(supabase, user.id, target);

  const existing = await findVisitItem(supabase, visit.id, target);
  if (existing) {
    return { item: existing, alreadyAdded: true, visit };
  }

  const { data, error } = await supabase
    .from("exhibition_visit_items")
    .insert({
      visit_id: visit.id,
      artwork_id: target.artworkId,
      personal_artwork_id: target.personalArtworkId,
    })
    .select(ITEM_SELECT)
    .single();

  if (error) {
    if (isUniqueViolation(error)) {
      const raced = await findVisitItem(supabase, visit.id, target);
      if (raced) {
        return { item: raced, alreadyAdded: true, visit };
      }
    }
    if (isMissingVisitsTable(error)) {
      throw new ExhibitionVisitError(EXHIBITION_VISIT_LOAD_ERROR);
    }
    throw new ExhibitionVisitError(EXHIBITION_VISIT_ERROR);
  }

  const item = parseExhibitionVisitItem(data);
  if (!item) {
    throw new ExhibitionVisitError(EXHIBITION_VISIT_ERROR);
  }
  return { item, alreadyAdded: false, visit };
}

export async function loadActiveVisitForExhibition(
  exhibitionId: string,
): Promise<ExhibitionVisit | null> {
  await io();
  if (await isDemoModeServer()) {
    return null;
  }

  const id = exhibitionId.trim();
  if (!isExhibitionUuid(id)) {
    return null;
  }

  try {
    const supabase = await createClient();
    const user = await getSessionUser(supabase);
    if (!user) {
      return null;
    }
    return await findActiveVisit(supabase, user.id, id);
  } catch (error) {
    logVisitLoadFailure("loadActiveVisitForExhibition", error);
    return null;
  }
}

export async function loadOwnedVisit(
  visitId: string,
): Promise<ExhibitionVisit | null> {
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
    return await findOwnedVisit(supabase, user.id, visitId);
  } catch (error) {
    logVisitLoadFailure("loadOwnedVisit", error);
    return null;
  }
}

export async function loadVisitDetail(
  visitId: string,
): Promise<ExhibitionVisitDetail | null> {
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

    const visit = await findOwnedVisit(supabase, user.id, visitId);
    if (!visit) {
      return null;
    }

    return await buildVisitDetail(supabase, user.id, visit);
  } catch (error) {
    logVisitLoadFailure("loadVisitDetail", error);
    return null;
  }
}

export async function loadActiveVisitDetailForExhibition(
  exhibitionId: string,
): Promise<ExhibitionVisitDetail | null> {
  const visit = await loadActiveVisitForExhibition(exhibitionId);
  if (!visit) {
    return null;
  }
  return loadVisitDetail(visit.id);
}

export async function loadVisitHistory(): Promise<ExhibitionVisitListItem[] | null> {
  await io();
  if (await isDemoModeServer()) {
    return [];
  }

  try {
    const supabase = await createClient();
    const user = await getSessionUser(supabase);
    if (!user) {
      return null;
    }

    const { data, error } = await supabase
      .from("exhibition_visits")
      .select(VISIT_SELECT)
      .eq("user_id", user.id)
      .order("started_at", { ascending: false })
      .limit(VISIT_HISTORY_LIMIT);

    if (error) {
      if (isMissingVisitsTable(error)) {
        return null;
      }
      logVisitLoadFailure("loadVisitHistory", error);
      return null;
    }

    const visits = (data ?? [])
      .map((row) => parseExhibitionVisit(row))
      .filter((row): row is ExhibitionVisit => row !== null);

    if (visits.length === 0) {
      return [];
    }

    const visitIds = visits.map((visit) => visit.id);
    const exhibitionIds = uniqueIds(visits.map((visit) => visit.exhibition_id));

    const [itemRows, exhibitions] = await Promise.all([
      loadVisitItemRecords(supabase, visitIds),
      loadExhibitionCards(exhibitionIds),
    ]);

    const countByVisit = new Map<string, number>();
    for (const item of itemRows) {
      countByVisit.set(item.visit_id, (countByVisit.get(item.visit_id) ?? 0) + 1);
    }

    const exhibitionById = new Map(
      exhibitions.map((exhibition) => [exhibition.id, exhibition]),
    );

    return visits.map((visit) => ({
      visit,
      exhibition: exhibitionById.get(visit.exhibition_id) ?? null,
      artworkCount: countByVisit.get(visit.id) ?? 0,
    }));
  } catch (error) {
    logVisitLoadFailure("loadVisitHistory", error);
    return null;
  }
}

export async function loadVisitMembership(input: {
  visitId: string;
  artworkId?: string | null;
  personalArtworkId?: string | null;
}): Promise<{
  visit: ExhibitionVisit;
  added: boolean;
} | null> {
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

    const visit = await findOwnedVisit(supabase, user.id, input.visitId);
    if (!visit) {
      return null;
    }

    const target = parseVisitTarget(input);
    const item = await findVisitItem(supabase, visit.id, target);
    return { visit, added: Boolean(item) };
  } catch (error) {
    logVisitLoadFailure("loadVisitMembership", error);
    return null;
  }
}

async function buildVisitDetail(
  supabase: SupabaseClient,
  userId: string,
  visit: ExhibitionVisit,
): Promise<ExhibitionVisitDetail> {
  const [itemRows, exhibition] = await Promise.all([
    loadVisitItemRecords(supabase, [visit.id]),
    loadExhibitionCard(visit.exhibition_id),
  ]);

  const artworkIds = uniqueIds(
    itemRows
      .map((item) => item.artwork_id)
      .filter((id): id is string => Boolean(id)),
  );
  const personalIds = uniqueIds(
    itemRows
      .map((item) => item.personal_artwork_id)
      .filter((id): id is string => Boolean(id)),
  );

  const [artworks, personals, reflections, favoriteResult] = await Promise.all([
    loadCatalogArtworks(artworkIds, supabase),
    loadPersonalCards(supabase, personalIds),
    loadReflectionsForTargets(supabase, userId, artworkIds, personalIds),
    loadFavoriteArtworkIds(supabase, userId, artworkIds),
  ]);
  const favoriteIds = favoriteResult.ids;
  const favoritesKnown = favoriteResult.known;

  const artworkById = new Map(artworks.map((artwork) => [artwork.id, artwork]));
  const personalById = new Map(personals.map((item) => [item.id, item]));
  const reflectionByKey = new Map(
    reflections.map((reflection) => [
      visitItemIdentityKeyFromReflection(reflection),
      reflection,
    ]),
  );
  const favoriteSet = new Set(favoriteIds);

  const items: VisitItemView[] = [];
  for (const row of itemRows) {
    if (row.artwork_id) {
      const artwork = artworkById.get(row.artwork_id);
      if (!artwork) {
        continue;
      }
      const reflection =
        reflectionByKey.get(`catalog:${artwork.id}`) ?? null;
      items.push({
        id: row.id,
        addedAt: row.added_at,
        kind: "catalog",
        artworkId: artwork.id,
        personalArtworkId: null,
        title: artworkDisplayTitle(artwork),
        artist: artworkDisplayArtist(artwork),
        imageUrl: artwork.image_url,
        href: `/artwork/${artwork.id}?visit=${visit.id}`,
        hasReflection: Boolean(reflection),
        reflection,
        artwork,
        saved: favoriteSet.has(artwork.id),
      });
      continue;
    }

    if (row.personal_artwork_id) {
      const personal = personalById.get(row.personal_artwork_id);
      if (!personal) {
        continue;
      }
      const reflection =
        reflectionByKey.get(`personal:${personal.id}`) ?? null;
      items.push({
        id: row.id,
        addedAt: row.added_at,
        kind: "personal",
        artworkId: null,
        personalArtworkId: personal.id,
        title: personal.title,
        artist: personal.artist,
        imageUrl: personal.imageUrl,
        href: null,
        hasReflection: Boolean(reflection),
        reflection,
        artwork: null,
        saved: false,
      });
    }
  }

  const counts = summarizeVisitCounts({
    items,
    favoritesKnown,
  });

  return {
    visit,
    exhibition,
    items,
    artworkCount: counts.artworkCount,
    reflectionCount: counts.reflectionCount,
    savedCount: counts.savedCount,
  };
}

async function loadVisitItemRecords(
  supabase: SupabaseClient,
  visitIds: string[],
): Promise<ExhibitionVisitItemRecord[]> {
  const unique = uniqueIds(visitIds);
  if (unique.length === 0) {
    return [];
  }

  const { data, error } = await supabase
    .from("exhibition_visit_items")
    .select(ITEM_SELECT)
    .in("visit_id", unique)
    .order("added_at", { ascending: false });

  if (error) {
    if (isMissingVisitsTable(error)) {
      throw new ExhibitionVisitError(EXHIBITION_VISIT_LOAD_ERROR);
    }
    throw new ExhibitionVisitError(EXHIBITION_VISIT_LOAD_ERROR);
  }

  return (data ?? [])
    .map((row) => parseExhibitionVisitItem(row))
    .filter((row): row is ExhibitionVisitItemRecord => row !== null);
}

async function findActiveVisit(
  supabase: SupabaseClient,
  userId: string,
  exhibitionId: string,
): Promise<ExhibitionVisit | null> {
  const { data, error } = await supabase
    .from("exhibition_visits")
    .select(VISIT_SELECT)
    .eq("user_id", userId)
    .eq("exhibition_id", exhibitionId)
    .is("ended_at", null)
    .maybeSingle();

  if (error) {
    if (isMissingVisitsTable(error)) {
      throw new ExhibitionVisitError(EXHIBITION_VISIT_LOAD_ERROR);
    }
    throw new ExhibitionVisitError(EXHIBITION_VISIT_LOAD_ERROR);
  }

  return parseExhibitionVisit(data);
}

async function findOwnedVisit(
  supabase: SupabaseClient,
  userId: string,
  visitId: string,
): Promise<ExhibitionVisit | null> {
  if (!isVisitUuid(visitId)) {
    return null;
  }

  const { data, error } = await supabase
    .from("exhibition_visits")
    .select(VISIT_SELECT)
    .eq("id", visitId)
    .eq("user_id", userId)
    .maybeSingle();

  if (error) {
    if (isMissingVisitsTable(error)) {
      throw new ExhibitionVisitError(EXHIBITION_VISIT_LOAD_ERROR);
    }
    throw new ExhibitionVisitError(EXHIBITION_VISIT_LOAD_ERROR);
  }

  return parseExhibitionVisit(data);
}

async function requireOwnedVisit(
  supabase: SupabaseClient,
  userId: string,
  visitId: string,
): Promise<ExhibitionVisit> {
  const visit = await findOwnedVisit(supabase, userId, visitId);
  if (!visit) {
    throw new ExhibitionVisitError(EXHIBITION_VISIT_LOAD_ERROR, "not_found");
  }
  return visit;
}

async function findVisitItem(
  supabase: SupabaseClient,
  visitId: string,
  target: { artworkId: string | null; personalArtworkId: string | null },
): Promise<ExhibitionVisitItemRecord | null> {
  let query = supabase
    .from("exhibition_visit_items")
    .select(ITEM_SELECT)
    .eq("visit_id", visitId);

  if (target.artworkId) {
    query = query.eq("artwork_id", target.artworkId).is("personal_artwork_id", null);
  } else if (target.personalArtworkId) {
    query = query
      .eq("personal_artwork_id", target.personalArtworkId)
      .is("artwork_id", null);
  }

  const { data, error } = await query.maybeSingle();
  if (error) {
    if (isMissingVisitsTable(error)) {
      throw new ExhibitionVisitError(EXHIBITION_VISIT_LOAD_ERROR);
    }
    throw new ExhibitionVisitError(EXHIBITION_VISIT_LOAD_ERROR);
  }
  return parseExhibitionVisitItem(data);
}

async function assertVisitTargetExists(
  supabase: SupabaseClient,
  userId: string,
  target: { artworkId: string | null; personalArtworkId: string | null },
): Promise<void> {
  if (target.artworkId) {
    const { data, error } = await supabase
      .from("artworks")
      .select("id")
      .eq("id", target.artworkId)
      .maybeSingle();
    if (error || !data) {
      throw new ExhibitionVisitError(EXHIBITION_VISIT_ERROR, "not_found");
    }
    return;
  }

  if (!target.personalArtworkId) {
    throw new ExhibitionVisitError(EXHIBITION_VISIT_ERROR, "validation");
  }

  const { data, error } = await supabase
    .from("personal_artworks")
    .select("id")
    .eq("id", target.personalArtworkId)
    .eq("user_id", userId)
    .maybeSingle();
  if (error || !data) {
    throw new ExhibitionVisitError(EXHIBITION_VISIT_ERROR, "not_found");
  }
}

async function loadCatalogArtworks(
  ids: string[],
  supabase: SupabaseClient,
): Promise<Artwork[]> {
  if (ids.length === 0) {
    return [];
  }
  try {
    return await listArtworksByIds(ids);
  } catch {
    return loadArtworksByIds(supabase, ids);
  }
}

async function loadArtworksByIds(
  supabase: SupabaseClient,
  ids: string[],
): Promise<Artwork[]> {
  const unique = uniqueIds(ids);
  if (unique.length === 0) {
    return [];
  }

  let data: unknown = null;
  for (const columns of ARTWORK_CARD_SELECT_COLUMN_CANDIDATES) {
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
}

async function loadPersonalCards(
  supabase: SupabaseClient,
  ids: string[],
): Promise<VisitPersonalCard[]> {
  const unique = uniqueIds(ids);
  if (unique.length === 0) {
    return [];
  }

  const { data, error } = await supabase
    .from("personal_artworks")
    .select(PERSONAL_CARD_SELECT)
    .in("id", unique);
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
      return {
        id,
        title: personalVisitDisplayTitle({
          user_title:
            typeof record.user_title === "string" ? record.user_title : null,
          title: typeof record.title === "string" ? record.title : null,
        }),
        artist: personalVisitDisplayArtist({
          user_artist:
            typeof record.user_artist === "string" ? record.user_artist : null,
        }),
        imagePath,
        imageUrl: null as string | null,
      };
    })
    .filter(
      (
        row,
      ): row is {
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
    title: row.title || PERSONAL_ARTWORK_DEFAULT_TITLE,
    artist: row.artist,
    imageUrl: urlByPath.get(row.imagePath) ?? null,
  }));
}

async function loadReflectionsForTargets(
  supabase: SupabaseClient,
  userId: string,
  artworkIds: string[],
  personalIds: string[],
): Promise<ArtworkReflection[]> {
  if (artworkIds.length === 0 && personalIds.length === 0) {
    return [];
  }

  const reflections: ArtworkReflection[] = [];

  if (artworkIds.length > 0) {
    const { data, error } = await supabase
      .from("artwork_reflections")
      .select(REFLECTION_SELECT)
      .eq("user_id", userId)
      .in("artwork_id", artworkIds);
    if (!error) {
      for (const row of data ?? []) {
        const parsed = parseArtworkReflection(row);
        if (parsed) {
          reflections.push(parsed);
        }
      }
    }
  }

  if (personalIds.length > 0) {
    const { data, error } = await supabase
      .from("artwork_reflections")
      .select(REFLECTION_SELECT)
      .eq("user_id", userId)
      .in("personal_artwork_id", personalIds);
    if (!error) {
      for (const row of data ?? []) {
        const parsed = parseArtworkReflection(row);
        if (parsed) {
          reflections.push(parsed);
        }
      }
    }
  }

  return reflections;
}

async function loadFavoriteArtworkIds(
  supabase: SupabaseClient,
  userId: string,
  artworkIds: string[],
): Promise<{ ids: string[]; known: boolean }> {
  const unique = uniqueIds(artworkIds);
  if (unique.length === 0) {
    return { ids: [], known: true };
  }

  const { data, error } = await supabase
    .from("favorites")
    .select("artwork_id")
    .eq("user_id", userId)
    .in("artwork_id", unique);

  if (error) {
    return { ids: [], known: false };
  }

  return {
    ids: uniqueIds(
      (data ?? [])
        .map((row) =>
          typeof row.artwork_id === "string" ? row.artwork_id : null,
        )
        .filter((id): id is string => Boolean(id)),
    ),
    known: true,
  };
}

async function loadExhibitionCard(
  exhibitionId: string,
): Promise<VisitExhibitionCard | null> {
  try {
    const exhibition = await getPublicExhibitionBase(exhibitionId);
    if (!exhibition) {
      return null;
    }
    return {
      id: exhibition.id,
      title: exhibition.title,
      venue: exhibition.venue,
      city: exhibition.city,
    };
  } catch {
    return loadExhibitionCards([exhibitionId]).then((rows) => rows[0] ?? null);
  }
}

async function loadExhibitionCards(
  exhibitionIds: string[],
): Promise<VisitExhibitionCard[]> {
  const unique = uniqueIds(exhibitionIds).filter((id) => isExhibitionUuid(id));
  if (unique.length === 0) {
    return [];
  }

  try {
    const loaded = await Promise.all(
      unique.map(async (id) => {
        try {
          const exhibition = await getPublicExhibitionBase(id);
          if (!exhibition) {
            return null;
          }
          return {
            id: exhibition.id,
            title: exhibition.title,
            venue: exhibition.venue,
            city: exhibition.city,
          } satisfies VisitExhibitionCard;
        } catch {
          return null;
        }
      }),
    );
    return loaded.filter((row): row is VisitExhibitionCard => row !== null);
  } catch {
    return [];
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
    throw new ExhibitionVisitError(EXHIBITION_VISIT_UNAUTHENTICATED, "unauthenticated");
  }
  return user;
}

function visitItemIdentityKeyFromReflection(reflection: ArtworkReflection): string {
  if (reflection.artwork_id) {
    return `catalog:${reflection.artwork_id}`;
  }
  return `personal:${reflection.personal_artwork_id}`;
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

export function isMissingVisitsTable(error: unknown): boolean {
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

function logVisitLoadFailure(step: string, error: unknown): void {
  const details = describeError(error);
  console.error(
    `[visits] load failed step=${step} code=${details.code ?? "n/a"} message=${details.message ?? "unavailable"}`,
  );
}
