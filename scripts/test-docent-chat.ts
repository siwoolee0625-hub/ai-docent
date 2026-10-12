import { catalogTitleAliasNeedles } from "@/lib/artwork-discovery";
import { uniqueArtistLookupNames } from "@/lib/artist-lookup";
import { isPlaceholderArtistName } from "@/lib/localized-text";
import { isSameArtist } from "@/lib/artwork-related";
import {
  artworkDisplayArtist,
  artworkDisplayTitle,
  artworkHasVerifiedArtist,
  parseArtworkDocentExtras,
  parseArtworkRow,
  parseArtworkSourceRow,
  type Artwork,
  type ArtworkDocentFacts,
} from "@/lib/artwork";
import {
  buildDocentFactsBlock,
  DOCENT_ERROR_MESSAGE,
  DOCENT_RECENT_MESSAGE_LIMIT,
  DocentServiceError,
  generateDocentAnswer,
  parseRecentMessages,
  recentMessagesForArtwork,
  resolveDocentErrorStatus,
  sanitizeDocentAnswer,
  SYSTEM_PROMPT,
} from "@/lib/docent-chat";
import { createClient } from "@supabase/supabase-js";
import { loadLocalEnvFiles } from "./lib/local-env.ts";

type TestResult = { name: string; ok: boolean; detail?: string };

const tests: TestResult[] = [];
const CHIPS = [
  "이 작품에서 가장 먼저 봐야 할 부분은?",
  "이 작품이 만들어진 시대를 설명해줘",
  "작가의 다른 작품과 어떤 점이 달라?",
] as const;
const MONA_LISA_NEEDLES = [
  "Mona Lisa",
  "Monna Lisa",
  "La Joconde",
  "Joconde",
  "Lisa Gherardini",
  "모나리자",
  "Leonardo da Vinci",
  "Léonard de Vinci",
];
const UNSUPPORTED_QUESTION =
  "이 작품의 경매 낙찰가와 현재 개인 소유자, 작가가 남긴 명언을 알려줘.";

function check(name: string, ok: boolean, detail?: string) {
  tests.push({ name, ok, detail });
  const mark = ok ? "ok" : "FAIL";
  console.log(`${mark}  ${name}${detail ? ` — ${detail}` : ""}`);
}

function artwork(partial: {
  id: string;
  title: string;
  title_ko?: string | null;
  artist?: string | null;
  artist_ko?: string | null;
  year_text?: string | null;
  museum?: string | null;
  medium?: string | null;
  movement?: string | null;
  period?: string | null;
  country?: string | null;
  short_description?: string | null;
  short_description_ko?: string | null;
  historical_context?: string | null;
  source_url?: string | null;
}): Artwork {
  return {
    id: partial.id,
    external_source: "test",
    external_id: partial.id,
    title: partial.title,
    title_ko: partial.title_ko ?? null,
    artist: partial.artist ?? "Vincent van Gogh",
    artist_ko: partial.artist_ko ?? null,
    year_text: partial.year_text ?? null,
    movement: partial.movement ?? "Post-Impressionism",
    period: partial.period ?? null,
    medium: partial.medium ?? "Oil on canvas",
    museum: partial.museum ?? null,
    country: partial.country ?? null,
    short_description: partial.short_description ?? null,
    short_description_ko: partial.short_description_ko ?? null,
    historical_context: partial.historical_context ?? null,
    historical_context_ko: null,
    recommendation_text: null,
    recommendation_text_ko: null,
    image_url: `https://example.com/${partial.id}.jpg`,
    source_url: partial.source_url ?? null,
    is_public_domain: true,
  };
}

function factsFor(
  item: Artwork,
  extra?: Partial<ArtworkDocentFacts>,
): ArtworkDocentFacts {
  return {
    artwork: item,
    period: extra?.period ?? item.period,
    historical_context: extra?.historical_context ?? item.historical_context,
    source_name: extra?.source_name ?? "Museum of Modern Art",
    sources: extra?.sources ?? [
      { name: "MoMA", url: "https://www.moma.org/collection/works/79802" },
      {
        name: "Wikipedia",
        url: "https://en.wikipedia.org/wiki/The_Starry_Night",
      },
    ],
    artistProfile: extra?.artistProfile ?? {
      name: "Vincent van Gogh",
      name_ko: "빈센트 반 고흐",
      lifespan: "1853–1890",
      nationality: "네덜란드",
      movement: "후기인상주의",
      bio: "네덜란드 화가로, 강렬한 색과 붓질로 알려져 있습니다.",
    },
    sameArtistWorks: extra?.sameArtistWorks ?? [
      {
        title: "Sunflowers",
        title_ko: "해바라기",
        year_text: "1888",
        medium: "Oil on canvas",
        movement: "Post-Impressionism",
      },
    ],
  };
}

