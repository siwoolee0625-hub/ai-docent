import {
  ARTWORK_CARD_SELECT_COLUMN_CANDIDATES,
  isArtworkUuid,
  parseArtworkRow,
  selectArtworksByIds,
  type Artwork,
} from "@/lib/artwork";
import {
  ARTWORK_VIEWS_MAX,
  orderArtworksByIds,
} from "@/lib/artwork-views";
import { isDemoModeServer } from "@/lib/demo-mode.server";
import { createClient } from "@/lib/supabase/server";
import type { SupabaseClient, User } from "@supabase/supabase-js";
import { cache } from "react";
import { io } from "next/cache";

const VIEW_SELECT = "artwork_id, viewed_at";

export const loadRecentViewedArtworks = cache(
  async function loadRecentViewedArtworks(
    limit = ARTWORK_VIEWS_MAX,
  ): Promise<Artwork[]> {
    try {
      await io();
      if (await isDemoModeServer()) {
        return [];
      }

      const supabase = await createClient();
      const user = await getSessionUser(supabase);
      if (!user) {
        return [];
      }

      const { data, error } = await supabase
        .from("artwork_views")
        .select(VIEW_SELECT)
        .eq("user_id", user.id)
        .order("viewed_at", { ascending: false })
        .limit(Math.min(Math.max(limit, 0), ARTWORK_VIEWS_MAX));

      if (error) {
        if (isMissingViewsTable(error)) {
          return [];
        }
        return [];
      }

      const ids = uniqueIds(
        (data ?? [])
          .map((row) => asNonEmptyString(row.artwork_id))
          .filter((id): id is string => Boolean(id)),
      );
      if (ids.length === 0) {
        return [];
      }

      const artworks = await loadCatalogArtworksByIds(supabase, ids);
      return orderArtworksByIds(artworks, ids);
    } catch {
      return [];
    }
  },
);

export async function recordCatalogArtworkView(artworkId: string): Promise<void> {
  await io();
  if (await isDemoModeServer()) {
    return;
  }

  const id = artworkId.trim();
  if (!isArtworkUuid(id)) {
    return;
  }

  try {
    const supabase = await createClient();
    const user = await getSessionUser(supabase);
    if (!user) {
      return;
    }

    const viewedAt = new Date().toISOString();
    const { error } = await supabase.from("artwork_views").upsert(
      {
        user_id: user.id,
        artwork_id: id,
        viewed_at: viewedAt,
      },
      { onConflict: "user_id,artwork_id" },
    );

    if (error) {
      if (isMissingViewsTable(error)) {
        return;
      }
      return;
    }

    await pruneOldViews(supabase, user.id);
  } catch {
    return;
  }
}

async function pruneOldViews(
  supabase: SupabaseClient,
  userId: string,
): Promise<void> {
  const { data, error } = await supabase
    .from("artwork_views")
    .select("id")
    .eq("user_id", userId)
    .order("viewed_at", { ascending: false })
    .range(ARTWORK_VIEWS_MAX, ARTWORK_VIEWS_MAX + 99);

  if (error || !data || data.length === 0) {
    return;
  }

  const ids = uniqueIds(
    data
      .map((row) => asNonEmptyString(row.id))
      .filter((id): id is string => Boolean(id)),
  );
  if (ids.length === 0) {
    return;
  }

  await supabase
    .from("artwork_views")
    .delete()
    .eq("user_id", userId)
    .in("id", ids);
}

async function loadCatalogArtworksByIds(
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

  const parsed = data
    .map((row) => parseArtworkRow(row))
    .filter((artwork): artwork is Artwork => artwork !== null);
  return selectArtworksByIds(parsed, ids);
}

async function getSessionUser(supabase: SupabaseClient): Promise<User | null> {
  const { data } = await supabase.auth.getUser();
  return data.user ?? null;
}

function isMissingViewsTable(error: unknown): boolean {
  const details = describeError(error);
  const code = (details.code ?? "").toUpperCase();
  const message = details.message ?? "";
  return (
    code === "42P01" ||
    code === "PGRST205" ||
    /could not find the table|relation .* does not exist/i.test(message)
  );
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
