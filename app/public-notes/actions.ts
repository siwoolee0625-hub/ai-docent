"use server";

import {
  ArtworkPublicNoteError,
  type ArtworkPublicNote,
} from "@/lib/artwork-public-notes";
import {
  deleteArtworkPublicNote as deletePublicNoteRecord,
  hideArtworkPublicNote as hidePublicNoteRecord,
  reportArtworkPublicNote as reportPublicNoteRecord,
  saveArtworkPublicNote as savePublicNoteRecord,
} from "@/lib/artwork-public-notes.server";

export async function saveArtworkPublicNote(input: {
  artworkId: string;
  body: string;
  nickname: string;
  publish: boolean;
}): Promise<ArtworkPublicNote> {
  try {
    return await savePublicNoteRecord(input);
  } catch (error) {
    throwActionError(error);
  }
}

export async function deleteArtworkPublicNote(id: string): Promise<void> {
  try {
    await deletePublicNoteRecord(id);
  } catch (error) {
    throwActionError(error);
  }
}

export async function reportArtworkPublicNote(id: string): Promise<void> {
  try {
    await reportPublicNoteRecord(id);
  } catch (error) {
    throwActionError(error);
  }
}

export async function hideArtworkPublicNote(id: string): Promise<void> {
  try {
    await hidePublicNoteRecord(id);
  } catch (error) {
    throwActionError(error);
  }
}

function throwActionError(error: unknown): never {
  if (error instanceof ArtworkPublicNoteError) {
    throw new Error(error.message);
  }
  if (error instanceof Error) {
    throw error;
  }
  throw new Error("요청을 처리하지 못했어요.");
}
