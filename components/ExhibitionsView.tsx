"use client";

import { ExhibitionsTabBar } from "@/components/ExhibitionsTabBar";
import {
  CurrentExhibitionsList,
  UpcomingExhibitionsList,
} from "@/components/ExhibitionsLists";
import { PageHeader } from "@/components/PageHeader";
import type { ExhibitionCardModel } from "@/lib/exhibition";
import {
  exhibitionsTabHref,
  type ExhibitionsTab,
} from "@/lib/exhibitions";
import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";

type ExhibitionsCatalogValue = {
  current: ExhibitionCardModel[];
  upcoming: ExhibitionCardModel[];
  today: string;
};

const ExhibitionsCatalogContext = createContext<ExhibitionsCatalogValue | null>(
  null,
);

export function useExhibitionsCatalog(): ExhibitionsCatalogValue {
  const value = useContext(ExhibitionsCatalogContext);
  if (!value) {
    throw new Error("useExhibitionsCatalog must be used within ExhibitionsView");
  }
  return value;
}

type ExhibitionsViewProps = {
  initialTab: ExhibitionsTab;
  current: ExhibitionCardModel[];
  upcoming: ExhibitionCardModel[];
  today: string;
  alerts: ReactNode;
  recommended: ReactNode;
  saved: ReactNode;
};

export function ExhibitionsView({
  initialTab,
  current,
  upcoming,
  today,
  alerts,
  recommended,
  saved,
}: ExhibitionsViewProps) {
  const [tab, setTab] = useState(initialTab);
  const catalog = useMemo(
    () => ({ current, upcoming, today }),
    [current, upcoming, today],
  );
  const currentList = useMemo(
    () => <CurrentExhibitionsList items={current} />,
    [current],
  );
  const upcomingList = useMemo(
    () => <UpcomingExhibitionsList items={upcoming} />,
    [upcoming],
  );

  const onChange = useCallback((next: ExhibitionsTab) => {
    setTab(next);
    syncExhibitionsTabUrl(next);
  }, []);

  return (
    <ExhibitionsCatalogContext.Provider value={catalog}>
      <div className="page-screen">
        <PageHeader sans
          title="전시"
          description="국내 미술관의 진행 중·예정 전시를 모았어요."
        />

        {alerts}

        <ExhibitionsTabBar value={tab} onChange={onChange} />

        <ExhibitionTabPanel id="recommended" active={tab === "recommended"}>
          {recommended}
        </ExhibitionTabPanel>
        <ExhibitionTabPanel id="current" active={tab === "current"}>
          {currentList}
        </ExhibitionTabPanel>
        <ExhibitionTabPanel id="upcoming" active={tab === "upcoming"}>
          {upcomingList}
        </ExhibitionTabPanel>
        <ExhibitionTabPanel id="saved" active={tab === "saved"}>
          {saved}
        </ExhibitionTabPanel>
      </div>
    </ExhibitionsCatalogContext.Provider>
  );
}

function ExhibitionTabPanel({
  id,
  active,
  children,
}: {
  id: ExhibitionsTab;
  active: boolean;
  children: ReactNode;
}) {
  return (
    <div
      role="tabpanel"
      id={`exhibitions-panel-${id}`}
      aria-labelledby={`exhibitions-${id}`}
      hidden={!active}
    >
      {children}
    </div>
  );
}

function syncExhibitionsTabUrl(tab: ExhibitionsTab) {
  const href = exhibitionsTabHref(tab);
  const current = `${window.location.pathname}${window.location.search}`;
  if (current === href) {
    return;
  }
  const state = window.history.state as { __NA?: boolean } | null;
  if (!state?.__NA) {
    return;
  }
  window.history.replaceState(state, "", href);
}
