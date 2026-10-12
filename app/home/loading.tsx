import { HomeActionGrid } from "@/components/HomeActions";
import {
  HomeArtworkRecommendationSkeleton,
  HomeSpotlightSkeleton,
} from "@/components/HomeFeedSkeletons";
import { PageHeader } from "@/components/PageHeader";

export default function HomeLoading() {
  return (
    <div className="flex min-w-0 flex-col gap-5 pb-4 pt-6">
      <PageHeader sans
        className="px-5 [&>p:last-child]:mt-2"
        eyebrow="AI DOCENT"
        title="오늘은 어떤 작품을 만나볼까요?"
        description="작품 탐색부터 취향에 맞는 추천까지 한곳에서."
      />
      <HomeSpotlightSkeleton />
      <HomeActionGrid />
      <HomeArtworkRecommendationSkeleton />
    </div>
  );
}
