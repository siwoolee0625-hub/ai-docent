"use client";

import {
  RECENTLY_VIEWED_KEY,
  readStringArray,
  writeStringArray,
} from "@/lib/local-storage";
import { useEffect, useState } from "react";

const MAX_RECENT = 8;

export function useRecentlyViewed() {
  const [ids, setIds] = useState<string[]>([]);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setIds(readStringArray(RECENTLY_VIEWED_KEY));
    setReady(true);
  }, []);

  return { ids, ready };
}

export function recordRecentlyViewed(id: string) {
  const current = readStringArray(RECENTLY_VIEWED_KEY);
  const next = [id, ...current.filter((item) => item !== id)].slice(
    0,
    MAX_RECENT,
  );
  writeStringArray(RECENTLY_VIEWED_KEY, next);
}