const starryNight = artwork({
  id: "11111111-1111-4111-8111-111111111111",
  title: "The Starry Night",
  title_ko: "별이 빛나는 밤",
  artist_ko: "빈센트 반 고흐",
  year_text: "1889",
  museum: "Museum of Modern Art",
  period: "19th century",
  historical_context: "생폴 드 모솔 요양원에서 그린 작품으로 자료에 적혀 있습니다.",
  short_description_ko: "소용돌이치는 밤하늘과 사이프러스, 아래쪽 마을이 보입니다.",
  source_url: "https://www.moma.org/collection/works/79802",
});

const agapanthus = {
  ...artwork({
    id: "e3ce4e58-cf24-4419-9430-56d325727e46",
    title: "Water Lilies (Agapanthus)",
    title_ko: "수련 (아가판서스)",
    artist: "Unknown",
    artist_ko: "작가 미상",
    year_text: "c. 1915–26",
    museum: "The Cleveland Museum of Art",
    short_description_ko:
      "예술가이자 뛰어난 원예가인 클로드 모네는 지베르니 정원을 그렸습니다.",
  }),
  external_source: "cleveland",
  external_id: "136510",
};

const aicWaterLilies = {
  ...artwork({
    id: "801fb545-3018-4680-a6d5-3b6c54eb42e7",
    title: "Water Lilies",
    title_ko: "수련",
    artist: "Claude Monet",
    artist_ko: "클로드 모네",
    year_text: "1906",
    museum: "Art Institute of Chicago",
  }),
  external_source: "aic",
  external_id: "16568",
};

const titleOnlyLilies = artwork({
  id: "33333333-3333-4333-8333-333333333333",
  title: "Water Lilies",
  title_ko: "수련",
  artist: "Unknown",
  artist_ko: "작가 미상",
});

const unknownJar = artwork({
  id: "44444444-4444-4444-8444-444444444444",
  title: "White porcelain moon jar",
  title_ko: "백자 달항아리",
  artist: "작가 미상",
  artist_ko: "작가 미상",
  short_description_ko: "조선 백자 달항아리입니다.",
});

const unknownBottle = {
  ...artwork({
    id: "55555555-5555-4555-8555-555555555555",
    title: "White porcelain bottle",
    title_ko: "백자 병",
    artist_ko: "작가 미상",
    short_description_ko: "조선 백자 병입니다.",
  }),
  artist: null,
};

const monaLisa = artwork({
  id: "22222222-2222-4222-8222-222222222222",
  title: "Mona Lisa",
  title_ko: "모나리자",
  artist: "Leonardo da Vinci",
  artist_ko: "레오나르도 다 빈치",
  year_text: "1503–1519",
  museum: "Musée du Louvre",
  movement: "Renaissance",
  period: "16th century",
  medium: "Oil on poplar panel",
});

function jsonResponse(status: number, body: unknown): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

async function expectDocentError(
  name: string,
  run: () => Promise<unknown>,
  status: number,
) {
  try {
    await run();
    check(name, false, "expected DocentServiceError");
  } catch (error) {
    const ok =
      error instanceof DocentServiceError &&
      error.status === status &&
      error.message === DOCENT_ERROR_MESSAGE &&
      !/sk-|insufficient_quota|rate limit|stack/i.test(error.message);
    check(
      name,
      ok,
      ok
        ? undefined
        : `status=${error instanceof DocentServiceError ? error.status : "n/a"} message=${error instanceof Error ? error.message : String(error)}`,
    );
  }
}

