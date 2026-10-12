const NAME_SEPARATOR = /[·ㆍ×&,]/;
const KOREAN_NAME_GROUP =
  /[가-힣]{2,4}(?:\s*[·ㆍ×&,]\s*[가-힣]{2,4})+/g;
const WESTERN_NAME_GROUP =
  /[A-Za-z][A-Za-z.'-]*(?:\s+[A-Za-z][A-Za-z.'-]*)+(?:\s*[·ㆍ×&,]\s*[A-Za-z][A-Za-z.'-]*(?:\s+[A-Za-z][A-Za-z.'-]*)+)+/g;
const MAX_TITLE_ARTISTS = 6;

const GENERIC_NAME_BLOCKLIST = new Set([
  "기획전",
  "특별전",
  "개인전",
  "회고전",
  "상설전",
  "주제전",
  "기념전",
  "초대전",
  "교류전",
  "단체전",
  "순회전",
  "전시",
  "시리즈",
  "프로젝트",
  "컬렉션",
  "소장품",
  "미술관",
  "박물관",
  "갤러리",
  "mmca",
  "lg",
  "oled",
  "k-아트",
  "아트",
]);

export function artistsMentionedInExhibitionTitle(title: string): string[] {
  const text = title.normalize("NFC").replace(/\u00a0/g, " ").trim();
  if (!text || !NAME_SEPARATOR.test(text)) {
    return [];
  }

  const korean = uniqueNameGroups(text.match(KOREAN_NAME_GROUP) ?? []);
  if (korean.length === 1) {
    return parseNameGroup(korean[0] ?? "");
  }
  if (korean.length > 1) {
    return [];
  }

  const western = uniqueNameGroups(text.match(WESTERN_NAME_GROUP) ?? []);
  if (western.length === 1) {
    return parseNameGroup(western[0] ?? "");
  }

  return [];
}

export function joinKoreanNameList(names: string[]): string {
  if (names.length === 0) {
    return "";
  }
  if (names.length === 1) {
    return names[0] ?? "";
  }
  if (names.length === 2) {
    const first = names[0] ?? "";
    const second = names[1] ?? "";
    return `${first}${hasBatchim(first) ? "과" : "와"} ${second}`;
  }
  return names.join(", ");
}

export function koreanSubjectPhrase(names: string[]): string {
  const joined = joinKoreanNameList(names);
  if (!joined) {
    return "";
  }
  const last = names[names.length - 1] ?? "";
  return `${joined}${hasBatchim(last) ? "이" : "가"}`;
}

function parseNameGroup(group: string): string[] {
  const names = group
    .split(NAME_SEPARATOR)
    .map((part) => part.trim())
    .filter(Boolean);

  if (names.length < 2 || names.length > MAX_TITLE_ARTISTS) {
    return [];
  }

  if (!names.every(looksLikePersonName)) {
    return [];
  }

  return names;
}

export function looksLikePersonName(value: string): boolean {
  const name = value.trim();
  if (!name || GENERIC_NAME_BLOCKLIST.has(name.toLowerCase())) {
    return false;
  }
  if (/\d/.test(name)) {
    return false;
  }
  if (/미술관|박물관|갤러리|센터|전당|시리즈|프로젝트|컬렉션|거장/.test(name)) {
    return false;
  }
  if (/[의를은는을와과도만]$/.test(name)) {
    return false;
  }
  if (/^[가-힣]{2,4}$/.test(name)) {
    return true;
  }
  const hangulParts = name.split(/\s+/);
  if (
    hangulParts.length === 2 &&
    hangulParts.every(
      (part) =>
        /^[가-힣]{2,4}$/.test(part) &&
        !/[의를은는을와과도만]$/.test(part),
    )
  ) {
    return true;
  }
  return (
    /^[A-Za-z][A-Za-z.'-]*(?:\s+[A-Za-z][A-Za-z.'-]*)+$/.test(name) &&
    name.length <= 40
  );
}

function uniqueNameGroups(matches: string[]): string[] {
  const seen = new Set<string>();
  const groups: string[] = [];
  for (const match of matches) {
    const key = match.replace(/\s+/g, "");
    if (seen.has(key)) {
      continue;
    }
    seen.add(key);
    groups.push(match);
  }
  return groups;
}

function hasBatchim(value: string): boolean {
  const chars = [...value.trim()];
  const last = chars[chars.length - 1];
  if (!last) {
    return false;
  }
  const code = last.codePointAt(0);
  if (code == null || code < 0xac00 || code > 0xd7a3) {
    return false;
  }
  return (code - 0xac00) % 28 !== 0;
}
