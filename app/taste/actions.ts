"use server";

import { isDemoModeServer } from "@/lib/demo-mode.server";
import {
  completeTasteStarter,
  skipTasteStarter,
} from "@/lib/taste-starter.server";
import { revalidatePath } from "next/cache";

export async function saveTasteStarterAction(
  artworkIds: string[],
): Promise<{ ok: true; savedIds: string[] } | { ok: false; error: string }> {
  if (await isDemoModeServer()) {
    return { ok: false, error: "데모에서는 취향 찾기를 사용할 수 없어요." };
  }

  const result = await completeTasteStarter(artworkIds);
  if (result.ok) {
    revalidatePath("/taste");
    revalidatePath("/home");
    revalidatePath("/collections");
  }
  return result;
}

export async function skipTasteStarterAction(): Promise<
  { ok: true } | { ok: false; error: string }
> {
  if (await isDemoModeServer()) {
    return { ok: false, error: "데모에서는 취향 찾기를 사용할 수 없어요." };
  }

  const result = await skipTasteStarter();
  if (result.ok) {
    revalidatePath("/taste");
    revalidatePath("/home");
  }
  return result;
}
