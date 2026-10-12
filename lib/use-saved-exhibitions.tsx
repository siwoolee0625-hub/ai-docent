"use client";

import { DEMO_MODE_EVENT, isDemoModeClient } from "@/lib/demo-mode";
import { isExhibitionUuid } from "@/lib/exhibition";
import {
  EXHIBITION_REMINDER_SYNC_EVENT,
  syncSavedExhibitionReminders,
} from "@/lib/exhibition-reminder-sync";
import {
  getSavedExhibitionIds,
  toggleExhibitionSave,
} from "@/lib/exhibition-saves";
import { UserLibraryError } from "@/lib/library-errors";
import { createClient } from "@/lib/supabase/client";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";

type SavedExhibitionsContextValue = {
  ids: string[];
  ready: boolean;
  signedIn: boolean;
  isSaved: (id: string) => boolean;
  toggleSaved: (id: string) => Promise<void>;
};

const SavedExhibitionsContext =
  createContext<SavedExhibitionsContextValue | null>(null);

export function SavedExhibitionsProvider({
  children,
}: {
  children: ReactNode;
}) {
  const [ids, setIds] = useState<string[]>([]);
  const [ready, setReady] = useState(false);
  const [signedIn, setSignedIn] = useState(false);
  const idsRef = useRef(ids);
  idsRef.current = ids;

  const loadIds = useCallback(async () => {
    if (isDemoModeClient()) {
      setIds([]);
      setSignedIn(false);
      setReady(true);
      return;
    }

    try {
      const supabase = createClient();
      const { data } = await supabase.auth.getUser();
      if (!data.user) {
        setIds([]);
        setSignedIn(false);
        return;
      }
      const next = (await getSavedExhibitionIds(supabase)).filter(
        isExhibitionUuid,
      );
      setSignedIn(true);
      setIds(next);
    } catch {
      setIds([]);
      setSignedIn(false);
    } finally {
      setReady(true);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;

    async function initialLoad() {
      if (cancelled) {
        return;
      }
      await loadIds();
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

  useEffect(() => {
    if (!ready) {
      return;
    }

    let cancelled = false;

    function sync() {
      if (cancelled) {
        return;
      }
      void syncSavedExhibitionReminders(idsRef.current).catch((error: unknown) => {
        console.error("Exhibition reminder sync failed:", error);
      });
    }

    sync();
    window.addEventListener(EXHIBITION_REMINDER_SYNC_EVENT, sync);
    return () => {
      cancelled = true;
      window.removeEventListener(EXHIBITION_REMINDER_SYNC_EVENT, sync);
    };
  }, [ready, ids]);

  const isSaved = useCallback((id: string) => ids.includes(id), [ids]);

  const toggleSaved = useCallback(
    async (id: string) => {
      if (!isExhibitionUuid(id) || isDemoModeClient()) {
        throw new UserLibraryError("전시를 저장하지 못했어요.", "unknown");
      }
      if (!signedIn) {
        throw new UserLibraryError("로그인이 필요해요.", "unauthenticated");
      }

      const wasSaved = ids.includes(id);
      setIds((current) => {
        if (wasSaved) {
          return current.filter((item) => item !== id);
        }
        return current.includes(id) ? current : [id, ...current];
      });

      try {
        const nowSaved = await toggleExhibitionSave(id);
        setIds((current) => {
          if (nowSaved) {
            return current.includes(id) ? current : [id, ...current];
          }
          return current.filter((item) => item !== id);
        });
      } catch (error) {
        setIds((current) => {
          if (wasSaved) {
            return current.includes(id) ? current : [id, ...current];
          }
          return current.filter((item) => item !== id);
        });
        throw error;
      }
    },
    [ids, signedIn],
  );

  const value = useMemo(
    () => ({ ids, ready, signedIn, isSaved, toggleSaved }),
    [ids, ready, signedIn, isSaved, toggleSaved],
  );

  return (
    <SavedExhibitionsContext.Provider value={value}>
      {children}
    </SavedExhibitionsContext.Provider>
  );
}

export function useSavedExhibitions() {
  const context = useContext(SavedExhibitionsContext);
  if (!context) {
    throw new Error(
      "useSavedExhibitions must be used within SavedExhibitionsProvider",
    );
  }
  return context;
}
