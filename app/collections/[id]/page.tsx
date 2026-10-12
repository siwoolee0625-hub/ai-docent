import { CollectionDetailView } from "@/components/CollectionDetailView";
import { DemoCollectionDetailView } from "@/components/demo/DemoCollectionDetailView";
import { DemoScreen } from "@/components/demo/DemoScreen";
import { UUID_PATTERN } from "@/lib/artwork";
import Link from "next/link";
import { Suspense } from "react";

type CollectionPageProps = {
  params: Promise<{ id: string }>;
};

export default function CollectionDetailPage({ params }: CollectionPageProps) {
  return (
    <Suspense fallback={<CollectionLoading />}>
      <CollectionFromParams params={params} />
    </Suspense>
  );
}

async function CollectionFromParams({ params }: CollectionPageProps) {
  const { id } = await params;

  if (!UUID_PATTERN.test(id)) {
    return (
      <div className="page-screen">
        <Link
          href="/collections"
          className="app-back-control text-xs tracking-wide text-muted-foreground hover:text-foreground"
        >
          뒤로
        </Link>
        <h1 className="mt-4 type-page-title break-keep">
          컬렉션
        </h1>
        <p className="mt-3.5 text-[13px] leading-relaxed text-muted-foreground">
          이 컬렉션을 찾을 수 없거나 볼 수 없어요.
        </p>
      </div>
    );
  }

  return (
    <DemoScreen
      demo={<DemoCollectionDetailView collectionId={id} />}
      app={<CollectionDetailView collectionId={id} />}
    />
  );
}

function CollectionLoading() {
  return (
    <div className="page-screen">
      <p className="text-xs tracking-wide text-muted-foreground">뒤로</p>
      <div className="mt-4 grid grid-cols-2 gap-x-3 gap-y-5">
        <div className="aspect-[3/4] animate-pulse bg-[hsl(36_22%_92%)]" />
        <div className="aspect-[3/4] animate-pulse bg-[hsl(36_22%_92%)]" />
      </div>
    </div>
  );
}
