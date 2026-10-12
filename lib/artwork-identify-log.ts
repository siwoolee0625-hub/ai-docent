import type { Artwork } from "@/lib/artwork";
import type { ScoredArtwork } from "@/lib/artwork-identify-match";
import {
  isCanonicalStarryNight,
  type IdentifyRetrievedArtwork,
} from "@/lib/artwork-identify-retrieve";
import type {
  ArtworkIdentifyAnalysis,
  IdentityVisualVerification,
} from "@/lib/artwork-identify-types";

export type IdentifyRetrievalLog = {
  possibleTitle: string | null;
  possibleArtist: string | null;
  identityConfidence: string;
  retrievedBeforeVerification: Array<{
    id: string;
    title: string;
    artist: string | null;
    sources: string[];
    titleScore: number;
    artistScore: number;
  }>;
  starryNightPresent: boolean;
  starryNightIds: string[];
  candidateScores: Array<{
    id: string;
    title: string;
    titleScore: number;
    artistScore: number;
  }>;
  verificationCandidates: Array<{ id: string; title: string; artist: string | null }>;
  verification: IdentityVisualVerification | null;
  finalSelectedId: string | null;
};

export function buildIdentifyRetrievalLog(params: {
  analysis: ArtworkIdentifyAnalysis;
  retrieved: IdentifyRetrievedArtwork[];
  scored: ScoredArtwork[];
  verificationCandidates: Artwork[];
  verification: IdentityVisualVerification | null;
  finalSelectedId: string | null;
}): IdentifyRetrievalLog {
  const scoredById = new Map(params.scored.map((item) => [item.artwork.id, item]));
  const starryNightIds = params.retrieved
    .filter((item) => isCanonicalStarryNight(item.artwork))
    .map((item) => item.artwork.id);

  return {
    possibleTitle: params.analysis.possibleTitle,
    possibleArtist: params.analysis.possibleArtist,
    identityConfidence:
      params.analysis.identityConfidence ?? params.analysis.confidence,
    retrievedBeforeVerification: params.retrieved.map((item) => {
      const scored = scoredById.get(item.artwork.id);
      return {
        id: item.artwork.id,
        title: item.artwork.title,
        artist: item.artwork.artist,
        sources: item.sources,
        titleScore: roundScore(scored?.titleScore ?? 0),
        artistScore: roundScore(scored?.artistScore ?? 0),
      };
    }),
    starryNightPresent: starryNightIds.length > 0,
    starryNightIds,
    candidateScores: params.scored.slice(0, 20).map((item) => ({
      id: item.artwork.id,
      title: item.artwork.title,
      titleScore: roundScore(item.titleScore),
      artistScore: roundScore(item.artistScore),
    })),
    verificationCandidates: params.verificationCandidates.map((artwork) => ({
      id: artwork.id,
      title: artwork.title,
      artist: artwork.artist,
    })),
    verification: params.verification
      ? {
          matchId: params.verification.matchId,
          confidence: params.verification.confidence,
          skipped: params.verification.skipped,
          skipReason: params.verification.skipReason,
        }
      : null,
    finalSelectedId: params.finalSelectedId,
  };
}

export function logIdentifyRetrieval(payload: IdentifyRetrievalLog): void {
  console.info("[identify-retrieval]", JSON.stringify(payload));
}

function roundScore(value: number): number {
  return Math.round(value * 1000) / 1000;
}
