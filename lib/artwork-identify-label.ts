import type {
  ArtworkIdentifyAnalysis,
  ArtworkVisibleText,
} from "@/lib/artwork-identify-types";

export function hasUsefulArtworkLabelText(
  analysis: ArtworkIdentifyAnalysis,
): boolean {
  const text = analysis.visibleText;
  if (!text) {
    return false;
  }
  return Boolean(trimToNull(text.detectedArtist) || trimToNull(text.detectedTitle));
}

export function canAutoMatchFromVisibleText(
  analysis: ArtworkIdentifyAnalysis,
): boolean {
  const text = analysis.visibleText;
  if (!text || text.textConfidence !== "high") {
    return false;
  }
  return Boolean(trimToNull(text.detectedArtist) && trimToNull(text.detectedTitle));
}

export function visibleTextArtistTitle(
  text: ArtworkVisibleText | null | undefined,
): { artist: string | null; title: string | null } {
  return {
    artist: trimToNull(text?.detectedArtist),
    title: trimToNull(text?.detectedTitle),
  };
}

export function trimLabelText(value: string | null | undefined): string | null {
  return trimToNull(value);
}

function trimToNull(value: string | null | undefined): string | null {
  const trimmed = value?.trim();
  return trimmed ? trimmed : null;
}
