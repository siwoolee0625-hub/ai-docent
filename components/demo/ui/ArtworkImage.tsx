"use client";

// Frozen Wanted demo behavior

import { logAicBrowserImageResult } from "@/lib/aic-image-diagnostic";
import { logArtworkImageDebug } from "@/lib/artwork-image-debug";
import type { ArtworkImageDebugInfo } from "@/lib/artwork-image-debug";
import {
  artworkImageHostKind,
  artworkImageSrcCandidates,
  getArtworkImageUrls,
  type ArtworkImageDisplaySize,
  type ArtworkImageLookup,
  type ArtworkImageUrlSet,
} from "@/lib/artwork-image";
import { cn } from "@/lib/utils";
import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";

const IVORY_SURFACE = "bg-[hsl(36_22%_92%)]";
const IMAGE_ATTEMPT_TIMEOUT_MS = 8000;

type ImageStatus = "loading" | "loaded" | "failed";

type ArtworkImageProps = {
  src?: string | null;
  alt: string;
  sizes: string;
  className?: string;
  priority?: boolean;
  displaySize?: ArtworkImageDisplaySize;
  fallbackSrc?: string | null;
  cardPreviewSrc?: string | null;
  imageUrls?: ArtworkImageUrlSet | null;
  fallbackLabel?: string | null;
  onUnavailable?: () => void;
  unavailableMode?: "placeholder" | "quiet";
  debugArtwork?: ArtworkImageDebugInfo | null;
};

