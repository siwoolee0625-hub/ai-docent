// FROZEN WANTED DEMO — do not modify unless explicitly requested
import { ArtworkFillList } from "@/components/demo/ui/ArtworkFillList";
import {
  HomeFeedInlineError,
  HomeSectionHeading,
} from "@/components/HomeFeedSkeletons";
import { HomeSpotlightCard } from "@/components/demo/DemoHomeSpotlightCard";
import {
  loadHomeHighlightSection,
  loadHomeSpotlightArtwork,
} from "@/lib/home-data";
import { HOME_HIGHLIGHT_DISPLAY_LIMIT } from "@/lib/home-feed";
import { io } from "next/cache";

export async function HomeSpotlightFeed() {
  await io();
  const result = await loadHomeSpotlightArtwork();
  if (!result.ok) {
    return (
      <section className="px-5">
        <HomeFeedInlineError>{result.message}</HomeFeedInlineError>
      </section>
    );
  }

  if (!result.artwork) {
    return null;
  }

  return (
    <section className="px-5" aria-label="오늘의 작품">
      <HomeSpotlightCard artwork={result.artwork} />
    </section>
  );
}

export async function HomeRecommendationFeed() {
  await io();
  const result = await loadHomeHighlightSection();
  if (!result.ok || !result.highlight || result.highlight.items.length === 0) {
    return null;
  }

  const highlight = result.highlight;

  return (
    <ArtworkFillList
      items={highlight.items}
      limit={HOME_HIGHLIGHT_DISPLAY_LIMIT}
      variant="compact"
      showSave
      prefetch
      heading={
        <HomeSectionHeading
          title={highlight.title}
          href={highlight.href}
          linkLabel={highlight.linkLabel}
        />
      }
      sectionClassName="px-5"
      listClassName="mt-3.5 flex gap-3 overflow-x-auto pb-1 [scrollbar-width:none]"
    />
  );
}
