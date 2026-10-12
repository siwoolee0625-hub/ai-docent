import { type Artwork } from "@/lib/artwork";
import { type Exhibition } from "@/lib/exhibition";
import { shareRequiresOsPermission } from "@/lib/device-permissions";
import {
  isShareCancellation,
  shareOrCopy,
} from "@/lib/native-share";
import {
  artworkSharePayload,
  artworkSharePreview,
  canonicalSharePath,
  canonicalShareUrl,
  exhibitionSharePayload,
  exhibitionSharePreview,
} from "@/lib/share";
import {
  getCanonicalShareOrigin,
  PRODUCTION_SITE_URL,
} from "@/lib/site-url";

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
    external_source: null,
    external_id: null,
    title_ko: null,
    artist: null,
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
    is_public_domain: null,
    ...partial,
  };
}

function exhibition(
  partial: Partial<Exhibition> & Pick<Exhibition, "id" | "title" | "venue">,
): Exhibition {
  return {
    external_source: null,
    external_id: null,
    city: null,
    address: null,
    start_date: "2026-09-01",
    end_date: "2026-11-30",
    description: null,
    description_ko: null,
    image_url: null,
    image_source_url: null,
    image_license: null,
    image_reuse_status: null,
    official_url: null,
    ticket_url: null,
    description_source_url: null,
    artists: [],
    tags: [],
    exhibitionWorks: [],
    ...partial,
  };
}

const ENV_KEYS = [
  "NEXT_PUBLIC_SITE_URL",
  "VERCEL_ENV",
  "VERCEL_URL",
  "VERCEL_PROJECT_PRODUCTION_URL",
  "NODE_ENV",
] as const;

function withEnv(
  overrides: Partial<Record<(typeof ENV_KEYS)[number], string | undefined>>,
  run: () => void,
) {
  const env = process.env as Record<string, string | undefined>;
  const previous: Record<string, string | undefined> = {};
  for (const key of ENV_KEYS) {
    previous[key] = env[key];
    delete env[key];
  }
  for (const [key, value] of Object.entries(overrides)) {
    if (value === undefined) {
      delete env[key];
    } else {
      env[key] = value;
    }
  }
  try {
    run();
  } finally {
    for (const key of ENV_KEYS) {
      if (previous[key] === undefined) {
        delete env[key];
      } else {
        env[key] = previous[key];
      }
    }
  }
}

const starryNight = artwork({
  id: "11111111-1111-4111-8111-111111111111",
  title: "The Starry Night",
  title_ko: "별이 빛나는 밤",
  artist: "Vincent van Gogh",
  artist_ko: "빈센트 반 고흐",
  short_description: "A night sky over a village.",
  short_description_ko: "마을 위로 펼쳐진 밤하늘.",
  recommendation_text: "저장한 인상주의 작품과 연결돼요",
  image_url: "https://example.com/starry-night.jpg",
});

const unknownArtistWork = artwork({
  id: "22222222-2222-4222-8222-222222222222",
  title: "Untitled Vessel",
  title_ko: "무제 토기",
  artist: "Unknown",
});

const goyaShow = exhibition({
  id: "33333333-3333-4333-8333-333333333333",
  title: "스페인의 거장 고야",
  venue: "예술의전당 한가람미술관",
  city: "서울",
  start_date: "2026-04-24",
  end_date: "2026-08-30",
  description_ko: "고야의 판화와 회화를 소개하는 전시입니다.",
});

check(
  "canonical path strips visit query",
  canonicalSharePath("/artwork/abc?visit=123") === "/artwork/abc",
);

check(
  "canonical path strips demo and auth query from absolute URL",
  canonicalSharePath(
    "https://ai-docent-git-feature-team.vercel.app/artwork/abc?demo=1&code=xyz",
  ) === "/artwork/abc",
);

check(
  "canonical URL never keeps query string",
  canonicalShareUrl(
    "/artwork/abc?visit=123#chat",
    "https://ai-docent-ten.vercel.app",
  ) === "https://ai-docent-ten.vercel.app/artwork/abc",
);

check(
  "canonical URL uses exhibition route without trailing slash noise",
  canonicalShareUrl(
    "/exhibitions/show-id/",
    "https://ai-docent-ten.vercel.app/",
  ) === "https://ai-docent-ten.vercel.app/exhibitions/show-id",
);

