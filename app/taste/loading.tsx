import { PageHeader } from "@/components/PageHeader";

export default function TasteLoading() {
  return (
    <div className="page-screen">
      <PageHeader sans title="나의 미술 취향" />
      <div className="mt-4 space-y-3" aria-hidden>
        <div className="h-3.5 w-4/5 animate-pulse bg-stone-200/45" />
        <div className="h-3 w-1/3 animate-pulse bg-stone-200/35" />
        <div className="mt-6 h-4 w-24 animate-pulse bg-stone-200/30" />
        <div className="h-16 animate-pulse bg-stone-200/30" />
        <div className="h-16 animate-pulse bg-stone-200/25" />
      </div>
    </div>
  );
}
