// FROZEN WANTED DEMO — do not modify unless explicitly requested
import { ExhibitionHomeCard } from "@/components/demo/ui/ExhibitionCard";
import {
  HomeFeedInlineError,
  HomeSectionHeading,
} from "@/components/HomeFeedSkeletons";
import { loadHomeFavorites } from "@/lib/home-data";
import { HOME_EXHIBITION_DISPLAY_LIMIT } from "@/lib/home-feed";
import { pickHomeExhibitions } from "@/lib/exhibition-recommendations";
import type { Artwork } from "@/lib/artwork";
import type { Exhibition } from "@/lib/exhibition";
import {
  EXHIBITIONS_UNAVAILABLE_MESSAGE,
  ExhibitionStoreError,
  listHomeExhibitions,
} from "@/lib/supabase-exhibitions";
import { partitionExhibitions } from "@/lib/exhibitions";
import { io } from "next/cache";

export async function HomeExhibitionFeed() {
  await io();
  let exhibitions: Exhibition[];
  let favorites: Artwork[];
  try {
    [exhibitions, favorites] = await Promise.all([
      listHomeExhibitions(),
      loadHomeFavorites(),
    ]);
  } catch (error) {
    const message =
      error instanceof ExhibitionStoreError
        ? error.message
        : EXHIBITIONS_UNAVAILABLE_MESSAGE;
    return (
      <section className="px-5">
        <HomeSectionHeading
          title="지금 볼 수 있는 전시"
          href="/exhibitions"
          linkLabel="더보기 →"
        />
        <HomeFeedInlineError>{message}</HomeFeedInlineError>
      </section>
    );
  }
  const items = pickHomeExhibitions(favorites, exhibitions, {
    limit: HOME_EXHIBITION_DISPLAY_LIMIT,
  });
  const fallback =
    items.length > 0
      ? items
      : partitionExhibitions(exhibitions).current
          .slice(0, HOME_EXHIBITION_DISPLAY_LIMIT)
          .map((exhibition) => ({
            exhibition,
            reason: null,
            personalized: false,
          }));

  if (fallback.length === 0) {
    return null;
  }

  const personalized = fallback.some((item) => item.personalized);

  return (
    <section className="px-5">
      <HomeSectionHeading
        title={personalized ? "취향에 맞는 전시" : "지금 볼 수 있는 전시"}
        href="/exhibitions"
        linkLabel="더보기 →"
      />
      <ul className="mt-3.5 space-y-2.5">
        {fallback.map((item) => (
          <li key={item.exhibition.id}>
            <ExhibitionHomeCard exhibition={item.exhibition} />
          </li>
        ))}
      </ul>
    </section>
  );
}
