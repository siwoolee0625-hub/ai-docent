export type AicImageDiagnosticSample = {
  id: string;
  title: string;
  imageUrl: string;
  displaySrc: string;
};

export function isAicImageDiagnosticEnabled(): boolean {
  return (
    process.env.NODE_ENV !== "production" ||
    process.env.NEXT_PUBLIC_AIC_IMAGE_DEBUG === "1"
  );
}

export function logAicBrowserImageResult(detail: {
  src: string;
  ok: boolean;
}): void {
  if (!isAicImageDiagnosticEnabled() || typeof window === "undefined") {
    return;
  }

  const line = `[aic-image] ${detail.ok ? "ok" : "fail"} ${detail.src}`;
  if (detail.ok) {
    console.info(line);
  } else {
    console.warn(line);
  }
}
