import { isDemoModeServer } from "@/lib/demo-mode.server";
import { isExhibitionUuid } from "@/lib/exhibition";
import { createClient } from "@/lib/supabase/server";
import type { User } from "@supabase/supabase-js";
import { cache } from "react";

const SAVE_SELECT = "exhibition_id, created_at";

/** Call after `await io()` in the request. Cookie/session only; never `"use cache"`. */

export const loadSavedExhibitionIds = cache(
  async function loadSavedExhibitionIds(): Promise<string[]> {
    try {
      if (await isDemoModeServer()) {
        return [];
      }

      const supabase = await createClient();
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
        console.error("Exhibition saves failed:", error.message);
        return [];
      }

      return uniqueIds(
        (data ?? [])
          .map((row) => asNonEmptyString(row.exhibition_id))
          .filter((id): id is string => id !== null && isExhibitionUuid(id)),
      );
    } catch (error) {
      console.error("Exhibition saves failed:", error);
      return [];
    }
  },
);

async function getSessionUser(
  supabase: Awaited<ReturnType<typeof createClient>>,
): Promise<User | null> {
  const { data } = await supabase.auth.getUser();
  return data.user ?? null;
}

function isMissingSavesTable(error: unknown): boolean {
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
