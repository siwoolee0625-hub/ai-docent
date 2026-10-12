import "server-only";

import { type Artwork } from "@/lib/artwork";
import {
  TITLE_STRONG,
  scoreIdentityArtwork,
} from "@/lib/artwork-identify-match";
import {
  canAutoMatchFromVisibleText,
  visibleTextArtistTitle,
  trimLabelText,
} from "@/lib/artwork-identify-label";
import {
  EMPTY_VISUAL_READING,
  type ArtworkIdentifyAnalysis,
} from "@/lib/artwork-identify-types";
import {
  fetchArtworksForIdentify,
  fetchArtworksForIdentifyArtistExtras,
  fetchArtworksForIdentifyFamousAliases,
} from "@/lib/supabase-artworks";

const LABEL_ARTIST_STRONG = 0.74;

export async function matchCatalogFromVisibleText(
  analysis: ArtworkIdentifyAnalysis,
): Promise<Artwork | null> {
  if (!canAutoMatchFromVisibleText(analysis)) {
    return null;
  }
  const { artist, title } = visibleTextArtistTitle(analysis.visibleText);
  return lookupCatalogArtworkByUserHint({ artist, title });
}

export async function lookupCatalogArtworkByUserHint(params: {
  artist: string | null;
  title: string | null;
}): Promise<Artwork | null> {
  const artist = trimLabelText(params.artist);
  const title = trimLabelText(params.title);
  if (!artist || !title) {
    return null;
  }

  const hintAnalysis: ArtworkIdentifyAnalysis = {
    possibleTitle: title,
    possibleArtist: artist,
    possibleMovement: null,
    visualFeatures: [],
    visualReading: { ...EMPTY_VISUAL_READING },
    identityConfidence: "low",
    confidence: "low",
  };

  const [titleHits, artistHits, aliasHits] = await Promise.all([
    fetchArtworksForIdentify(hintAnalysis).catch(() => []),
    fetchArtworksForIdentifyArtistExtras(artist).catch(() => []),
    fetchArtworksForIdentifyFamousAliases({
      possibleTitle: title,
      possibleArtist: artist,
    }).catch(() => []),
  ]);

  const byId = new Map<string, Artwork>();
  for (const artwork of [...titleHits, ...artistHits, ...aliasHits]) {
    if (!byId.has(artwork.id)) {
      byId.set(artwork.id, artwork);
    }
  }

  let best: { artwork: Artwork; titleScore: number; artistScore: number } | null =
    null;
  for (const artwork of byId.values()) {
    const scored = scoreIdentityArtwork(artwork, hintAnalysis);
    if (
      scored.titleScore < TITLE_STRONG ||
      scored.artistScore < LABEL_ARTIST_STRONG
    ) {
      continue;
    }
    if (
      !best ||
      scored.titleScore > best.titleScore ||
      (scored.titleScore === best.titleScore &&
        scored.artistScore > best.artistScore)
    ) {
      best = {
        artwork,
        titleScore: scored.titleScore,
        artistScore: scored.artistScore,
      };
    }
  }

  return best?.artwork ?? null;
}
