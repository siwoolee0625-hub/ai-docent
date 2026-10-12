"use client";

import { BottomNav } from "@/components/BottomNav";
import { DemoBottomNav } from "@/components/demo/DemoBottomNav";
import { AiTrustNotice } from "@/components/AiTrustNotice";
import { DemoChrome } from "@/components/DemoChrome";
import { DemoModeProvider, useDemoMode } from "@/components/DemoModeProvider";
import { OfflineNotice } from "@/components/OfflineNotice";
import { isAuthChromeHiddenPath } from "@/lib/auth-paths";
import { SavedArtworksProvider } from "@/lib/use-saved-artworks";
import { SavedExhibitionsProvider } from "@/lib/use-saved-exhibitions";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

export function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const isArtwork = pathname.startsWith("/artwork/");
  const hideChrome = isAuthChromeHiddenPath(pathname);
  const showNav = !isArtwork && !hideChrome;

  return (
    <DemoModeProvider>
      <SavedArtworksProvider>
        <SavedExhibitionsProvider>
          <div className="app-frame">
            <div className={`app-shell${showNav ? " app-shell-nav" : ""}`}>
              <OfflineNotice />
              {hideChrome ? null : <AiTrustNotice />}
              {hideChrome ? null : <DemoChrome />}
              {children}
              {showNav ? <AppBottomNav /> : null}
            </div>
          </div>
        </SavedExhibitionsProvider>
      </SavedArtworksProvider>
    </DemoModeProvider>
  );
}

function AppBottomNav() {
  const { isDemo } = useDemoMode();
  // Frozen Wanted demo behavior
  return isDemo ? <DemoBottomNav /> : <BottomNav />;
}
