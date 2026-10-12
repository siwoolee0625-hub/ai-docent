"use server";

import {
  deleteArtworkReflection as deleteArtworkReflectionRecord,
  getArtworkReflection as loadArtworkReflection,
  listUserReflections as loadUserReflections,
  upsertArtworkReflection as saveArtworkReflection,
} from "@/lib/artwork-reflections.server";
import {
  ArtworkReflectionError,
  REFLECTION_LOAD_ERROR,
  type ArtworkReflection,
  type ReflectionJournalItem,
  type UpsertArtworkReflectionInput,
} from "@/lib/artwork-reflections";

export async function getArtworkReflection(input: {
  artworkId?: string | null;
  personalArtworkId?: string | null;
}): Promise<ArtworkReflection | null> {
  try {
    return await loadArtworkReflection(input);
  } catch (error) {
    if (isReflectionLoadError(error)) {
      return null;
    }
    console.error(
      "[reflections] getArtworkReflection action failed name=" +
        (error instanceof Error ? error.name : typeof error),
    );
    return null;
  }
}

export async function upsertArtworkReflection(
  input: UpsertArtworkReflectionInput,
): Promise<ArtworkReflection> {
  try {
    return await saveArtworkReflection(input);
  } catch (error) {
    throwActionError(error);
  }
}

export async function deleteArtworkReflection(id: string): Promise<void> {
  try {
    await deleteArtworkReflectionRecord(id);
  } catch (error) {
    throwActionError(error);
  }
}

export async function listUserReflections(): Promise<ReflectionJournalItem[]> {
  try {
    return await loadUserReflections();
  } catch (error) {
    if (isReflectionLoadError(error)) {
      return [];
    }
    console.error(
      "[reflections] listUserReflections action failed name=" +
        (error instanceof Error ? error.name : typeof error),
    );
    return [];
  }
}

function isReflectionLoadError(error: unknown): boolean {
  return (
    error instanceof ArtworkReflectionError &&
    error.message === REFLECTION_LOAD_ERROR
  );
}

function throwActionError(error: unknown): never {
  if (error instanceof ArtworkReflectionError) {
    throw new Error(error.message);
  }
  if (error instanceof Error) {
    throw error;
  }
  throw new Error("요청을 처리하지 못했어요.");
}
