import { normalizeMovementLabel } from "@/data/movement-normalization";
import {
  EMPTY_VISUAL_READING,
  type ArtworkIdentifyAnalysis,
  type NoMatchFollowUpExplanation,
  type NoMatchVisualExplanation,
} from "@/lib/artwork-identify-types";

export type VisibleFeatureRow = {
  label: string;
  value: string;
};

const COLOR_HINTS = /색|빛|톤|채색|blue|yellow|red|green|gold|dark|bright|color/i;
const COMPOSITION_HINTS = /구도|배치|화면|중앙|대칭|원근|전경|배경|composition/i;
const TECHNIQUE_HINTS = /붓|필치|질감|유화|수채|목판|표현|brush|impasto|texture/i;
const SUBJECT_HINTS = /인물|풍경|꽃|나무|바다|건물|동물|하늘|소재|figure|portrait|landscape/i;
const ALREADY_HEDGED =
  /(보여요|보입니다|듯해요|같아요|처럼|느껴져요|추정돼요|추정됩니다|유사한 표현|유사한 특징)/;

export function visibleFeatureRows(
  analysis: ArtworkIdentifyAnalysis,
): VisibleFeatureRow[] {
  const reading = {
    ...EMPTY_VISUAL_READING,
    ...analysis.visualReading,
  };
  const leftover = [...(analysis.visualFeatures ?? [])];
  const rows: VisibleFeatureRow[] = [];

  pushRow(rows, "주요 색감", reading.colors, leftover, COLOR_HINTS, "observation");
  pushRow(rows, "구도", reading.composition, leftover, COMPOSITION_HINTS, "observation");
  pushRow(
    rows,
    "표현 방식",
    reading.technique,
    leftover,
    TECHNIQUE_HINTS,
    "technique",
  );
  pushRow(rows, "보이는 소재", reading.subjects, leftover, SUBJECT_HINTS, "observation");

  const artistic =
    reading.artisticTraits ||
    movementObservation(analysis.possibleMovement, reading.colors) ||
    takeMatchingFeature(leftover, /주의|양식|사조|impression|baroque|cubism/i);
  pushRow(rows, "추정 가능한 미술적 특징 / 화풍", artistic, leftover, null, "style");

  if (rows.length === 0) {
    for (const feature of leftover.slice(0, 5)) {
      rows.push({
        label: "보이는 특징",
        value: hedgeObservation(feature),
      });
    }
  }

  return rows;
}

export function hedgeObservation(value: string): string {
  return hedgeText(value, "observation");
}

function movementObservation(
  value: string | null,
  colors: string | null,
): string | null {
  const trimmed = value?.trim();
  if (!trimmed) {
    return null;
  }
  const label = normalizeMovementLabel(trimmed) ?? trimmed;
  if (/빛|색/.test(colors ?? "")) {
    return `${label}에서 자주 보이는 빛과 색의 표현과 유사한 특징이 보여요.`;
  }
  return `${label}에서 자주 보이는 표현과 유사한 특징이 보여요.`;
}

function pushRow(
  rows: VisibleFeatureRow[],
  label: string,
  explicit: string | null,
  leftover: string[],
  hints: RegExp | null,
  kind: HedgeKind,
) {
  const value = explicit?.trim() || (hints ? takeMatchingFeature(leftover, hints) : null);
  if (!value) {
    return;
  }
  rows.push({ label, value: hedgeText(value, kind) });
}

function takeMatchingFeature(features: string[], hints: RegExp): string | null {
  const index = features.findIndex((feature) => hints.test(feature));
  if (index < 0) {
    return null;
  }
  const [matched] = features.splice(index, 1);
  return matched ?? null;
}

type HedgeKind = "observation" | "technique" | "style";

function hedgeText(value: string, kind: HedgeKind): string {
  const rewritten = rewriteAssertiveClaim(value);
  const trimmed = rewritten.trim().replace(/[.。]+$/u, "");
  if (!trimmed) {
    return "";
  }
  if (ALREADY_HEDGED.test(trimmed)) {
    return trimmed;
  }
  if (kind === "technique") {
    return `${trimmed}와 유사한 표현이 보여요`;
  }
  if (kind === "style") {
    return `${trimmed}의 특징이 보여요`;
  }
  return `${trimmed}처럼 보여요`;
}

function rewriteAssertiveClaim(value: string): string {
  const trimmed = value.trim();
  const exact = trimmed.match(/^이 작품은\s+(.+?)입니다\.?$/);
  if (exact?.[1]) {
    return exact[1];
  }
  return trimmed.replace(/^이 작품은\s+/, "");
}

export const NO_MATCH_VISUAL_SECTION_LABELS: Record<
  keyof NoMatchVisualExplanation,
  string
> = {
  scene: "장면과 구도",
  color: "색감과 빛",
  brushwork: "붓질과 표현 방식",
  features: "눈여겨볼 특징",
  similarStyle: "비슷한 화풍",
  viewing: "감상 포인트",
};

