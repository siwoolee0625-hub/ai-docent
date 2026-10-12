import { artworkDisplayTitle, type Artwork } from "@/lib/artwork";
import {
  conciseHomeSpotlightTitle,
  homeSpotlightTitle,
  homeSpotlightTitleReview,
  homeSpotlightTitleState,
} from "@/lib/home-spotlight-title";

type TestResult = { name: string; ok: boolean; detail?: string };

const tests: TestResult[] = [];

function check(name: string, ok: boolean, detail?: string) {
  tests.push({ name, ok, detail });
  const mark = ok ? "ok" : "FAIL";
  console.log(`${mark}  ${name}${detail ? ` — ${detail}` : ""}`);
}

function artwork(
  partial: Partial<Artwork> & Pick<Artwork, "id" | "title">,
): Artwork {
  return {
    external_source: "met",
    external_id: partial.id,
    title_ko: null,
    artist: "Test Artist",
    artist_ko: null,
    year_text: null,
    movement: null,
    period: null,
    medium: null,
    museum: null,
    country: null,
    short_description: null,
    short_description_ko: null,
    historical_context: null,
    historical_context_ko: null,
    recommendation_text: null,
    recommendation_text_ko: null,
    image_url: null,
    source_url: null,
    is_public_domain: true,
    ...partial,
  };
}

const triumphTitle =
  "The Triumph of Fame; (reverse) Impresa of the Medici Family and Arms of the Medici and Tornabuoni Families";

const triumph = artwork({
  id: "5790df35-37fc-40e2-bff6-a9df3a93b527",
  title: triumphTitle,
});

check(
  "long reverse title uses the curated core name on the home card",
  homeSpotlightTitle(triumph) === "명성의 개선",
  homeSpotlightTitle(triumph),
);

check(
  "detail display title keeps the full original",
  artworkDisplayTitle(triumph) === triumphTitle,
);

check(
  "short stored Korean title is unchanged",
  homeSpotlightTitle(
    artwork({
      id: "short-ko",
      title: "The Basket of Apples",
      title_ko: "사과 바구니",
    }),
  ) === "사과 바구니",
);

check(
  "stored Korean title is preferred over a curated row",
  homeSpotlightTitle(
    artwork({
      id: "5790df35-37fc-40e2-bff6-a9df3a93b527",
      title: triumphTitle,
      title_ko: "명성의 승리와 가문 문장",
    }),
  ) === "명성의 승리와 가문 문장",
);

check(
  "series tail is omitted from the home title",
  homeSpotlightTitle(
    artwork({
      id: "iconography",
      title: "Self-Portrait, from The Iconography",
      title_ko: "자화상, 아이코노그래피에서",
    }),
  ) === "자화상",
);

check(
  "detail title keeps the series note",
  artworkDisplayTitle(
    artwork({
      id: "iconography",
      title: "Self-Portrait, from The Iconography",
      title_ko: "자화상, 아이코노그래피에서",
    }),
  ) === "자화상, 아이코노그래피에서",
);

check(
  "long descriptive title keeps the short name after the dash",
  conciseHomeSpotlightTitle(
    "매사추세츠 노샘프턴 홀요크산에서 본 전경, 폭풍우 이후—우각호",
  ) === "우각호",
);

check(
  "a year after a dash is not treated as the title",
  conciseHomeSpotlightTitle("그랑자트 섬의 일요일 오후—1884") ===
    "그랑자트 섬의 일요일 오후",
);

check(
  "mapped Korean title is reused without a new translation",
  homeSpotlightTitleState(
    artwork({
      id: "seurat-study",
      title: 'Study for "A Sunday on La Grande Jatte"',
    }),
  ).source === "stored" &&
    homeSpotlightTitle(
      artwork({
        id: "seurat-study",
        title: 'Study for "A Sunday on La Grande Jatte"',
      }),
    ) === "그랑자트 섬의 일요일 오후를 위한 습작",
);

const uncertain = artwork({
  id: "d95f633c-4066-4440-b6b5-778225374602",
  title: "Marie Emilie Coignet de Courson (1716–1806) with a Dog",
});

check(
  "uncertain personal name stays on the review list",
  homeSpotlightTitleState(uncertain).source === "review" &&
    homeSpotlightTitle(uncertain) === uncertain.title &&
    homeSpotlightTitleReview(uncertain)?.reason ===
      "인명 음역이 확정되지 않아 한국어 제목을 만들지 않음",
);

const stale = artwork({
  id: "1d7474d5-afbf-47ac-99a7-3222ce4a2bac",
  title: "Water Lily Pond, Morning",
});

check(
  "curated title is ignored when the catalog title changed",
  homeSpotlightTitleState(stale).source === "review" &&
    homeSpotlightTitle(stale) === "Water Lily Pond, Morning",
);

const failed = tests.filter((test) => !test.ok);
if (failed.length > 0) {
  process.exitCode = 1;
}