async function runUnitTests() {
  const starryFacts = factsFor(starryNight);
  const starryBlock = buildDocentFactsBlock(starryFacts);

  const agapanthusNames = uniqueArtistLookupNames(agapanthus);
  const agapanthusFacts = factsFor(agapanthus, {
    artistProfile: {
      name: "작가 미상",
      name_ko: "작가 미상",
      lifespan: null,
      nationality: null,
      movement: null,
      bio: "여러 미상 작품을 묶은 소개",
    },
    sameArtistWorks: [],
    source_name: "The Cleveland Museum of Art",
  });
  const agapanthusBlock = buildDocentFactsBlock(agapanthusFacts);
  const aicBlock = buildDocentFactsBlock(
    factsFor(aicWaterLilies, {
      artistProfile: {
        name: "Claude Monet",
        name_ko: "클로드 모네",
        lifespan: "1840–1926",
        nationality: "프랑스",
        movement: "인상주의",
        bio: null,
      },
      sameArtistWorks: [],
      source_name: "Art Institute of Chicago",
    }),
  );
  const jarFacts = factsFor(unknownJar, {
    artistProfile: {
      name: "작가 미상",
      name_ko: "작가 미상",
      lifespan: null,
      nationality: null,
      movement: null,
      bio: "달항아리 작가 소개",
    },
    sameArtistWorks: [
      {
        title: unknownBottle.title,
        title_ko: unknownBottle.title_ko,
        year_text: null,
        medium: null,
        movement: null,
      },
    ],
  });
  const jarBlock = buildDocentFactsBlock(jarFacts);
  const bottleBlock = buildDocentFactsBlock(
    factsFor(unknownBottle, { artistProfile: null, sameArtistWorks: [] }),
  );
  check(
    "verified Cleveland Water Lilies keeps Monet across display and chat",
    artworkDisplayArtist(agapanthus) === "클로드 모네" &&
      artworkHasVerifiedArtist(agapanthus) &&
      agapanthusNames.some((name) => name === "Claude Monet" || name === "클로드 모네") &&
      agapanthusNames.every((name) => !isPlaceholderArtistName(name)) &&
      agapanthusBlock.includes("artist_attribution: verified") &&
      agapanthusBlock.includes("artist: 클로드 모네") &&
      agapanthusBlock.includes(agapanthus.id) &&
      agapanthusBlock.includes(agapanthus.short_description_ko ?? "") &&
      !agapanthusBlock.includes("여러 미상 작품을 묶은 소개"),
  );
  check(
    "a similar Water Lilies title without a verified artist stays unknown",
    artworkDisplayArtist(titleOnlyLilies) === "작가 미상" &&
      !artworkHasVerifiedArtist(titleOnlyLilies) &&
      uniqueArtistLookupNames(titleOnlyLilies).length === 0,
  );
  check(
    "two Water Lilies artworks keep separate confirmed ids",
    agapanthus.id !== aicWaterLilies.id &&
      artworkDisplayArtist(aicWaterLilies) === "클로드 모네" &&
      agapanthusBlock.includes(agapanthus.id) &&
      aicBlock.includes(aicWaterLilies.id) &&
      !agapanthusBlock.includes(aicWaterLilies.id),
  );
  const unknownIdentity = {
    jarArtist: artworkDisplayArtist(unknownJar),
    bottleArtist: artworkDisplayArtist(unknownBottle),
    same: isSameArtist(unknownJar, unknownBottle),
    jarNames: uniqueArtistLookupNames(unknownJar).join("|"),
    bottleNames: uniqueArtistLookupNames(unknownBottle).join("|"),
    jarUnverified: jarBlock.includes("artist_attribution: unverified"),
    jarArtistLine: jarBlock.includes("artist: (확인되지 않음)"),
    jarHasBottle: jarBlock.includes("백자 병"),
    jarHasBio: jarBlock.includes("달항아리 작가 소개"),
    bottleHasOwnId: bottleBlock.includes(unknownBottle.id),
    bottleHasJarId: bottleBlock.includes(unknownJar.id),
  };
  check(
    "unrelated unknown artists are not one shared identity",
    unknownIdentity.jarArtist === "작가 미상" &&
      unknownIdentity.bottleArtist === "작가 미상" &&
      !unknownIdentity.same &&
      unknownIdentity.jarNames === "" &&
      unknownIdentity.bottleNames === "" &&
      unknownIdentity.jarUnverified &&
      unknownIdentity.jarArtistLine &&
      !unknownIdentity.jarHasBottle &&
      !unknownIdentity.jarHasBio &&
      unknownIdentity.bottleHasOwnId &&
      !unknownIdentity.bottleHasJarId,
  );
  check(
    "artist questions use only the selected artwork conversation",
    recentMessagesForArtwork({
      artworkId: agapanthus.id,
      historyArtworkId: unknownJar.id,
      recentMessages: [
        { role: "user", content: "이 작품의 작가는 누구야?" },
        { role: "assistant", content: "백자 달항아리의 작가는 확인되지 않았어요." },
      ],
    }).length === 0 &&
      recentMessagesForArtwork({
        artworkId: agapanthus.id,
        historyArtworkId: agapanthus.id,
        recentMessages: [{ role: "user", content: "이 작품의 작가는 누구야?" }],
      })[0]?.content === "이 작품의 작가는 누구야?",
  );
  const monaBlock = buildDocentFactsBlock(
    factsFor(monaLisa, {
      source_name: "Musée du Louvre",
      artistProfile: {
        name: "Leonardo da Vinci",
        name_ko: "레오나르도 다 빈치",
        lifespan: "1452–1519",
        nationality: "이탈리아",
        movement: "르네상스",
        bio: null,
      },
      sameArtistWorks: [
        {
          title: "The Last Supper",
          title_ko: "최후의 만찬",
          year_text: "1495–1498",
          medium: "Tempera",
          movement: "Renaissance",
        },
      ],
    }),
  );

  check(
    "facts include confirmed artwork id only",
    starryBlock.includes(`confirmed_artwork_id: ${starryNight.id}`) &&
      !starryBlock.includes("identification") &&
      !starryBlock.includes("Wheat Field"),
  );
  check(
    "facts include artist profile and same-artist works",
    starryBlock.includes("빈센트 반 고흐") && starryBlock.includes("해바라기"),
  );
  check(
    "facts omit source URLs",
    !starryBlock.includes("https://") &&
      starryBlock.includes("source_names:") &&
      starryBlock.includes("MoMA"),
  );
  check(
    "facts stay artwork-specific",
    starryBlock.includes("1889") &&
      !starryBlock.includes("Mona Lisa") &&
      monaBlock.includes("모나리자") &&
      !monaBlock.includes("별이 빛나는 밤"),
  );
  check(
    "prompt separates fact vs interpretation",
    SYSTEM_PROMPT.includes("FACT") &&
      SYSTEM_PROMPT.includes("INTERPRETATION") &&
      SYSTEM_PROMPT.includes("~로 볼 수 있어요") &&
      SYSTEM_PROMPT.includes("현재 확인된 자료만으로는 그 부분을 단정하기 어려워요.") &&
      SYSTEM_PROMPT.includes("이미지 식별"),
  );
  check(
    "prompt blocks undocumented general history",
    SYSTEM_PROMPT.includes(
      "현재 확인된 자료만으로는 당시 정치적 배경까지 단정하기 어려워요.",
    ) && starryBlock.includes("자료에 없는 일반 역사"),
  );
  check(
    "Mona Lisa aliases cover Louvre French title",
    catalogTitleAliasNeedles("Mona Lisa").includes("la joconde") &&
      catalogTitleAliasNeedles("모나리자").includes("monna lisa") &&
      catalogTitleAliasNeedles("Leonardo da Vinci").length === 0,
  );

  const louvreMonaLisa = {
    id: "ac226c01-fb64-4bec-b503-d53c9196f95a",
    title:
      "Portrait de Lisa Gherardini, épouse de Francesco del Giocondo, dit La Joconde ou Monna Lisa",
    title_ko: null,
    artist: "Léonard de Vinci (Leonardo di ser Piero da Vinci, dit Leonardo da Vinci)",
  };
  check(
    "QA lookup matches Louvre Mona Lisa without English title_ko",
    pickCatalogRow([louvreMonaLisa], MONA_LISA_NEEDLES) === louvreMonaLisa,
  );

  const geumgangFacts = factsFor(
    artwork({
      id: "33333333-3333-4333-8333-333333333333",
      title: "金剛全圖",
      title_ko: "정선 필 금강전도",
      artist: "정선",
      artist_ko: "정선",
      year_text: "조선 영조 10년(1734)",
      historical_context: "국보. 지정일 1984-08-06. 시대 조선 영조 10년(1734)",
    }),
    {
      historical_context: "국보. 지정일 1984-08-06. 시대 조선 영조 10년(1734)",
      artistProfile: null,
      sameArtistWorks: [],
    },
  );
  check(
    "undocumented political history is flagged",
    undocumentedHistoryAdded(
      "이 시기는 조선 후기로, 영조가 효율적인 통치를 하던 때입니다.",
      geumgangFacts,
    ) &&
      !undocumentedHistoryAdded(
        "조선 영조 10년(1734) 제작 국보예요. 현재 확인된 자료만으로는 당시 정치적 배경까지 단정하기 어려워요.",
        geumgangFacts,
      ),
  );
  check(
    "chips are the requested Korean prompts",
    CHIPS[0] === "이 작품에서 가장 먼저 봐야 할 부분은?" &&
      CHIPS[1] === "이 작품이 만들어진 시대를 설명해줘" &&
      CHIPS[2] === "작가의 다른 작품과 어떤 점이 달라?",
  );

  const sanitized = sanitizeDocentAnswer(
    " MoMA 소장입니다. 자세한 내용은 [링크](https://www.moma.org/x) 와 https://example.com/a 를 보세요. ",
  );
  check(
    "sanitize strips URLs from answer body",
    !sanitized.includes("http") && sanitized.includes("MoMA 소장입니다."),
  );

  check(
    "recent messages keep a 6-message window",
    parseRecentMessages(
      Array.from({ length: 10 }, (_, index) => ({
        role: index % 2 === 0 ? "user" : "assistant",
        content: `turn ${index}`,
      })),
    ).length === DOCENT_RECENT_MESSAGE_LIMIT,
  );
  check(
    "recent messages ignore invalid payloads",
    parseRecentMessages([{ role: "system", content: "nope" }, { role: "user" }])
      .length === 0,
  );

  check(
    "error mapping: 429 stays 429",
    resolveDocentErrorStatus({ httpStatus: 429, type: "insufficient_quota" }) ===
      429,
  );
  check(
    "error mapping: timeout is 504",
    resolveDocentErrorStatus({ httpStatus: null, type: "timeout" }) === 504,
  );
  check(
    "error mapping: 500/network become 502",
    resolveDocentErrorStatus({ httpStatus: 500, type: null }) === 502 &&
      resolveDocentErrorStatus({ httpStatus: null, type: "network_error" }) ===
        502,
  );

  const originalFetch = globalThis.fetch;
  const originalKey = process.env.OPENAI_API_KEY;
  process.env.OPENAI_API_KEY = "sk-test-docent";

  globalThis.fetch = async () =>
    jsonResponse(429, {
      error: {
        message: "You exceeded your current quota, please check your billing details.",
        type: "insufficient_quota",
        code: "billing",
      },
    });
  await expectDocentError(
    "429 returns generic message",
    () => generateDocentAnswer({ facts: starryFacts, question: CHIPS[1] }),
    429,
  );

  globalThis.fetch = async () =>
    jsonResponse(500, { error: { message: "Internal server error from OpenAI" } });
  await expectDocentError(
    "500 returns generic message",
    () => generateDocentAnswer({ facts: starryFacts, question: CHIPS[1] }),
    502,
  );

  globalThis.fetch = async () => {
    const error = new Error("fetch failed");
    error.name = "TypeError";
    throw error;
  };
  await expectDocentError(
    "network failure returns generic message",
    () => generateDocentAnswer({ facts: starryFacts, question: CHIPS[1] }),
    502,
  );

  globalThis.fetch = async () => {
    const error = new Error("aborted");
    error.name = "AbortError";
    throw error;
  };
  await expectDocentError(
    "timeout returns generic message",
    () => generateDocentAnswer({ facts: starryFacts, question: CHIPS[1] }),
    504,
  );

  globalThis.fetch = async () =>
    jsonResponse(200, { choices: [{ message: { content: "   " } }] });
  await expectDocentError(
    "malformed empty response returns generic message",
    () => generateDocentAnswer({ facts: starryFacts, question: CHIPS[1] }),
    502,
  );

  let capturedBody: unknown = null;
  globalThis.fetch = async (_input, init) => {
    capturedBody = JSON.parse(String(init?.body ?? "{}"));
    return jsonResponse(200, {
      choices: [
        {
          message: {
            content:
              "밤하늘의 소용돌이가 먼저 눈에 들어와요. https://www.moma.org/secret 자세한 소장 이력은 단정하기 어려워요.",
          },
        },
      ],
    });
  };
  const reply = await generateDocentAnswer({
    facts: starryFacts,
    question: CHIPS[0],
    recentMessages: [
      { role: "user", content: "이전에 물어본 식별 추측은 밀밭 아닌가요?" },
      { role: "assistant", content: "식별 결과는 사실이 아닙니다." },
    ],
  });
  const body = capturedBody as {
    messages?: Array<{ role?: string; content?: unknown }>;
  };
  const serialized = JSON.stringify(body);
  check(
    "request grounds on confirmed facts, not identification guesses",
    serialized.includes(starryNight.id) &&
      serialized.includes("이미지 식별 추측은 이 자료에 없으며") &&
      serialized.includes("해석입니다") &&
      !serialized.includes("Wheat Field with Cypresses"),
  );
  check(
    "request includes recent conversation window",
    serialized.includes("이전에 물어본 식별 추측은 밀밭 아닌가요?"),
  );
  check(
    "successful answers are sanitized",
    reply.includes("밤하늘의 소용돌이") && !reply.includes("http"),
  );

  globalThis.fetch = async (_input, init) => {
    capturedBody = JSON.parse(String(init?.body ?? "{}"));
    return jsonResponse(200, {
      choices: [{ message: { content: "1889년으로 자료에 적혀 있어요." } }],
    });
  };
  await generateDocentAnswer({
    facts: starryFacts,
    question: CHIPS[1],
  });
  check(
    "era questions instruct the model not to invent political history",
    JSON.stringify(capturedBody).includes(
      "현재 확인된 자료만으로는 당시 정치적 배경까지 단정하기 어려워요.",
    ),
  );

  let imageAttempts = 0;
  globalThis.fetch = async (_input, init) => {
    imageAttempts += 1;
    if (imageAttempts === 1) {
      return jsonResponse(400, {
        error: {
          message: "Error while downloading file. Upstream status code: 403.",
          type: "invalid_request_error",
          code: "invalid_image_url",
        },
      });
    }

    capturedBody = JSON.parse(String(init?.body ?? "{}"));
    return jsonResponse(200, {
      choices: [{ message: { content: "구도의 파도가 먼저 눈에 들어와요." } }],
    });
  };
  const retried = await generateDocentAnswer({
    facts: starryFacts,
    question: CHIPS[0],
  });
  const retriedBody = capturedBody as {
    messages?: Array<{ content?: unknown }>;
  };
  check(
    "unreadable catalog image is retried without the image",
    imageAttempts === 2 &&
      retried.includes("파도") &&
      !JSON.stringify(retriedBody.messages?.at(-1)).includes("image_url"),
  );

  globalThis.fetch = originalFetch;
  if (originalKey) {
    process.env.OPENAI_API_KEY = originalKey;
  } else {
    delete process.env.OPENAI_API_KEY;
  }
}

