import { unstable_rethrow } from "next/navigation";

export async function loadHomeFeedSafely<T>(
  load: () => Promise<T>,
  fallback: T,
): Promise<T> {
  try {
    return await load();
  } catch (error) {
    unstable_rethrow(error);
    return fallback;
  }
}
