import { type Artwork } from "@/lib/artwork";
import {
  artworkHasUsableImage,
  shouldPreserveImagelessIdentity,
} from "@/lib/artwork-discovery";
import {
  applyIdentityVerification,
  applyInsufficientImageGuard,
  matchScoredArtworks,
  mergeArtworksById,
  scoreIdentityCatalog,
} from "@/lib/artwork-identify-match";
import {
  buildIdentifyRetrievalLog,
  logIdentifyRetrieval,
} from "@/lib/artwork-identify-log";
import { matchCatalogFromVisibleText } from "@/lib/artwork-identify-label.server";
import {
  annotateRetrievedArtworks,
  mergeIdentifyRetrievalRoutes,
  pickVisualVerifyPool,
  type IdentifyRetrievedArtwork,
} from "@/lib/artwork-identify-retrieve";
import {
  isObjectLikeAnalysis,
  MAX_SIMILAR_ARTWORKS,
  OBJECT_SIMILAR_RERANK_POOL,
  objectSearchNeedles,
  pickSimilarCatalogArtworks,
  similarSearchNeedles,
} from "@/lib/artwork-identify-similar";
import type {
  ArtworkIdentifyAnalysis,
  ArtworkIdentifyResponse,
} from "@/lib/artwork-identify-types";
import {
  rerankSimilarObjectArtworks,
  verifyIdentityAgainstImages,
  type IdentityVisualVerification,
} from "@/lib/artwork-identify-verify";
import {
  fetchArtworksForIdentify,
  fetchArtworksForIdentifyArtistExtras,
  fetchArtworksForIdentifyFamousAliases,
  fetchArtworksForSimilar,
} from "@/lib/supabase-artworks";

export {
  IDENTIFY_ERROR_MESSAGE,
  NO_MATCH_FALLBACK,
  type ArtworkIdentifyAnalysis,
  type ArtworkIdentifyCandidate,
  type ArtworkIdentifyResponse,
  type ArtworkSimilarWork,
  type IdentifyConfidence,
  type IdentifyStatus,
} from "@/lib/artwork-identify-types";

export {
  applyIdentityVerification,
  createNoMatchResponse,
  extractJsonObject,
  matchArtworksToAnalysis,
  parseModelAnalysis,
  scoreIdentityArtwork,
  TITLE_PLAUSIBLE,
  TITLE_STRONG,
} from "@/lib/artwork-identify-match";

export type IdentifyArtworksOptions = {
  fetchPool?: (
    analysis: ArtworkIdentifyAnalysis,
  ) => Promise<IdentifyRetrievedArtwork[]>;
  verify?: typeof verifyIdentityAgainstImages;
  /** Identity matching still runs. Similar catalog search is the no-match fallback. */
  includeSimilar?: boolean;
  /** Normal app only. Keeps equally strong catalog titles as separate candidates. */
  separateSimilarWorks?: boolean;
};

export async function identifyArtworks(
  analysis: ArtworkIdentifyAnalysis,
  photo?: { imageBase64: string; mimeType: string },
  options?: IdentifyArtworksOptions,
): Promise<ArtworkIdentifyResponse> {
  const retrieved = annotateRetrievedArtworks(
    analysis,
    options?.fetchPool
      ? await options.fetchPool(analysis)
      : await fetchIdentifyRetrievalPool(analysis),
  );
  const catalog = retrieved.map((item) => item.artwork);
  const scored = scoreIdentityCatalog(analysis, catalog);
  const matchOptions = options?.separateSimilarWorks
    ? { separateSimilarWorks: true as const }
    : undefined;
  const identity = matchScoredArtworks(analysis, scored, matchOptions);
  if (shouldPreserveImagelessIdentity(identity)) {
    logIdentifyRetrieval(
      buildIdentifyRetrievalLog({
        analysis,
        retrieved,
        scored,
        verificationCandidates: [],
        verification: null,
        finalSelectedId: identity.candidates[0]?.id ?? null,
      }),
    );
    return presentIdentity(
      {
        ...identity,
        matchSource: "visual",
      },
      options,
    );
  }
  const verifyPool = pickVisualVerifyPool({ scored, retrieved });
  const verify = options?.verify ?? verifyIdentityAgainstImages;

  let verification: IdentityVisualVerification | null = null;
  if (photo && verifyPool.length > 0) {
    verification = await verify({
      imageBase64: photo.imageBase64,
      mimeType: photo.mimeType,
      candidates: verifyPool,
    });
  }

  const resolved = applyIdentityVerification({
    analysis,
    identity,
    verification,
    verifyPool,
    separateSimilarWorks: options?.separateSimilarWorks,
  });

  logIdentifyRetrieval(
    buildIdentifyRetrievalLog({
      analysis,
      retrieved,
      scored,
      verificationCandidates: verifyPool,
      verification,
      finalSelectedId: resolved.candidates[0]?.id ?? null,
    }),
  );

  if (resolved.status !== "no_match") {
    return presentIdentity(
      {
        ...resolved,
        matchSource: "visual",
      },
      options,
    );
  }

  const labelMatch = await matchCatalogFromVisibleText(analysis);
  if (labelMatch) {
    return presentIdentity(
      {
        status: "matched",
        matchSource: "image_label",
        candidates: [labelMatch],
        similarArtworks: [],
        analysis,
      },
      options,
    );
  }

  if (options?.includeSimilar === false) {
    return {
      ...resolved,
      candidates: [],
      similarArtworks: [],
    };
  }

  const similarCatalog = options?.fetchPool
    ? catalog
    : await fetchSimilarCatalog(analysis, catalog);

  return presentIdentity(
    {
      ...resolved,
      candidates: [],
      similarArtworks: await rankSimilarArtworks(analysis, similarCatalog, photo),
    },
    options,
  );
}

