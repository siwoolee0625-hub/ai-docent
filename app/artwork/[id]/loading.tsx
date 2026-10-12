export default function ArtworkLoading() {
  return (
    <article className="pb-8">
      <header className="flex min-h-11 items-center px-5 py-2">
        <p className="text-xs tracking-wide text-muted-foreground">뒤로</p>
      </header>
      <div className="aspect-[4/5] w-full animate-pulse bg-[hsl(36_22%_92%)]" />
      <div className="px-5 pt-4" aria-hidden>
        <div className="h-6 w-2/3 animate-pulse bg-stone-200/45" />
        <div className="mt-2.5 h-3 w-1/3 animate-pulse bg-stone-200/35" />
        <div className="mt-4 grid grid-cols-[4.25rem_1fr] gap-x-3 gap-y-1.5">
          <div className="h-3 w-10 animate-pulse bg-stone-200/30" />
          <div className="h-3 w-2/3 animate-pulse bg-stone-200/30" />
          <div className="h-3 w-10 animate-pulse bg-stone-200/25" />
          <div className="h-3 w-1/2 animate-pulse bg-stone-200/25" />
        </div>
        <div className="mt-4 h-11 w-full animate-pulse bg-stone-200/30" />
      </div>
    </article>
  );
}