export const NO_MATCH_FOLLOWUP_SECTION_LABELS: Record<
  keyof NoMatchFollowUpExplanation,
  string
> = {
  understanding: "작품 이해하기",
  artistTraits: "작가의 특징",
  viewingPoints: "이 작품에서 볼 포인트",
  relatedWorks: "함께 보면 좋은 작품과 화풍",
};

const NO_MATCH_VISUAL_SECTION_KEYS: Array<keyof NoMatchVisualExplanation> = [
  "scene",
  "color",
  "brushwork",
  "features",
  "similarStyle",
  "viewing",
];

const NO_MATCH_FOLLOWUP_SECTION_KEYS: Array<keyof NoMatchFollowUpExplanation> = [
  "understanding",
  "artistTraits",
  "viewingPoints",
  "relatedWorks",
];

const MOVEMENT_SIMILAR_ARTISTS: Array<{
  pattern: RegExp;
  movement: string;
  artists: [string, string, string];
}> = [
  {
    pattern: /인상주의|impressionism/i,
    movement: "인상주의",
    artists: ["클로드 모네", "알프레드 시슬레", "카미유 피사로"],
  },
  {
    pattern: /후기인상|post-impression/i,
    movement: "후기인상주의",
    artists: ["빈센트 반 고흐", "폴 세잔", "폴 고갱"],
  },
  {
    pattern: /표현주의|expressionism/i,
    movement: "표현주의",
    artists: ["에드바르 뭉크", "에밀 놀데", "에곤 실레"],
  },
  {
    pattern: /입체주의|cubism/i,
    movement: "입체주의",
    artists: ["파블로 피카소", "조르주 브라크", "후안 그리스"],
  },
  {
    pattern: /사실주의|realism/i,
    movement: "사실주의",
    artists: ["귀스타브 쿠르베", "장프랑수아 밀레", "일리야 레핀"],
  },
  {
    pattern: /바로크|baroque/i,
    movement: "바로크",
    artists: ["카라바조", "렘브란트", "페테르 파울 루벤스"],
  },
  {
    pattern: /낭만주의|romantic/i,
    movement: "낭만주의",
    artists: ["외젠 들라크루아", "카스파르 다비트 프리드리히", "윌리엄 터너"],
  },
];

export function noMatchVisualSectionRows(
  explanation: NoMatchVisualExplanation,
): VisibleFeatureRow[] {
  return NO_MATCH_VISUAL_SECTION_KEYS.map((key) => ({
    label: NO_MATCH_VISUAL_SECTION_LABELS[key],
    value: explanation[key].trim(),
  })).filter((row) => row.value.length > 0);
}

export function noMatchFollowUpSectionRows(
  explanation: NoMatchFollowUpExplanation,
): VisibleFeatureRow[] {
  return NO_MATCH_FOLLOWUP_SECTION_KEYS.map((key) => ({
    label: NO_MATCH_FOLLOWUP_SECTION_LABELS[key],
    value: explanation[key].trim(),
  })).filter((row) => row.value.length > 0);
}

export function formatNoMatchExplanationSummary(
  rows: VisibleFeatureRow[],
): string {
  return rows.map((row) => `${row.label}: ${row.value}`).join(" ");
}

export function formatUserProvidedLine(
  artist: string | null | undefined,
  title: string | null | undefined,
): string | null {
  const parts = [artist?.trim(), title?.trim()].filter(
    (value): value is string => Boolean(value),
  );
  return parts.length > 0 ? parts.join(" · ") : null;
}