function presentIdentity(
  response: ArtworkIdentifyResponse,
  options: IdentifyArtworksOptions | undefined,
): ArtworkIdentifyResponse {
  if (!options?.separateSimilarWorks) {
    return response;
  }
  return applyInsufficientImageGuard(response);
}

export async function findSimilarArtworks(
  analysis: ArtworkIdentifyAnalysis,
  photo?: { imageBase64: string; mimeType: string },
  options?: IdentifyArtworksOptions,
): Promise<ArtworkIdentifyResponse["similarArtworks"]> {
  const retrieved = annotateRetrievedArtworks(
    analysis,
    options?.fetchPool
      ? await options.fetchPool(analysis)
      : await fetchIdentifyRetrievalPool(analysis),
  );
  const catalog = retrieved.map((item) => item.artwork);
  const similarCatalog = options?.fetchPool
    ? catalog
    : await fetchSimilarCatalog(analysis, catalog);
  return rankSimilarArtworks(analysis, similarCatalog, photo);
}

async function rankSimilarArtworks(
  analysis: ArtworkIdentifyAnalysis,
  similarCatalog: Artwork[],
  photo?: { imageBase64: string; mimeType: string },
): Promise<ArtworkIdentifyResponse["similarArtworks"]> {
  const similarLimit = isObjectLikeAnalysis(analysis)
    ? OBJECT_SIMILAR_RERANK_POOL
    : MAX_SIMILAR_ARTWORKS;
  let similarArtworks = pickSimilarCatalogArtworks(
    analysis,
    similarCatalog.filter(artworkHasUsableImage),
    similarLimit,
  );

  if (
    photo &&
    isObjectLikeAnalysis(analysis) &&
    similarArtworks.length > 1
  ) {
    similarArtworks = await rerankSimilarObjectArtworks({
      imageBase64: photo.imageBase64,
      mimeType: photo.mimeType,
      candidates: similarArtworks,
    });
  }

  return similarArtworks.slice(0, MAX_SIMILAR_ARTWORKS);
}

export async function fetchIdentifyRetrievalPool(
  analysis: ArtworkIdentifyAnalysis,
): Promise<IdentifyRetrievedArtwork[]> {
  const [title, artist, famousAlias, visual] = await Promise.all([
    fetchArtworksForIdentify(analysis).catch(() => []),
    analysis.possibleArtist
      ? fetchArtworksForIdentifyArtistExtras(analysis.possibleArtist).catch(
          () => [],
        )
      : Promise.resolve([]),
    fetchArtworksForIdentifyFamousAliases(analysis).catch(() => []),
    fetchArtworksForSimilar({
      possibleArtist: analysis.possibleArtist,
      possibleMovement: analysis.possibleMovement,
      subjectNeedles: similarSearchNeedles(analysis),
    }).catch(() => []),
  ]);

  return mergeIdentifyRetrievalRoutes({
    title,
    artist,
    famousAlias,
    visual,
  });
}

async function fetchSimilarCatalog(
  analysis: ArtworkIdentifyAnalysis,
  identityCatalog: Artwork[],
): Promise<Artwork[]> {
  try {
    const extra = await fetchArtworksForSimilar({
      possibleArtist: analysis.possibleArtist,
      possibleMovement: analysis.possibleMovement,
      subjectNeedles: similarSearchNeedles(analysis),
      objectNeedles: objectSearchNeedles(analysis),
    });
    return mergeArtworksById(identityCatalog, extra);
  } catch {
    return identityCatalog;
  }
}
