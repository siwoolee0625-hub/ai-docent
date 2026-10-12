"use server";

import {
  queryExplorePage,
  type ExploreFilterState,
  type ExplorePageResult,
  EXPLORE_PAGE_SIZE,
} from "@/lib/explore-data";

export async function loadExplorePage(input: {
  query: string;
  museumScope: ExploreFilterState["museumScope"];
  museum: string;
  movement: string;
  period: string;
  offset?: number;
  limit?: number;
}): Promise<ExplorePageResult> {
  return queryExplorePage(
    {
      query: input.query,
      museumScope: input.museumScope,
      museum: input.museum,
      movement: input.movement,
      period: input.period,
    },
    input.offset ?? 0,
    input.limit ?? EXPLORE_PAGE_SIZE,
  );
}
