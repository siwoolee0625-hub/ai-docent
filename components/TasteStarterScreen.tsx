import { TasteStarterView } from "@/components/TasteStarterView";
import { isDemoModeServer } from "@/lib/demo-mode.server";
import { loadTasteStarterPool } from "@/lib/taste-starter-pool.server";
import { loadTasteStarterStatus } from "@/lib/taste-starter.server";
import { createClient } from "@/lib/supabase/server";
import { getFavoriteIds, UserLibraryError } from "@/lib/user-library";
import { io } from "next/cache";
import { redirect } from "next/navigation";

export async function TasteStarterScreen({
  entry,
}: {
  entry: "onboarding" | "manage";
}) {
  await io();

  if (await isDemoModeServer()) {
    redirect(entry === "onboarding" ? "/home" : "/taste");
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    redirect("/");
  }

  if (entry === "onboarding") {
    const status = await loadTasteStarterStatus();
    if (status === "completed" || status === "skipped") {
      redirect("/home");
    }
  }

  const [artworks, savedIds] = await Promise.all([
    loadTasteStarterPool(),
    loadStarterFavoriteIds(),
  ]);

  return (
    <TasteStarterView artworks={artworks} savedIds={savedIds} entry={entry} />
  );
}

async function loadStarterFavoriteIds(): Promise<string[]> {
  try {
    const supabase = await createClient();
    return await getFavoriteIds(supabase);
  } catch (error) {
    if (error instanceof UserLibraryError && error.code === "unauthenticated") {
      return [];
    }
    return [];
  }
}
