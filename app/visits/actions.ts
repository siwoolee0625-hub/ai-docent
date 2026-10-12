"use server";

import {
  EXHIBITION_VISIT_LOAD_ERROR,
  ExhibitionVisitError,
} from "@/lib/exhibition-visits";
import {
  addArtworkToVisit as addArtworkToVisitRecord,
  endExhibitionVisit as endExhibitionVisitRecord,
  loadVisitMembership as loadVisitMembershipRecord,
  loadOwnedVisit,
  startExhibitionVisit as startExhibitionVisitRecord,
} from "@/lib/exhibition-visits.server";
import { exhibitionVisitHref, visitDetailHref } from "@/lib/visit-context";
import { revalidatePath } from "next/cache";

export async function startExhibitionVisitAction(
  exhibitionId: string,
): Promise<{ visitId: string; exhibitionId: string }> {
  try {
    const visit = await startExhibitionVisitRecord(exhibitionId);
    revalidateVisitPaths(visit.id, visit.exhibition_id);
    return { visitId: visit.id, exhibitionId: visit.exhibition_id };
  } catch (error) {
    throwActionError(error);
  }
}

export async function endExhibitionVisitAction(visitId: string): Promise<string> {
  try {
    const visit = await endExhibitionVisitRecord(visitId);
    revalidateVisitPaths(visit.id, visit.exhibition_id);
    return visitDetailHref(visit.id);
  } catch (error) {
    throwActionError(error);
  }
}

export async function addArtworkToVisitAction(input: {
  visitId: string;
  artworkId?: string | null;
  personalArtworkId?: string | null;
}): Promise<{
  alreadyAdded: boolean;
  visitId: string;
  exhibitionId: string;
}> {
  try {
    const result = await addArtworkToVisitRecord(input);
    revalidateVisitPaths(result.visit.id, result.visit.exhibition_id);
    return {
      alreadyAdded: result.alreadyAdded,
      visitId: result.visit.id,
      exhibitionId: result.visit.exhibition_id,
    };
  } catch (error) {
    throwActionError(error);
  }
}

export async function getVisitMembershipAction(input: {
  visitId: string;
  artworkId?: string | null;
  personalArtworkId?: string | null;
}): Promise<{
  visitId: string;
  exhibitionId: string;
  active: boolean;
  added: boolean;
} | null> {
  try {
    const membership = await loadVisitMembershipRecord(input);
    if (!membership) {
      return null;
    }
    return {
      visitId: membership.visit.id,
      exhibitionId: membership.visit.exhibition_id,
      active: membership.visit.ended_at == null,
      added: membership.added,
    };
  } catch {
    return null;
  }
}

export async function getVisitContextAction(visitId: string): Promise<{
  visitId: string;
  exhibitionId: string;
  active: boolean;
} | null> {
  try {
    const visit = await loadOwnedVisit(visitId);
    if (!visit) {
      return null;
    }
    return {
      visitId: visit.id,
      exhibitionId: visit.exhibition_id,
      active: visit.ended_at == null,
    };
  } catch {
    return null;
  }
}

function revalidateVisitPaths(visitId: string, exhibitionId: string): void {
  revalidatePath("/visits");
  revalidatePath(visitDetailHref(visitId));
  revalidatePath(exhibitionVisitHref(exhibitionId));
  revalidatePath(`/exhibitions/${exhibitionId}`);
}

function throwActionError(error: unknown): never {
  if (error instanceof ExhibitionVisitError) {
    throw new Error(error.message);
  }
  if (error instanceof Error) {
    throw error;
  }
  throw new Error(EXHIBITION_VISIT_LOAD_ERROR);
}
