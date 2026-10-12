"use client";

import { EditorialTabs } from "@/components/EditorialTabs";
import type { ExhibitionsTab } from "@/lib/exhibitions";

const TABS: { id: ExhibitionsTab; label: string }[] = [
  { id: "recommended", label: "추천" },
  { id: "current", label: "진행 중" },
  { id: "upcoming", label: "예정" },
  { id: "saved", label: "저장" },
];

export function ExhibitionsTabBar({
  value,
  onChange,
}: {
  value: ExhibitionsTab;
  onChange: (tab: ExhibitionsTab) => void;
}) {
  return (
    <EditorialTabs
      className="mt-4"
      tabs={TABS}
      value={value}
      onChange={onChange}
      idPrefix="exhibitions"
    />
  );
}
