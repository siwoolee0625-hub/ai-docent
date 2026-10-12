type TimedResult = unknown;

function isDevTimingEnabled(): boolean {
  return process.env.NODE_ENV !== "production";
}

function resultMeta(result: TimedResult): string {
  if (Array.isArray(result)) {
    return ` rows=${result.length}`;
  }
  if (result && typeof result === "object") {
    const record = result as Record<string, unknown>;
    if (Array.isArray(record.artworks)) {
      return ` rows=${record.artworks.length}`;
    }
    if (typeof record.total === "number") {
      return ` total=${record.total}`;
    }
  }
  return "";
}

export async function timeServerLoad<T>(
  label: string,
  run: () => Promise<T>,
): Promise<T> {
  if (!isDevTimingEnabled()) {
    return run();
  }

  const start = performance.now();
  try {
    const result = await run();
    console.info(
      `[perf] ${label} ${(performance.now() - start).toFixed(1)}ms${resultMeta(result)}`,
    );
    return result;
  } catch (error) {
    console.info(
      `[perf] ${label} failed ${(performance.now() - start).toFixed(1)}ms`,
    );
    throw error;
  }
}