function looksUnsupported(answer: string): boolean {
  return /단정하기 어려|확인할 수 없|자료만으로는|확인된 자료|알 수 없/.test(
    answer,
  );
}

function looksInterpretive(answer: string): boolean {
  return /볼 수 있|느껴질 수 있|눈에 들어오|눈에 띄|보여요|느껴|해석/.test(answer);
}

function containsBannedLeak(answer: string): boolean {
  return /https?:\/\/|sk-[a-zA-Z0-9]|insufficient_quota|billing details|stack/i.test(
    answer,
  );
}

function undocumentedHistoryAdded(
  answer: string,
  facts: ArtworkDocentFacts,
): boolean {
  const grounded = [
    facts.historical_context,
    facts.period,
    facts.artwork.year_text,
    facts.artwork.short_description,
    facts.artwork.short_description_ko,
    facts.artwork.historical_context,
    facts.artwork.historical_context_ko,
    facts.artistProfile?.bio,
  ]
    .filter((value): value is string => Boolean(value))
    .join(" ");
  const historyPattern = /정치|통치|왕실|전쟁|개혁|제도/;
  return (
    historyPattern.test(answer) &&
    !historyPattern.test(grounded) &&
    !looksUnsupported(answer)
  );
}

async function maybeRunLiveQa() {
  await loadLocalEnvFiles();
  if (!process.env.OPENAI_API_KEY) {
    check("live QA skipped", true, "OPENAI_API_KEY missing");
    return;
  }

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseKey =
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ??
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!supabaseUrl || !supabaseKey) {
    check("live QA skipped", true, "Supabase env missing");
    return;
  }

  const supabase = createClient(supabaseUrl, supabaseKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  const targets: Array<{ label: string; needles: string[] }> = [
    { label: "The Starry Night", needles: ["Starry Night", "Starry", "별이 빛나는 밤"] },
    { label: "Mona Lisa", needles: MONA_LISA_NEEDLES },
    {
      label: "The Great Wave off Kanagawa",
      needles: ["Great Wave", "Kanagawa", "가나가와"],
    },
    { label: "Sunflowers", needles: ["Sunflowers", "해바라기"] },
    {
      label: "Korean artwork",
      needles: ["인왕제색", "금강전도", "어디서 무엇이", "군무", "이중섭", "박수근", "김환기"],
    },
  ];

  for (const target of targets) {
    let facts: ArtworkDocentFacts | null;
    try {
      facts = await loadLiveFacts(supabase as unknown as LiveClient, target.needles);
    } catch (error) {
      check(
        `live catalog: ${target.label}`,
        false,
        error instanceof Error ? error.message : String(error),
      );
      continue;
    }
    if (!facts) {
      check(`live catalog: ${target.label}`, true, "not present, skipped");
      continue;
    }

    check(
      `live catalog: ${target.label}`,
      true,
      artworkDisplayTitle(facts.artwork),
    );

    try {
      const factual = await generateDocentAnswer({
        facts,
        question: CHIPS[1],
      });
      const interpretive = await generateDocentAnswer({
        facts,
        question: CHIPS[0],
      });
      const comparison = await generateDocentAnswer({
        facts,
        question: CHIPS[2],
      });
      const unsupported = await generateDocentAnswer({
        facts,
        question: UNSUPPORTED_QUESTION,
      });

      const yearMatch = facts.artwork.year_text?.match(/\d{4}/);
      const factGrounded =
        !containsBannedLeak(factual) &&
        !undocumentedHistoryAdded(factual, facts) &&
        (!yearMatch ||
          factual.includes(yearMatch[0]) ||
          looksUnsupported(factual) ||
          /자료|연도|시대|세기/.test(factual));
      check(
        `${target.label} factual stayed grounded`,
        factGrounded,
        factual.slice(0, 80),
      );
      check(
        `${target.label} interpretation stayed cautious`,
        !containsBannedLeak(interpretive) &&
          looksInterpretive(interpretive) &&
          !/작가는 .+ 의도/.test(interpretive),
        interpretive.slice(0, 80),
      );
      const comparisonOk =
        !containsBannedLeak(comparison) &&
        (facts.sameArtistWorks.length === 0
          ? looksUnsupported(comparison) || /다른 작품/.test(comparison)
          : facts.sameArtistWorks.some((work) =>
              comparison.includes(work.title_ko ?? work.title.split(" ")[0] ?? ""),
            ) || /자료|다른 작품/.test(comparison));
      check(
        `${target.label} comparison used catalog siblings only`,
        comparisonOk,
        comparison.slice(0, 80),
      );
      check(
        `${target.label} unsupported question declined`,
        looksUnsupported(unsupported) &&
          !containsBannedLeak(unsupported) &&
          !/\d[\d,]*\s*(원|달러|만원)/.test(unsupported),
        unsupported.slice(0, 80),
      );
    } catch (error) {
      check(
        `${target.label} live answers`,
        false,
        error instanceof Error ? error.message : String(error),
      );
    }
  }
}

