import {
  exhibitionDisplayDescription,
  formatKoreanLongDate,
  type Exhibition,
} from "@/lib/exhibition";
import {
  artistsMentionedInExhibitionTitle,
  koreanSubjectPhrase,
} from "@/lib/exhibition-title-artists";

export type ExhibitionIntro = {
  kind: "official" | "factual";
  text: string;
  sourceUrl: string | null;
};

export function buildExhibitionIntro(
  exhibition: Pick<
    Exhibition,
    | "title"
    | "venue"
    | "start_date"
    | "end_date"
    | "description"
    | "description_ko"
    | "description_source_url"
    | "official_url"
    | "artists"
  >,
): ExhibitionIntro {
  const official = exhibitionDisplayDescription(exhibition);
  const sourceUrl =
    exhibition.description_source_url?.trim() ||
    exhibition.official_url?.trim() ||
    null;

  if (official) {
    return {
      kind: "official",
      text: official,
      sourceUrl,
    };
  }

  return {
    kind: "factual",
    text: buildFactualOverview(exhibition),
    sourceUrl,
  };
}

function buildFactualOverview(
  exhibition: Pick<
    Exhibition,
    "title" | "venue" | "start_date" | "end_date" | "artists"
  >,
): string {
  const venue = exhibition.venue.trim();
  const sentences = [
    `${venue}에서 열리는 이 전시는 ${formatKoreanDateSpan(
      exhibition.start_date,
      exhibition.end_date,
    )} 진행됩니다.`,
  ];

  const officialArtists = exhibition.artists
    .map((artist) => artist.artist_name_ko?.trim() || artist.artist_name.trim())
    .filter(Boolean);
  if (officialArtists.length > 0) {
    sentences.push(
      `공식 자료에는 ${koreanSubjectPhrase(officialArtists)} 참여 작가로 기록되어 있습니다.`,
    );
  } else {
    const mentioned = artistsMentionedInExhibitionTitle(exhibition.title);
    if (mentioned.length > 0) {
      sentences.push(
        `전시명에는 ${koreanSubjectPhrase(mentioned)} 언급되어 있습니다.`,
      );
    }
  }

  return sentences.join(" ");
}

function formatKoreanDateSpan(start: string, end: string): string {
  const startText = formatKoreanLongDate(start);
  const endText = formatKoreanLongDate(end);
  const startYear = start.slice(0, 4);
  const endYear = end.slice(0, 4);
  if (startYear === endYear) {
    return `${startText}부터 ${endText.replace(/^\d{4}년\s/, "")}까지`;
  }
  return `${startText}부터 ${endText}까지`;
}