withEnv(
  {
    NEXT_PUBLIC_SITE_URL: "https://ai-docent-ten.vercel.app",
    NODE_ENV: "production",
    VERCEL_ENV: "production",
    VERCEL_URL: "ai-docent-git-preview-team.vercel.app",
  },
  () => {
    check(
      "share origin prefers NEXT_PUBLIC_SITE_URL in production",
      getCanonicalShareOrigin() === PRODUCTION_SITE_URL,
    );
  },
);

withEnv(
  {
    NEXT_PUBLIC_SITE_URL: "http://localhost:3000",
    NODE_ENV: "production",
    VERCEL_ENV: "production",
  },
  () => {
    check(
      "production share origin ignores localhost env",
      getCanonicalShareOrigin() === PRODUCTION_SITE_URL,
    );
  },
);

withEnv(
  {
    NEXT_PUBLIC_SITE_URL:
      "https://ai-docent-git-share-team.vercel.app",
    NODE_ENV: "production",
    VERCEL_ENV: "preview",
    VERCEL_URL: "ai-docent-git-share-team.vercel.app",
    VERCEL_PROJECT_PRODUCTION_URL: "ai-docent-ten.vercel.app",
  },
  () => {
    check(
      "preview deployment URL is not used for sharing",
      getCanonicalShareOrigin() === PRODUCTION_SITE_URL,
    );
  },
);

withEnv(
  {
    NODE_ENV: "development",
  },
  () => {
    check(
      "local development may share localhost",
      getCanonicalShareOrigin() === "http://localhost:3000",
    );
  },
);

const artworkShare = artworkSharePayload(
  starryNight,
  PRODUCTION_SITE_URL,
);
check(
  "artwork share title uses Korean title once",
  artworkShare.title === "별이 빛나는 밤 · AI Docent",
);
check(
  "artwork share text uses title and artist",
  artworkShare.text === "별이 빛나는 밤 — 빈센트 반 고흐",
);
check(
  "artwork share URL is canonical public artwork route",
  artworkShare.url ===
    `${PRODUCTION_SITE_URL}/artwork/${starryNight.id}`,
);
check(
  "artwork share payload excludes recommendation copy",
  !artworkShare.text.includes("저장한") &&
    !artworkShare.title.includes("저장한"),
);

const unknownShare = artworkSharePayload(
  unknownArtistWork,
  PRODUCTION_SITE_URL,
);
check(
  "unknown artist share text omits placeholder artist",
  unknownShare.text === "무제 토기" &&
    !unknownShare.text.includes("작가 미상") &&
    !unknownShare.text.includes("Unknown"),
);

const dirtyVisitShare = canonicalShareUrl(
  `/artwork/${starryNight.id}?visit=visit-99`,
  PRODUCTION_SITE_URL,
);
check(
  "visit context is stripped from shared artwork URL",
  dirtyVisitShare === `${PRODUCTION_SITE_URL}/artwork/${starryNight.id}`,
);

const exhibitionShare = exhibitionSharePayload(
  goyaShow,
  PRODUCTION_SITE_URL,
);
check(
  "exhibition share title uses exhibition name once",
  exhibitionShare.title === "스페인의 거장 고야 · AI Docent",
);
check(
  "exhibition share text uses venue and dates only",
  exhibitionShare.text ===
    "스페인의 거장 고야\n예술의전당 한가람미술관 · 서울 · 2026.04.24 – 2026.08.30",
);
check(
  "exhibition share URL is canonical public exhibition route",
  exhibitionShare.url ===
    `${PRODUCTION_SITE_URL}/exhibitions/${goyaShow.id}`,
);

const venueOnly = exhibitionSharePayload(
  exhibition({
    id: goyaShow.id,
    title: "장소만 있는 전시",
    venue: "리움미술관",
    city: null,
    start_date: "",
    end_date: "",
  }),
  PRODUCTION_SITE_URL,
);
check(
  "exhibition share omits missing date range",
  venueOnly.text === "장소만 있는 전시\n리움미술관",
);

