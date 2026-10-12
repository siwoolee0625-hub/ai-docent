export function ExhibitionPanelLoading({
  label = "불러오는 중...",
}: {
  label?: string;
}) {
  return (
    <p
      className="mt-3.5 flex items-center gap-2 text-[13px] leading-relaxed text-muted-foreground"
      role="status"
    >
      <span
        className="inline-block h-3.5 w-3.5 shrink-0 animate-spin rounded-full border border-current border-t-transparent"
        aria-hidden
      />
      {label}
    </p>
  );
}

export function ExhibitionsCardSkeletons({
  className = "mt-3.5 space-y-2.5",
}: {
  className?: string;
}) {
  return (
    <div className={className} aria-hidden>
      <div className="museum-card min-h-[5.25rem] animate-pulse bg-stone-200/35" />
      <div className="museum-card min-h-[5.25rem] animate-pulse bg-stone-200/35" />
      <div className="museum-card min-h-[5.25rem] animate-pulse bg-stone-200/35" />
    </div>
  );
}

export function ExhibitionsTabSkeleton() {
  return (
    <div className="mt-4 flex h-11 border-b border-border/80" aria-hidden>
      <div className="flex-1 py-2.5 text-center text-[12px] text-foreground">
        추천
      </div>
      <div className="flex-1 py-2.5 text-center text-[12px] text-muted-foreground">
        진행 중
      </div>
      <div className="flex-1 py-2.5 text-center text-[12px] text-muted-foreground">
        예정
      </div>
      <div className="flex-1 py-2.5 text-center text-[12px] text-muted-foreground">
        저장
      </div>
    </div>
  );
}
