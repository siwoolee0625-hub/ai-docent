"use client";

import { useOffline } from "next/offline";

export function OfflineNotice() {
  const isOffline = useOffline();

  if (!isOffline) {
    return null;
  }

  return (
    <div role="status" className="border-b border-border/70 px-5 py-2.5">
      <p className="text-[13px] leading-relaxed text-foreground/75">
        네트워크에 연결할 수 없어요. 연결을 확인한 뒤 다시 시도해 주세요.
      </p>
    </div>
  );
}
