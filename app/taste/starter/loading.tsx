import { PageHeader } from "@/components/PageHeader";

export default function TasteStarterLoading() {
  return (
    <div className="page-screen">
      <PageHeader sans title="마음에 드는 작품을 골라보세요" />
      <div className="mt-5 grid grid-cols-2 gap-x-3 gap-y-5" aria-hidden>
        {Array.from({ length: 6 }, (_, index) => (
          <div key={index}>
            <div className="aspect-[3/4] animate-pulse bg-stone-200/40" />
            <div className="mt-2.5 h-3 w-3/4 animate-pulse bg-stone-200/35" />
            <div className="mt-2 h-2 w-1/2 animate-pulse bg-stone-200/30" />
          </div>
        ))}
      </div>
    </div>
  );
}
