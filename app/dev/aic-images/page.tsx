import { AicImageDiagnostic } from "@/components/AicImageDiagnostic";
import {
  isAicImageDiagnosticEnabled,
  type AicImageDiagnosticSample,
} from "@/lib/aic-image-diagnostic";
import {
  artworkImageHostKind,
  isUsableArtworkImageUrl,
  resizeArtworkImageUrl,
} from "@/lib/artwork-image";
import { listCatalogArtworks } from "@/lib/supabase-artworks";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";

export const metadata: Metadata = {
  title: "AIC image check",
  robots: { index: false, follow: false },
};

const FALLBACK_PROBES: AicImageDiagnosticSample[] = [
  {
    id: "aic-iiif-probe",
    title: "AIC IIIF probe",
    imageUrl:
      "https://www.artic.edu/iiif/2/6644829f-f292-c5c4-a73c-0356a6fdbf0d/full/843,/0/default.jpg",
    displaySrc:
      "https://www.artic.edu/iiif/2/6644829f-f292-c5c4-a73c-0356a6fdbf0d/full/480,/0/default.jpg",
  },
];

export default function AicImageDiagnosticPage() {
  if (!isAicImageDiagnosticEnabled()) {
    notFound();
  }

  return (
    <Suspense
      fallback={
        <p className="px-5 py-8 text-sm text-muted-foreground">불러오는 중이에요.</p>
      }
    >
      <AicImageDiagnosticFromCatalog />
    </Suspense>
  );
}

async function AicImageDiagnosticFromCatalog() {
  try {
    const artworks = await listCatalogArtworks();
    const samples = artworks
      .filter((artwork) => {
        const source = artwork.external_source?.trim().toLowerCase();
        return (
          source === "aic" &&
          isUsableArtworkImageUrl(artwork.image_url) &&
          artworkImageHostKind(artwork.image_url) === "aic"
        );
      })
      .slice(0, 12)
      .map((artwork) => {
        const imageUrl = artwork.image_url?.trim() ?? "";
        return {
          id: artwork.id,
          title: artwork.title?.trim() || "(untitled)",
          imageUrl,
          displaySrc: resizeArtworkImageUrl(imageUrl, "card"),
        };
      });

    return (
      <AicImageDiagnostic samples={samples.length > 0 ? samples : FALLBACK_PROBES} />
    );
  } catch {
    return <AicImageDiagnostic samples={FALLBACK_PROBES} />;
  }
}
