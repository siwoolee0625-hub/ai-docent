export default function VisitsLoading() {
  return (
    <div className="page-screen">
      <p className="text-[10px] tracking-[0.28em] text-muted-foreground">
        보관함
      </p>
      <h1 className="mt-1.5 type-page-title break-keep">
        나의 관람 기록
      </h1>
      <div className="mt-6 space-y-3" aria-hidden>
        <div className="h-[4.5rem] animate-pulse bg-stone-200/35" />
        <div className="h-[4.5rem] animate-pulse bg-stone-200/25" />
      </div>
    </div>
  );
}