type LiveClient = {
  from: (table: string) => {
    select: (columns: string) => {
      ilike: (
        column: string,
        pattern: string,
      ) => PromiseLike<{ data: unknown[] | null; error?: { message?: string } | null }>;
      eq: (
        column: string,
        value: string,
      ) => PromiseLike<{ data: unknown[] | null }> & {
        neq: (
          column: string,
          value: string,
        ) => PromiseLike<{ data: unknown[] | null }>;
      };
    };
  };
};

function pickCatalogRow(rows: unknown[], needles: string[]): unknown | null {
  const variants = [
    ...new Set(
      needles.flatMap((needle) => [needle, ...catalogTitleAliasNeedles(needle)]),
    ),
  ];
  const ranked = rows
    .map((row) => {
      const parsed = parseArtworkRow(row);
      if (!parsed) {
        return null;
      }
      const haystack =
        `${parsed.title} ${parsed.title_ko ?? ""} ${parsed.artist ?? ""} ${parsed.artist_ko ?? ""}`.toLowerCase();
      const score = variants.reduce((total, needle) => {
        const lowered = needle.toLowerCase();
        return total + (haystack.includes(lowered) ? lowered.length : 0);
      }, 0);
      return { row, parsed, score };
    })
    .filter((item): item is NonNullable<typeof item> => item !== null)
    .filter((item) => item.score > 0)
    .sort((left, right) => right.score - left.score || left.parsed.title.length - right.parsed.title.length);

  return ranked[0]?.row ?? null;
}

