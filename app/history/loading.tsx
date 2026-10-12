import { PageHeader } from "@/components/PageHeader";

export default function HistoryLoading() {
  return (
    <div className="page-screen">
      <PageHeader sans title="최근 본 작품" />
      <div className="mt-5 grid grid-cols-2 gap-x-3 gap-y-5" aria-hidden>
        {Array.from({ length: 4 }, (_, index) => (
          <div key={index} className="animate-pulse">
            <div className="aspect-[3/4] bg-[hsl(36_22%_92%)]" />
            <div className="mt-2.5 h-3 w-3/4 rounded-sm bg-stone-200/50" />
            <div className="mt-2 h-2 w-1/2 rounded-sm bg-stone-200/40" />
          </div>
        ))}
      </div>
    </div>
  );
}