const artworkPreview = artworkSharePreview(starryNight);
check(
  "artwork metadata title does not duplicate AI Docent",
  artworkPreview.title === "별이 빛나는 밤" &&
    !artworkPreview.title.includes("AI Docent"),
);
check(
  "artwork metadata prefers factual description",
  artworkPreview.description === "마을 위로 펼쳐진 밤하늘." &&
    !artworkPreview.description.includes("저장한"),
);
check(
  "artwork metadata can reuse an existing catalog image URL",
  artworkPreview.imageUrl === "https://example.com/starry-night.jpg",
);

const artworkFallbackPreview = artworkSharePreview(
  artwork({
    id: starryNight.id,
    title: "The Starry Night",
    title_ko: "별이 빛나는 밤",
    artist: "Vincent van Gogh",
    artist_ko: "빈센트 반 고흐",
  }),
);
check(
  "artwork metadata falls back to title and artist",
  artworkFallbackPreview.description ===
    "별이 빛나는 밤 — 빈센트 반 고흐",
);

const exhibitionPreview = exhibitionSharePreview(goyaShow);
check(
  "exhibition metadata title does not duplicate AI Docent",
  exhibitionPreview.title === "스페인의 거장 고야" &&
    !exhibitionPreview.title.includes("AI Docent"),
);
check(
  "exhibition metadata uses official factual description",
  exhibitionPreview.description ===
    "고야의 판화와 회화를 소개하는 전시입니다.",
);
check(
  "exhibition metadata omits poster when reuse is not allowed",
  exhibitionPreview.imageUrl === null,
);

const reusablePoster = exhibitionSharePreview(
  exhibition({
    ...goyaShow,
    image_url: "https://example.com/goya-poster.jpg",
    image_reuse_status: "kogl_type1",
  }),
);
check(
  "exhibition metadata reuses a KOGL poster",
  reusablePoster.imageUrl === "https://example.com/goya-poster.jpg",
);

const shareSample = {
  title: "별이 빛나는 밤 · AI Docent",
  text: "별이 빛나는 밤 — 빈센트 반 고흐",
  url: "https://ai-docent-ten.vercel.app/artwork/abc",
};

async function withNavigator<T>(
  value: object | undefined,
  run: () => Promise<T>,
): Promise<T> {
  const previous = Object.getOwnPropertyDescriptor(globalThis, "navigator");
  Object.defineProperty(globalThis, "navigator", {
    configurable: true,
    enumerable: true,
    writable: true,
    value,
  });
  try {
    return await run();
  } finally {
    if (previous) {
      Object.defineProperty(globalThis, "navigator", previous);
    } else {
      Reflect.deleteProperty(globalThis, "navigator");
    }
  }
}