export function buildNoMatchVisualFallback(
  analysis: ArtworkIdentifyAnalysis,
): NoMatchVisualExplanation {
  const reading = {
    ...EMPTY_VISUAL_READING,
    ...analysis.visualReading,
  };
  const visual = analysis.objectVisual;
  const isObject = Boolean(visual);
  const subjects =
    firstPresent(
      reading.subjects,
      visual?.objectCategory,
      analysis.visualFeatures[0],
    ) ?? "여러 시각 요소";
  const composition =
    firstPresent(
      reading.composition,
      joinPresent(visual?.bodyShape, visual?.neckShape, visual?.rimShape),
    ) ?? "시선이 화면 안에서 자연스럽게 이어지는 편이에요";
  const colors =
    firstPresent(reading.colors, visual?.dominantColor) ??
    "여러 색이 함께 놓인 편";
  const technique =
    firstPresent(
      reading.technique,
      joinPresent(visual?.material, visual?.surface),
    ) ?? "손맛이 드러나는 표현";
  const feature =
    firstPresent(
      reading.artisticTraits,
      analysis.visualFeatures[0],
      visual?.visibleMotifs?.[0],
    ) ?? "색과 형태의 균형";

  return {
    scene: isObject
      ? `화면의 중심에는 ${subjects}의 실루엣이 먼저 들어와요. ${ensureClause(composition)}특정 장식만을 강조하기보다 전체 형태와 비율을 한눈에 읽게 하는 구도처럼 보여요.`
      : `화면의 중심에는 ${subjects}가 펼쳐져 있고, ${ensureClause(composition)}가까운 요소와 먼 요소가 층처럼 나뉘면서 시선이 자연스럽게 화면 안쪽으로 이동하게 돼요. 특정 대상을 강하게 강조하기보다 전체적인 분위기를 보여주는 데 초점이 맞춰진 것처럼 보여요.`,
    color: `색감은 ${ensureClause(colors)}강한 명암 대비보다는 화면 전체에 퍼지는 빛과 색의 관계에 눈이 가요. 색을 정확히 재현하기보다 지금 사진에서 느껴지는 색의 온도와 밝기를 표현한 인상처럼 보여요.`,
    brushwork: isObject
      ? `표면은 ${ensureClause(technique)}가까이에서 보면 질감과 윤기가 더 분명해지고, 조금 떨어져 보면 형태와 색이 하나의 대상으로 합쳐져요. 세부를 또렷이 설명하기보다 만져질 듯한 느낌을 남기는 쪽에 가까워 보여요.`
      : `표현 방식은 ${ensureClause(technique)}가까이에서는 각각의 흔적이 보이지만, 조금 떨어져 보면 여러 색이 합쳐지면서 하나의 장면으로 인식돼요. 세부 형태를 또렷하게 묘사하기보다는 느낌을 쌓아 올리는 쪽에 가까워 보여요.`,
    features: `지금 사진에서 특히 눈여겨볼 점은 ${ensureClause(feature)}화면에서 가장 밝거나 가장 복잡한 지점을 먼저 찾아보면, 나머지 요소가 그 지점을 어떻게 받쳐 주는지가 더 잘 보여요. 가장자리와 중심의 밀도 차이를 비교해 보면 작품의 리듬도 함께 읽혀요.`,
    similarStyle: similarStyleFallback(analysis),
    viewing:
      "처음에는 한 걸음 물러나 전체 구도와 큰 색의 덩어리를 먼저 보세요. 그다음에는 가까이 다가가 붓질이나 색이 맞닿는 자리를 천천히 살펴보면 사진에서 보이는 결이 더 분명해져요. 마지막으로 다시 거리를 두고 전체 인상을 비교하면, 처음 본 분위기와 세부에서 느낀 점이 어떻게 이어지는지 확인할 수 있어요.",
  };
}

function similarStyleFallback(analysis: ArtworkIdentifyAnalysis): string {
  const movementText =
    analysis.possibleMovement?.trim() ||
    analysis.visualReading.artisticTraits?.trim() ||
    "";
  const match = MOVEMENT_SIMILAR_ARTISTS.find((item) =>
    item.pattern.test(movementText),
  );
  if (match) {
    const [first, second, third] = match.artists;
    return `전체적으로는 ${match.movement} 회화에서 자주 나타나는 특징과 시각적으로 유사해 보여요. ${first}처럼 빛과 색의 변화에 집중한 작품이나, ${second}처럼 비슷한 분위기를 밝은 시선으로 다룬 작품들과 비교해볼 수 있어요. ${third}의 작품들처럼 일상적인 장면을 차분한 리듬으로 바라보는 방식과도 닮은 점이 있을 수 있어요. 다만 이는 시각적 유사일 뿐, 이 사진 속 작품을 그 작가의 작품으로 본 것은 아니에요.`;
  }

  const label = normalizeMovementLabel(movementText) ?? movementText;
  if (label) {
    return `${label}에서 자주 보이는 표현과 시각적으로 닮은 점이 있어요. 비슷한 색감과 구도를 쓰는 작품들과 나란히 보면 사진 속 분위기를 더 분명하게 느낄 수 있어요. 이는 화풍의 인상일 뿐, 특정 작가나 작품으로 식별한 결과는 아니에요.`;
  }

  return "지금 사진만으로는 특정 사조로 단정하기는 어려워요. 비슷한 색감과 구도를 가진 작품들과 비교해 보면 사진에서 보이는 분위기를 더 잘 가늠할 수 있어요. 이는 시각적 비교를 위한 힌트일 뿐, 작가나 작품명을 알아낸 것은 아니에요.";
}

function firstPresent(
  ...values: Array<string | null | undefined>
): string | null {
  for (const value of values) {
    const trimmed = value?.trim();
    if (trimmed) {
      return stripVisualPeriod(trimmed);
    }
  }
  return null;
}

function joinPresent(
  ...values: Array<string | null | undefined>
): string | null {
  const parts = values
    .map((value) => value?.trim())
    .filter((value): value is string => Boolean(value));
  return parts.length > 0 ? parts.join(" · ") : null;
}

function ensureClause(value: string): string {
  const trimmed = stripVisualPeriod(value);
  if (!trimmed) {
    return "";
  }
  if (/[.。!?]$/u.test(trimmed)) {
    return `${trimmed} `;
  }
  if (/(요|다)$/u.test(trimmed)) {
    return `${trimmed}. `;
  }
  return `${trimmed}처럼 보여요. `;
}

function stripVisualPeriod(value: string): string {
  return value.trim().replace(/[.。]+$/u, "");
}
