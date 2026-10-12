const COMPAT_CHOSEONG = "ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ";
const COMPAT_JUNGSEONG = "ㅏㅐㅑㅒㅓㅔㅕㅖㅗㅘㅙㅚㅛㅜㅝㅞㅟㅠㅡㅢㅣ";
const COMPAT_JONGSEONG = "ㄱㄲㄳㄴㄵㄶㄷㄹㄺㄻㄼㄽㄾㄿㅀㅁㅂㅄㅅㅆㅇㅈㅊㅋㅌㅍㅎ";

const CHOSEONG_BASE = 0x1100;
const JUNGSEONG_BASE = 0x1161;
const JONGSEONG_BASE = 0x11a7;
const SYLLABLE_BASE = 0xac00;

export type TitleNormalization =
  | { ok: true; title: string }
  | { ok: false; reason: string };

export function normalizeExhibitionTitle(raw: string): TitleNormalization {
  const nfc = raw.normalize("NFC").replace(/\u00a0/g, " ").trim();
  if (!nfc) {
    return { ok: false, reason: "empty title" };
  }

  const composed = composeHangulSafely(nfc);
  if (!composed.ok) {
    return composed;
  }

  let title = composed.title
    .replace(/[《》〈〉「」『』]/g, "")
    .replace(/\s+/g, " ")
    .trim();

  title = stripTrailingDateRange(title);
  title = stripPosterSuffix(title);
  title = title.replace(/\s+/g, " ").trim();

  if (!title) {
    return { ok: false, reason: "title empty after normalization" };
  }

  if (hasUnresolvedJamo(title)) {
    return { ok: false, reason: "unresolved Hangul jamo" };
  }

  if (isDateOnlyTitle(title)) {
    return { ok: false, reason: "title is only a date range" };
  }

  if (looksLikeProseDump(title)) {
    return { ok: false, reason: "title looks like unparsed prose, not an exhibition name" };
  }

  if (/의\s*포스터입니다/.test(title) || /포스터입니다/.test(title)) {
    return { ok: false, reason: "title is a poster caption, not an exhibition name" };
  }

  return { ok: true, title };
}

export function stripDuplicatedVenueFragment(
  title: string,
  venue: string | null,
): string {
  const venueText = venue?.trim();
  if (!venueText || venueText.length < 4) {
    return title;
  }

  let next = title;
  const escaped = escapeRegExp(venueText);
  next = next.replace(new RegExp(`^${escaped}\\s*[:：|/·-]\\s*`, "i"), "");
  next = next.replace(new RegExp(`\\s*[:：|/·-]\\s*${escaped}$`, "i"), "");
  if (next.startsWith(venueText) && next.length > venueText.length + 2) {
    next = next.slice(venueText.length).replace(/^[\s:：|/·-]+/, "");
  }
  return next.replace(/\s+/g, " ").trim() || title;
}

function composeHangulSafely(value: string): TitleNormalization {
  const chars = [...value];
  const out: string[] = [];

  for (let index = 0; index < chars.length; index += 1) {
    const current = chars[index] ?? "";
    if (!isJamoChar(current)) {
      out.push(current);
      continue;
    }

    const choseong = choseongIndex(current);
    const jungseong = jungseongIndex(chars[index + 1] ?? "");
    if (choseong === null || jungseong === null) {
      return {
        ok: false,
        reason: "compatibility jamo could not be grouped into a syllable",
      };
    }

    let jongseong = 0;
    const batchimChar = chars[index + 2] ?? "";
    const afterBatchim = chars[index + 3] ?? "";
    if (
      isConsonantJamo(batchimChar) &&
      jungseongIndex(afterBatchim) === null
    ) {
      const batchim = jongseongIndex(batchimChar);
      if (batchim === null) {
        return {
          ok: false,
          reason: "compatibility jamo could not be grouped into a syllable",
        };
      }
      jongseong = batchim;
      index += 2;
    } else {
      index += 1;
    }

    out.push(
      String.fromCodePoint(
        SYLLABLE_BASE + (choseong * 21 + jungseong) * 28 + jongseong,
      ),
    );
  }

  return { ok: true, title: out.join("") };
}

function isJamoChar(char: string): boolean {
  if (!char) {
    return false;
  }
  const code = char.codePointAt(0) ?? 0;
  return (
    (code >= CHOSEONG_BASE && code <= 0x1112) ||
    (code >= JUNGSEONG_BASE && code <= 0x1175) ||
    (code >= 0x11a8 && code <= 0x11c2) ||
    (code >= 0x3131 && code <= 0x318e)
  );
}

function isConsonantJamo(char: string): boolean {
  return choseongIndex(char) !== null || jongseongIndex(char) !== null;
}

function choseongIndex(char: string): number | null {
  if (!char) {
    return null;
  }
  const code = char.codePointAt(0) ?? 0;
  if (code >= CHOSEONG_BASE && code <= 0x1112) {
    return code - CHOSEONG_BASE;
  }
  const index = COMPAT_CHOSEONG.indexOf(char);
  return index >= 0 ? index : null;
}

function jungseongIndex(char: string): number | null {
  if (!char) {
    return null;
  }
  const code = char.codePointAt(0) ?? 0;
  if (code >= JUNGSEONG_BASE && code <= 0x1175) {
    return code - JUNGSEONG_BASE;
  }
  const index = COMPAT_JUNGSEONG.indexOf(char);
  return index >= 0 ? index : null;
}

function jongseongIndex(char: string): number | null {
  if (!char) {
    return null;
  }
  const code = char.codePointAt(0) ?? 0;
  if (code >= 0x11a8 && code <= 0x11c2) {
    return code - JONGSEONG_BASE;
  }
  const index = COMPAT_JONGSEONG.indexOf(char);
  return index >= 0 ? index + 1 : null;
}

function hasUnresolvedJamo(value: string): boolean {
  return /[\u1100-\u11FF\u3131-\u318E\uA960-\uA97C\uD7B0-\uD7FF]/.test(value);
}

function stripTrailingDateRange(title: string): string {
  return title
    .replace(
      /\s*[:：|/]?\s*\d{4}\s*[./-]\s*\d{1,2}\s*[./-]\s*\d{1,2}\s*[~～–-]\s*\d{4}\s*[./-]\s*\d{1,2}\s*[./-]\s*\d{1,2}\.?$/,
      "",
    )
    .trim();
}

function stripPosterSuffix(title: string): string {
  return title.replace(/\s*의\s*포스터입니다\.?$/, "").trim();
}

function isDateOnlyTitle(title: string): boolean {
  return /^\d{4}\s*[./-]\s*\d{1,2}\s*[./-]\s*\d{1,2}(\s*[~～–-]\s*\d{4}\s*[./-]\s*\d{1,2}\s*[./-]\s*\d{1,2})?$/.test(
    title,
  );
}

function looksLikeProseDump(title: string): boolean {
  if (title.length > 90 && /다\.|요\.|습니다/.test(title)) {
    return true;
  }
  if (title.length > 140) {
    return true;
  }
  if (/작가\s*노트|나는 누구이며|살아\s*야할 이유/.test(title)) {
    return true;
  }
  return false;
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