async function runShareActionTests() {
  const abort = Object.assign(new Error("Share canceled"), {
    name: "AbortError",
  });
  check("AbortError is treated as share cancellation", isShareCancellation(abort));
  check(
    "Capacitor share dismissal is cancellation",
    isShareCancellation(
      Object.assign(new Error("Share canceled"), { name: "CapacitorException" }),
    ),
  );
  check(
    "unexpected errors are not treated as cancellation",
    !isShareCancellation(new Error("clipboard blocked")),
  );

  const seenShares: Array<{ title?: string; text?: string; url?: string }> = [];
  await withNavigator(
    {
      share: async (data: { title?: string; text?: string; url?: string }) => {
        seenShares.push(data);
      },
      canShare: () => false,
      clipboard: {
        writeText: async () => {
          throw new Error("copy should not run");
        },
      },
    },
    async () => {
      const artworkShared = await shareOrCopy(artworkShare);
      const exhibitionShared = await shareOrCopy(exhibitionShare);
      check(
        "navigator.share runs even when canShare is false",
        artworkShared === "shared" && exhibitionShared === "shared",
      );
    },
  );
  check(
    "artwork web share payload is title, artist text, and canonical URL",
    seenShares[0]?.title === artworkShare.title &&
      seenShares[0]?.text === artworkShare.text &&
      seenShares[0]?.url === artworkShare.url &&
      !seenShares[0]?.url.includes("?") &&
      !seenShares[0]?.text.includes("저장한"),
  );
  check(
    "exhibition web share payload is title, venue/date text, and canonical URL",
    seenShares[1]?.title === exhibitionShare.title &&
      seenShares[1]?.text === exhibitionShare.text &&
      seenShares[1]?.url === exhibitionShare.url &&
      !seenShares[1]?.url.includes("?"),
  );
  check(
    "share does not request an OS permission",
    !shareRequiresOsPermission() &&
      seenShares.every((data) => {
        const keys = Object.keys(data).sort();
        return (
          keys.length > 0 &&
          keys.every((key) => key === "text" || key === "title" || key === "url")
        );
      }),
  );

  await withNavigator(
    {
      share: async () => {
        throw abort;
      },
      canShare: () => false,
      clipboard: {
        writeText: async () => {
          throw new Error("copy should not run");
        },
      },
    },
    async () => {
      const cancelled = await shareOrCopy(shareSample);
      check("AbortError does not copy the URL", cancelled === "cancelled");
    },
  );

  let copiedUrl = "";
  await withNavigator(
    {
      share: async () => {
        throw new Error("share failed");
      },
      clipboard: {
        writeText: async (text: string) => {
          copiedUrl = text;
        },
      },
    },
    async () => {
      const copied = await shareOrCopy(artworkShare);
      check(
        "unexpected web share failure copies the artwork URL",
        copied === "copied" &&
          copiedUrl === artworkShare.url &&
          !copiedUrl.includes("?"),
      );
    },
  );

  copiedUrl = "";
  await withNavigator(
    {
      clipboard: {
        writeText: async (text: string) => {
          copiedUrl = text;
        },
      },
    },
    async () => {
      const copied = await shareOrCopy(shareSample);
      check(
        "missing navigator.share copies the URL",
        copied === "copied" && copiedUrl === shareSample.url,
      );
    },
  );

  await withNavigator(
    {
      clipboard: {
        writeText: async () => {
          throw new Error("clipboard blocked");
        },
      },
    },
    async () => {
      const manual = await shareOrCopy(shareSample);
      check("clipboard failure falls back to manual copy", manual === "manual");
    },
  );

  let webShareCalls = 0;
  const nativeCancelled = await shareOrCopy(shareSample, {
    isNativeApp: () => true,
    nativeShare: async () => {
      throw Object.assign(new Error("Share canceled"), {
        name: "CapacitorException",
      });
    },
    share: async () => {
      webShareCalls += 1;
    },
    copy: async () => {
      throw new Error("copy should not run");
    },
  });
  check(
    "dismissing the Capacitor sheet does not copy",
    nativeCancelled === "cancelled" && webShareCalls === 0,
  );

  webShareCalls = 0;
  const nativeShared = await shareOrCopy(shareSample, {
    isNativeApp: () => true,
    nativeShare: async (data) => {
      check(
        "Capacitor share receives the artwork payload",
        data.title === shareSample.title &&
          data.text === shareSample.text &&
          data.url === shareSample.url,
      );
      return "shared";
    },
    share: async () => {
      webShareCalls += 1;
    },
    copy: async () => {
      throw new Error("copy should not run");
    },
  });
  check(
    "Capacitor share does not fall through to the web sheet",
    nativeShared === "shared" && webShareCalls === 0,
  );

  const nativeMissing = await shareOrCopy(shareSample, {
    isNativeApp: () => true,
    nativeShare: async () => "unavailable",
    hasWebShare: () => true,
    share: async () => undefined,
    copy: async () => {
      throw new Error("copy should not run");
    },
  });
  check(
    "missing Capacitor plugin uses navigator.share",
    nativeMissing === "shared",
  );

  copiedUrl = "";
  const nativeFailed = await shareOrCopy(shareSample, {
    isNativeApp: () => true,
    nativeShare: async () => {
      throw new Error("share plugin crashed");
    },
    share: async () => {
      throw new Error("web share should not run");
    },
    copy: async (url) => {
      copiedUrl = url;
      return true;
    },
  });
  check(
    "unexpected Capacitor failure copies the URL",
    nativeFailed === "copied" && copiedUrl === shareSample.url,
  );
}

await runShareActionTests();

const failed = tests.filter((test) => !test.ok);
console.log("");
console.log(`${tests.length - failed.length}/${tests.length} passed`);
if (failed.length > 0) {
  process.exitCode = 1;
}