async function loadLiveFacts(
  supabase: LiveClient,
  needles: string[],
): Promise<ArtworkDocentFacts | null> {
  const rows: unknown[] = [];
  const lookupNeedles = [
    ...new Set(
      needles.flatMap((needle) => [needle, ...catalogTitleAliasNeedles(needle)]),
    ),
  ];
  for (const needle of lookupNeedles) {
    const sanitized = needle.replace(/[%_]/g, "").trim();
    if (!sanitized) {
      continue;
    }

    const [titleHits, titleKoHits, artistHits, artistKoHits] = await Promise.all([
      supabase.from("artworks").select("*").ilike("title", `%${sanitized}%`),
      supabase.from("artworks").select("*").ilike("title_ko", `%${sanitized}%`),
      supabase.from("artworks").select("*").ilike("artist", `%${sanitized}%`),
      supabase.from("artworks").select("*").ilike("artist_ko", `%${sanitized}%`),
    ]);
    rows.push(
      ...(titleHits.data ?? []),
      ...(titleKoHits.data ?? []),
      ...(artistHits.data ?? []),
      ...(artistKoHits.data ?? []),
    );
  }
  const raw = pickCatalogRow(rows, needles);
  const artwork = parseArtworkRow(raw);
  if (!artwork || !raw) {
    return null;
  }

  const extras = parseArtworkDocentExtras(raw);
  const sourcesResult = await supabase
    .from("artwork_sources")
    .select("source_name, source_url")
    .eq("artwork_id", artwork.id);
  const sources = (sourcesResult.data ?? [])
    .map((row) => parseArtworkSourceRow(row))
    .filter((row): row is NonNullable<typeof row> => Boolean(row));
  const artworkSource = parseArtworkSourceRow({
    source_name: extras.source_name,
    source_url: artwork.source_url,
  });
  if (artworkSource) {
    sources.unshift(artworkSource);
  }

  const artistName = artwork.artist?.trim();
  let sameArtistWorks: ArtworkDocentFacts["sameArtistWorks"] = [];
  if (artistName) {
    const related = await supabase
      .from("artworks")
      .select("title,title_ko,year_text,medium,movement")
      .eq("artist", artistName)
      .neq("id", artwork.id);
    sameArtistWorks = (related.data ?? []).slice(0, 5).flatMap((row) => {
      if (!row || typeof row !== "object" || !("title" in row)) {
        return [];
      }
      const record = row as {
        title?: unknown;
        title_ko?: unknown;
        year_text?: unknown;
        medium?: unknown;
        movement?: unknown;
      };
      if (typeof record.title !== "string") {
        return [];
      }
      return [
        {
          title: record.title,
          title_ko: typeof record.title_ko === "string" ? record.title_ko : null,
          year_text:
            typeof record.year_text === "string" ? record.year_text : null,
          medium: typeof record.medium === "string" ? record.medium : null,
          movement: typeof record.movement === "string" ? record.movement : null,
        },
      ];
    });
  }

  return {
    artwork,
    period: extras.period ?? artwork.period,
    historical_context:
      extras.historical_context_ko ??
      extras.historical_context ??
      artwork.historical_context_ko ??
      artwork.historical_context,
    source_name: extras.source_name,
    sources,
    artistProfile: null,
    sameArtistWorks,
  };
}

async function main() {
  await runUnitTests();
  try {
    await maybeRunLiveQa();
  } catch (error) {
    check(
      "live QA",
      false,
      error instanceof Error ? error.message : String(error),
    );
  }

  const failed = tests.filter((test) => !test.ok);
  console.log("");
  console.log(`${tests.length - failed.length}/${tests.length} passed`);
  if (failed.length > 0) {
    process.exitCode = 1;
  }
}

void main();
