"use client";

import { isArtworkUuid } from "@/lib/artwork";
import { DEMO_MODE_EVENT } from "@/lib/demo-mode";
import { createClient } from "@/lib/supabase/client";
import { toggleFavorite, getFavoriteIds } from "@/lib/user-library";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

type SavedArtworksContextValue = {
  ids: string[];
  ready: boolean;
  isSaved: (id: string) => boolean;
  toggleSaved: (id: string) => Promise<void>;
  markSaved: (ids: readonly string[]) => void;
};

const SavedArtworksContext = createContext<SavedArtworksContextValue | null>(
  null,
);

export function SavedArtworksProvider({ children }: { children: ReactNode }) {
  const [ids, setIds] = useState<string[]>([]);
  const [ready, setReady] = useState(false);

  const loadIds = useCallback(async () => {
    try {
      const next = (await getFavoriteIds()).filter(isArtworkUuid);
      setIds(next);
    } catch {
      setIds([]);
    } finally {
      setReady(true);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;

    async function initialLoad() {
      try {
        const next = (await getFavoriteIds()).filter(isArtworkUuid);
        if (!cancelled) {
          setIds(next);
        }
      } catch {
        if (!cancelled) {
          setIds([]);
        }
      } finally {
        if (!cancelled) {
          setReady(true);
        }
      }
    }

    void initialLoad();

    const supabase = createClient();
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(() => {
      void loadIds();
    });

    const onDemoModeChange = () => {
      void loadIds();
    };
    window.addEventListener(DEMO_MODE_EVENT, onDemoModeChange);

    return () => {
      cancelled = true;
      subscription.unsubscribe();
      window.removeEventListener(DEMO_MODE_EVENT, onDemoModeChange);
    };
  }, [loadIds]);

  const isSaved = useCallback((id: string) => ids.includes(id), [ids]);

  const toggleSaved = useCallback(async (id: string) => {
    const nowSaved = await toggleFavorite(id);
    setIds((current) => {
      if (nowSaved) {
        return current.includes(id) ? current : [id, ...current];
      }
      return current.filter((item) => item !== id);
    });
  }, []);

  const markSaved = useCallback((savedIds: readonly string[]) => {
    const next = savedIds.filter(isArtworkUuid);
    if (next.length === 0) {
      return;
    }
    setIds((current) => {
      const merged = [...next, ...current];
      const unique: string[] = [];
      const seen = new Set<string>();
      for (const id of merged) {
        if (seen.has(id)) {
          continue;
        }
        seen.add(id);
        unique.push(id);
      }
      return unique;
    });
  }, []);

  const value = useMemo(
    () => ({ ids, ready, isSaved, toggleSaved, markSaved }),
    [ids, ready, isSaved, toggleSaved, markSaved],
  );

  return (
    <SavedArtworksContext.Provider value={value}>
      {children}
    </SavedArtworksContext.Provider>
  );
}

export function useSavedArtworks() {
  const context = useContext(SavedArtworksContext);
  if (!context) {
    throw new Error("useSavedArtworks must be used within SavedArtworksProvider");
  }
  return context;
}
