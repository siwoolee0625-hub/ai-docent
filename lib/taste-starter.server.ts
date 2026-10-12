import "server-only";

import { isArtworkUuid } from "@/lib/artwork";
import { isDemoModeServer } from "@/lib/demo-mode.server";
import { createClient } from "@/lib/supabase/server";
import { loadTasteStarterPool } from "@/lib/taste-starter-pool.server";
import {
  isTasteStarterStatus,
  normalizeTasteStarterSelectionIds,
  TASTE_STARTER_MIN_SELECTIONS,
  type TasteStarterStatus,
} from "@/lib/taste-starter";
import { addFavorites, UserLibraryError } from "@/lib/user-library";
import type { User } from "@supabase/supabase-js";
import { cache } from "react";

const STATUS_SELECT = "taste_starter_status";

/** Cookie/session only. Never call from `"use cache"`. */
export const loadTasteStarterStatus = cache(
  async function loadTasteStarterStatus(): Promise<TasteStarterStatus | null> {
    try {
      if (await isDemoModeServer()) {
        return null;
      }

      const supabase = await createClient();
      const user = await getSessionUser(supabase);
      if (!user) {
        return null;
      }

      const fromProfile = await readProfileStatus(supabase, user.id);
      if (fromProfile) {
        return fromProfile;
      }
      return readMetadataStatus(user);
    } catch (error) {
      console.error("Taste starter status failed:", error);
      return null;
    }
  },
);

export async function completeTasteStarter(
  artworkIds: readonly string[],
): Promise<{ ok: true; savedIds: string[] } | { ok: false; error: string }> {
  if (await isDemoModeServer()) {
    return { ok: false, error: "데모에서는 취향 찾기를 사용할 수 없어요." };
  }

  const supabase = await createClient();
  const user = await getSessionUser(supabase);
  if (!user) {
    return { ok: false, error: "로그인이 필요해요." };
  }

  const allowed = new Set(
    (await loadTasteStarterPool()).map((artwork) => artwork.id),
  );
  const selected = normalizeTasteStarterSelectionIds(
    artworkIds.filter(isArtworkUuid),
    allowed,
  );
  if (selected.length < TASTE_STARTER_MIN_SELECTIONS) {
    return { ok: false, error: "작품을 5개 이상 골라 주세요." };
  }

  try {
    await addFavorites(selected, supabase);
  } catch (error) {
    if (error instanceof UserLibraryError && error.code === "unauthenticated") {
      return { ok: false, error: "로그인이 필요해요." };
    }
    return { ok: false, error: "취향을 저장하지 못했어요. 잠시 후 다시 시도해 주세요." };
  }

  await writeTasteStarterStatus(supabase, user, "completed");
  return { ok: true, savedIds: selected };
}

export async function skipTasteStarter(): Promise<
  { ok: true } | { ok: false; error: string }
> {
  if (await isDemoModeServer()) {
    return { ok: false, error: "데모에서는 취향 찾기를 사용할 수 없어요." };
  }

  const supabase = await createClient();
  const user = await getSessionUser(supabase);
  if (!user) {
    return { ok: false, error: "로그인이 필요해요." };
  }

  const current = await loadTasteStarterStatus();
  if (current !== "completed") {
    await writeTasteStarterStatus(supabase, user, "skipped");
  }
  return { ok: true };
}

async function writeTasteStarterStatus(
  supabase: Awaited<ReturnType<typeof createClient>>,
  user: User,
  status: TasteStarterStatus,
): Promise<void> {
  const updatedAt = new Date().toISOString();
  const { error } = await supabase.from("profiles").upsert(
    {
      id: user.id,
      taste_starter_status: status,
      taste_starter_updated_at: updatedAt,
    },
    { onConflict: "id" },
  );
  if (error && !isMissingProfilesTable(error)) {
    console.error("Taste starter profile write failed:", error.message);
  }

  const { error: metadataError } = await supabase.auth.updateUser({
    data: { taste_starter_status: status },
  });
  if (metadataError) {
    console.error("Taste starter metadata write failed:", metadataError.message);
  }
}

async function readProfileStatus(
  supabase: Awaited<ReturnType<typeof createClient>>,
  userId: string,
): Promise<TasteStarterStatus | null> {
  const { data, error } = await supabase
    .from("profiles")
    .select(STATUS_SELECT)
    .eq("id", userId)
    .maybeSingle();

  if (error) {
    if (!isMissingProfilesTable(error)) {
      console.error("Taste starter profile read failed:", error.message);
    }
    return null;
  }

  return isTasteStarterStatus(data?.taste_starter_status)
    ? data.taste_starter_status
    : null;
}

function readMetadataStatus(user: User): TasteStarterStatus | null {
  const value = user.user_metadata?.taste_starter_status;
  return isTasteStarterStatus(value) ? value : null;
}

async function getSessionUser(
  supabase: Awaited<ReturnType<typeof createClient>>,
): Promise<User | null> {
  const { data } = await supabase.auth.getUser();
  return data.user ?? null;
}

function isMissingProfilesTable(error: unknown): boolean {
  const details = describeError(error);
  const code = (details.code ?? "").toUpperCase();
  const message = details.message ?? "";
  return (
    code === "42P01" ||
    code === "PGRST205" ||
    code === "42703" ||
    code === "PGRST204" ||
    /could not find the table|relation .* does not exist|could not find the .* column/i.test(
      message,
    )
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
