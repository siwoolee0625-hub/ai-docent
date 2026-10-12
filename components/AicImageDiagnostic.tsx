"use client";

import { logAicBrowserImageResult } from "@/lib/aic-image-diagnostic";
import type { AicImageDiagnosticSample } from "@/lib/aic-image-diagnostic";
import { useMemo, useState } from "react";

type ProbeStatus = "pending" | "ok" | "fail";

export function AicImageDiagnostic({
  samples,
}: {
  samples: AicImageDiagnosticSample[];
}) {
  const [results, setResults] = useState<Record<string, ProbeStatus>>({});

  const summary = useMemo(() => {
    let ok = 0;
    let fail = 0;
    let pending = 0;
    for (const sample of samples) {
      const status = results[sample.id] ?? "pending";
      if (status === "ok") ok += 1;
      else if (status === "fail") fail += 1;
      else pending += 1;
    }
    return { ok, fail, pending, total: samples.length };
  }, [results, samples]);

  function mark(id: string, src: string, ok: boolean) {
    setResults((current) =>
      current[id] ? current : { ...current, [id]: ok ? "ok" : "fail" },
    );
    logAicBrowserImageResult({ src, ok });
  }

  return (
    <div className="px-5 py-8">
      <p className="text-[10px] tracking-[0.28em] text-muted-foreground">
        DEV · AIC IMAGE CHECK
      </p>
      <h1 className="mt-3 font-medium text-[1.5rem] leading-snug">
        AIC IIIF browser load
      </h1>
      <p className="mt-3 max-w-[36rem] text-[13px] leading-relaxed text-muted-foreground">
        Node probes often get Cloudflare 403. This page loads the same IIIF URLs
        in the browser, once each. A failure uses the typography fallback and is
        not retried.
      </p>
      <p className="mt-4 text-xs tracking-wide text-muted-foreground">
        {summary.ok} loaded · {summary.fail} failed · {summary.pending} pending
        / {summary.total}
      </p>
      {samples.length === 0 ? (
        <p className="mt-6 text-sm text-muted-foreground">
          No AIC image URLs were found to probe.
        </p>
      ) : (
        <ul className="mt-6 grid grid-cols-2 gap-4">
          {samples.map((sample) => {
            const status = results[sample.id] ?? "pending";
            return (
              <li key={sample.id} className="min-w-0">
                <div className="relative aspect-[3/4] overflow-hidden bg-[hsl(36_22%_92%)]">
                  {status === "fail" ? (
                    <div className="absolute inset-0 flex items-center justify-center px-3 text-center">
                      <p className="line-clamp-4 text-[0.95rem] leading-snug text-foreground/65">
                        {sample.title}
                      </p>
                    </div>
                  ) : (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={sample.displaySrc}
                      alt={sample.title}
                      width={480}
                      height={640}
                      referrerPolicy="strict-origin-when-cross-origin"
                      className="absolute inset-0 h-full w-full object-cover"
                      onLoad={() => mark(sample.id, sample.displaySrc, true)}
                      onError={() => mark(sample.id, sample.displaySrc, false)}
                    />
                  )}
                </div>
                <p className="mt-2 truncate text-[13px]">{sample.title}</p>
                <p className="text-xs text-muted-foreground">
                  {status === "ok"
                    ? "browser loaded"
                    : status === "fail"
                      ? "browser blocked · typography fallback"
                      : "checking"}
                </p>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
