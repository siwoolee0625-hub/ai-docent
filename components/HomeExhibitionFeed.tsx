import { ExhibitionHomeCard } from "@/components/ExhibitionCard";
import {
  HomeFeedInlineError,
  HomeSectionHeading,
} from "@/components/HomeFeedSkeletons";
import { loadPersonalizedHomeExhibitions } from "@/lib/personalized-home-data";
import { io } from "next/cache";

export async function HomeExhibitionFeed() {
  await io();
  const result = await loadPersonalizedHomeExhibitions();
  if (!result.ok) {
    return (
      <section className="px-5">
        <HomeSectionHeading sans
          title="지금 볼 수 있는 전시"
          href="/exhibitions"
          linkLabel="더보기"
        />
        <HomeFeedInlineError>{result.message}</HomeFeedInlineError>
      </section>
    );
  }

  if (result.items.length === 0) {
    return null;
  }

  const artistConnected = result.items.some(
    (item) => item.personalized && item.reason?.includes("작품과 연결된 전시"),
  );

  return (
    <section className="px-5">
      <HomeSectionHeading sans
        title={artistConnected ? "관심 작가와 연결된 전시" : "지금 볼 수 있는 전시"}
        href="/exhibitions"
        linkLabel="더보기"
      />
      <ul className="mt-3.5 space-y-2.5">
        {result.items.map((item) => (
          <li key={item.exhibition.id}>
            <ExhibitionHomeCard
              exhibition={item.exhibition}
              reason={item.personalized ? item.reason : null}
            />
          </li>
        ))}
      </ul>
    </section>
  );
}
