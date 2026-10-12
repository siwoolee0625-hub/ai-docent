export default function ExhibitionDetailLoading() {
  return (
    <article className="px-5 pb-4 pt-2">
      <p className="py-1.5 text-xs tracking-wide text-muted-foreground">뒤로</p>
      <div className="mt-1.5 h-6 w-2/3 animate-pulse bg-stone-200/45" />
      <div className="mt-2.5 h-3 w-1/2 animate-pulse bg-stone-200/35" />
      <div className="mt-4 h-11 w-full animate-pulse bg-stone-200/30" />
      <div className="mt-3.5 space-y-2" aria-hidden>
        <div className="h-3.5 w-full animate-pulse bg-stone-200/30" />
        <div className="h-3.5 w-5/6 animate-pulse bg-stone-200/25" />
        <div className="h-3.5 w-2/3 animate-pulse bg-stone-200/20" />
      </div>
    </article>
  );
}