export function ArtworkImage({
  src = null,
  alt,
  sizes,
  className,
  priority = false,
  displaySize = "card",
  fallbackSrc = null,
  cardPreviewSrc = null,
  imageUrls = null,
  fallbackLabel = null,
  onUnavailable,
  unavailableMode = "placeholder",
  debugArtwork = null,
}: ArtworkImageProps) {
  const candidates = useMemo(() => {
    if (imageUrls) {
      return imageUrls.candidates;
    }
    return artworkImageSrcCandidates(
      src,
      displaySize,
      fallbackSrc,
      displaySize === "card" ? cardPreviewSrc : null,
    );
  }, [cardPreviewSrc, displaySize, fallbackSrc, imageUrls, src]);
  const [sourceIndex, setSourceIndex] = useState(0);
  const [status, setStatus] = useState<ImageStatus>(
    candidates.length === 0 ? "failed" : "loading",
  );

  const current = candidates[sourceIndex] ?? null;
  const imageSrc = status === "failed" ? null : (current?.url ?? null);
  const width = displaySize === "hero" ? 900 : 480;
  const height = displaySize === "hero" ? 1125 : 640;
  const label = fallbackLabel?.trim() || alt.trim() || null;
  const onUnavailableRef = useRef(onUnavailable);
  onUnavailableRef.current = onUnavailable;
  const imgRef = useRef<HTMLImageElement | null>(null);
  const debugRef = useRef(debugArtwork);
  debugRef.current = debugArtwork;
  const settledSourceRef = useRef<number | null>(null);

  useEffect(() => {
    setSourceIndex(0);
    settledSourceRef.current = null;
    setStatus(candidates.length === 0 ? "failed" : "loading");
  }, [candidates]);

  useEffect(() => {
    if (status === "failed" && candidates.length === 0) {
      onUnavailableRef.current?.();
    }
  }, [candidates.length, status]);

  useEffect(() => {
    if (!current || status !== "loading") {
      return;
    }

    logArtworkImageDebug({
      event: "attempt",
      artwork: debugRef.current,
      stage: current.stage,
      url: `${current.url} [source ${sourceIndex + 1}/${candidates.length}]`,
    });

    const img = imgRef.current;
    if (img?.complete && img.naturalWidth > 0) {
      markLoaded();
      return;
    }

    let timer: number | null = null;
    const startTimeout = () => {
      if (timer !== null) {
        return;
      }
      timer = window.setTimeout(() => {
        failCurrent("timeout");
      }, IMAGE_ATTEMPT_TIMEOUT_MS);
    };

    img?.addEventListener("loadstart", startTimeout);
    startTimeout();

    return () => {
      img?.removeEventListener("loadstart", startTimeout);
      if (timer !== null) {
        window.clearTimeout(timer);
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- timeout follows the current source index only
  }, [candidates.length, current, sourceIndex, status]);

  function settleFromElement(img: HTMLImageElement) {
    if (img.naturalWidth > 0) {
      markLoaded();
      return;
    }
    failCurrent("empty");
  }

  function markLoaded() {
    if (settledSourceRef.current === sourceIndex) {
      return;
    }
    settledSourceRef.current = sourceIndex;
    setStatus("loaded");
    if (current) {
      logArtworkImageDebug({
        event: "loaded",
        artwork: debugRef.current,
        stage: current.stage,
        url: current.url,
      });
      if (artworkImageHostKind(current.url) === "aic") {
        logAicBrowserImageResult({ src: current.url, ok: true });
      }
    }
  }

  function failCurrent(reason: "error" | "timeout" | "empty") {
    if (settledSourceRef.current === sourceIndex) {
      return;
    }
    settledSourceRef.current = sourceIndex;

    if (!current) {
      setStatus("failed");
      return;
    }

    logArtworkImageDebug({
      event: "fail",
      artwork: debugRef.current,
      stage: current.stage,
      url: `${current.url} (${reason}) [source ${sourceIndex + 1}/${candidates.length}]`,
    });
    if (artworkImageHostKind(current.url) === "aic") {
      logAicBrowserImageResult({ src: current.url, ok: false });
    }

    const nextIndex = sourceIndex + 1;
    if (nextIndex < candidates.length) {
      setSourceIndex(nextIndex);
      setStatus("loading");
      return;
    }

    logArtworkImageDebug({
      event: "exhausted",
      artwork: debugRef.current,
      stage: current.stage,
      url: current.url,
    });
    setStatus("failed");
    onUnavailableRef.current?.();
  }

  if (!imageSrc) {
    if (unavailableMode === "quiet") {
      return null;
    }

    return <ArtworkImageTypographyFallback label={label} />;
  }

  return (
    <>
      <div className={cn("absolute inset-0", IVORY_SURFACE)} aria-hidden />
      {status !== "loaded" ? (
        <div
          className={cn("absolute inset-0 animate-pulse", IVORY_SURFACE)}
          aria-hidden
        />
      ) : null}
      {/* Museum CDNs (AIC IIIF commas, Met hotlink/referrer checks) fail through
          `/_next/image`. Load the stored URL directly. After mirroring, that URL
          is Supabase Storage; museum URLs remain as a fallback until then. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        key={`${sourceIndex}:${imageSrc}`}
        ref={imgRef}
        src={imageSrc}
        alt={alt}
        width={width}
        height={height}
        sizes={sizes}
        loading={priority ? "eager" : "lazy"}
        fetchPriority={priority ? "high" : "auto"}
        decoding="async"
        referrerPolicy="no-referrer"
        className={cn(
          "absolute inset-0 h-full w-full transition-opacity duration-500",
          status === "loaded" ? "opacity-100" : "opacity-0",
          className,
        )}
        onLoad={(event) => {
          settleFromElement(event.currentTarget);
        }}
        onError={() => {
          failCurrent("error");
        }}
      />
    </>
  );
}

export function ArtworkHeroImage({
  artwork = null,
  src = null,
  alt,
  sizes,
  className,
  priority = false,
  fallbackSrc = null,
  fallbackLabel = null,
  fallback = null,
  debugArtwork = null,
}: Omit<ArtworkImageProps, "unavailableMode" | "onUnavailable" | "displaySize" | "imageUrls"> & {
  artwork?: ArtworkImageLookup | null;
  fallback?: ReactNode;
}) {
  const imageUrls = useMemo(
    () =>
      artwork
        ? getArtworkImageUrls(artwork, "hero")
        : {
            primary: null,
            commons: null,
            lqip: null,
            candidates: artworkImageSrcCandidates(src, "hero", fallbackSrc),
          },
    [artwork, fallbackSrc, src],
  );
  const [unavailable, setUnavailable] = useState(imageUrls.candidates.length === 0);

  useEffect(() => {
    setUnavailable(imageUrls.candidates.length === 0);
  }, [imageUrls]);

  if (unavailable) {
    if (fallback) {
      return fallback;
    }
    const label = fallbackLabel?.trim() || alt.trim() || null;
    return (
      <div className={cn("relative mx-auto aspect-[4/5] w-full", IVORY_SURFACE)}>
        <ArtworkImageTypographyFallback label={label} />
      </div>
    );
  }

  return (
    <div className={cn("relative mx-auto aspect-[4/5] w-full", IVORY_SURFACE)}>
      <ArtworkImage
        imageUrls={imageUrls}
        fallbackLabel={fallbackLabel}
        alt={alt}
        sizes={sizes}
        className={className}
        priority={priority}
        displaySize="hero"
        unavailableMode="placeholder"
        debugArtwork={debugArtwork}
        onUnavailable={() => setUnavailable(true)}
      />
    </div>
  );
}

export function ArtworkImageTypographyFallback({
  label,
  compact = false,
}: {
  label: string | null;
  compact?: boolean;
}) {
  return (
    <div
      className={cn(
        "absolute inset-0 flex h-full w-full items-center justify-center text-center",
        compact ? "px-1.5" : "px-3",
        IVORY_SURFACE,
      )}
      aria-hidden
    >
      {label ? (
        <p
          className={cn(
            "font-serif leading-snug text-foreground/65",
            compact
              ? "line-clamp-4 text-[10px]"
              : "line-clamp-4 text-[0.95rem]",
          )}
        >
          {label}
        </p>
      ) : (
        <span className="sr-only">이미지를 불러오지 못했어요.</span>
      )}
    </div>
  );
}
