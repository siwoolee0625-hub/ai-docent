import {
  RequestThrottle,
  USER_AGENT,
  formatError,
  nullableText,
  sleep,
  sqlLiteral,
  stripHtml,
  writeSeedFile,
} from "./artwork-import.ts";
import { xmlItemFields, xmlItems } from "./korean-xml.ts";
import { koreaTodayIso } from "../../lib/exhibitions.ts";

export type ExhibitionArtistSeed = {
  artist_name: string;
  artist_name_ko: string | null;
};

export type ExhibitionTagSeed = {
  movement: string | null;
  period: string | null;
  country: string | null;
};

export type ExhibitionSeedRow = {
  external_source: string;
  external_id: string;
  title: string;
  venue: string;
  city: string | null;
  address: string | null;
  start_date: string;
  end_date: string;
  description: string | null;
  image_url: string | null;
  official_url: string | null;
  ticket_url: string | null;
  artists: ExhibitionArtistSeed[];
  tags: ExhibitionTagSeed[];
};

export type SkippedExhibition = {
  identifier: string;
  reason: string;
};

const throttle = new RequestThrottle(400);
const TARGET_MAX = 100;
const CULTURE_PORTAL_CAP = 55;

const OFFICIAL_VENUES: Record<
  string,
  { venue: string; city: string; address: string }
> = {
  서울: {
    venue: "국립현대미술관 서울",
    city: "서울",
    address: "서울특별시 종로구 삼청로 30",
  },
  과천: {
    venue: "국립현대미술관 과천",
    city: "과천",
    address: "경기도 과천시 광명로 313",
  },
  덕수궁: {
    venue: "국립현대미술관 덕수궁",
    city: "서울",
    address: "서울특별시 중구 세종대로 99",
  },
  청주: {
    venue: "국립현대미술관 청주",
    city: "청주",
    address: "충청북도 청주시 청원구 상당로 314",
  },
};

export async function collectKoreanExhibitions(): Promise<{
  rows: ExhibitionSeedRow[];
  skipped: SkippedExhibition[];
  fetchedCount: number;
  duplicateCount: number;
}> {
  const skipped: SkippedExhibition[] = [];
  const existing = new Set<string>();
  const rows: ExhibitionSeedRow[] = [];
  let fetchedCount = 0;
  let duplicateCount = 0;

  const collectors = [
    collectMmcaExhibitions,
    collectSemaExhibitions,
    collectLeeumExhibitions,
    collectSacExhibitions,
    collectDdpExhibitions,
    collectCulturePortalExhibitions,
    collectCultureOpenApiExhibitions,
  ];

  for (const collect of collectors) {
    const result = await collect(skipped);
    fetchedCount += result.fetchedCount;
    for (const row of result.rows) {
      const key = `${row.external_source}:${row.external_id}`;
      const contentKey = [
        row.title.trim().toLowerCase().replace(/\s+/g, " "),
        row.start_date,
        row.end_date,
      ].join("|");
      if (existing.has(key) || existing.has(contentKey)) {
        duplicateCount += 1;
        continue;
      }
      if (!isActiveOnOrAfter(row, koreaTodayIso())) {
        skipped.push({
          identifier: key,
          reason: "already ended",
        });
        continue;
      }
      existing.add(key);
      existing.add(contentKey);
      rows.push(row);
      if (rows.length >= TARGET_MAX) {
        return { rows, skipped, fetchedCount, duplicateCount };
      }
    }
  }

  return { rows, skipped, fetchedCount, duplicateCount };
}

async function collectMmcaExhibitions(
  skipped: SkippedExhibition[],
): Promise<{ rows: ExhibitionSeedRow[]; fetchedCount: number }> {
  const rows: ExhibitionSeedRow[] = [];
  let fetchedCount = 0;

  for (const flag of ["1", "2"] as const) {
    for (let page = 1; page <= 4; page += 1) {
      const url =
        `https://www.mmca.go.kr/exhibitions/AjaxExhibitionList.do` +
        `?exhFlag=${flag}&searchExhPlaCd=&searchExhCd=&sort=1&pageIndex=${page}`;
      const json = await fetchJsonRecord(url, { method: "POST" });
      if (!json) {
        skipped.push({
          identifier: `mmca:flag${flag}:page${page}`,
          reason: "official AjaxExhibitionList request failed",
        });
        break;
      }

      const list = Array.isArray(json.exhibitionsList)
        ? json.exhibitionsList
        : [];
      fetchedCount += list.length;
      if (list.length === 0) {
        break;
      }

      for (const item of list) {
        if (!item || typeof item !== "object") {
          continue;
        }
        const record = item as Record<string, unknown>;
        const mapped = mapMmcaRow(record, skipped);
        if (mapped) {
          rows.push(mapped);
        }
      }

      const pagination = asRecord(json.paginationInfo);
      const totalPages = asNumber(pagination?.totalPageCount) ?? page;
      if (page >= totalPages) {
        break;
      }
    }
  }

  return { rows, fetchedCount };
}

function mapMmcaRow(
  record: Record<string, unknown>,
  skipped: SkippedExhibition[],
): ExhibitionSeedRow | null {
  const id = asText(record.exhId);
  const title = asText(record.exhTitle);
  const start = parseDate(asText(record.exhStDt));
  const end = parseDate(asText(record.exhEdDt));
  const place = asText(record.exhPlaNm);
  if (!id || !title || !start || !end) {
    skipped.push({
      identifier: `mmca:${id ?? title ?? "unknown"}`,
      reason: "missing title or dates",
    });
    return null;
  }

  const venueInfo = place ? OFFICIAL_VENUES[place] : null;
  const detailPlace = asText(record.exhPlaDtl);
  const venue = venueInfo?.venue ?? (place ? `국립현대미술관 ${place}` : "국립현대미술관");
  const flag = end >= koreaTodayIso() && start > koreaTodayIso() ? "2" : "1";

  return {
    external_source: "mmca",
    external_id: id,
    title: cleanTitle(title),
    venue,
    city: venueInfo?.city ?? cityFromText(place),
    address: venueInfo?.address ?? null,
    start_date: start,
    end_date: end,
    description: trimDescription(
      stripHtml(asText(record.exhContents) ?? asText(record.exhContentsSumm)),
    ),
    image_url: null,
    official_url: `https://www.mmca.go.kr/exhibitions/exhibitionsDetail.do?exhFlag=${flag}&exhId=${encodeURIComponent(id)}`,
    ticket_url: httpUrl(asText(record.bookingUrl)),
    artists: parseArtistField(asText(record.exhArtist)),
    tags: mmcaTags(title, asText(record.exhThemewd), asText(record.exhContentsSumm), detailPlace),
  };
}

async function collectSemaExhibitions(
  skipped: SkippedExhibition[],
): Promise<{ rows: ExhibitionSeedRow[]; fetchedCount: number }> {
  const rows: ExhibitionSeedRow[] = [];
  const listings = [
    {
      whenType: "FROM_TODAY",
      url: "https://sema.seoul.go.kr/kr/whatson/landing?whatsonMenuDivList=EX&whatChoice2=N&whatChoice3=N&whatChoice4=N&whatChoice5=N&whenType=FROM_TODAY",
    },
    {
      whenType: "PLAN_DAY",
      url: "https://sema.seoul.go.kr/kr/whatson/landing?whatsonMenuDivList=EX&whatChoice2=N&whatChoice3=N&whatChoice4=N&whatChoice5=N&whenType=PLAN_DAY",
    },
  ];

  let fetchedCount = 0;
  const seen = new Set<string>();

  for (const listing of listings) {
    const html = await fetchText(listing.url);
    if (!html) {
      skipped.push({
        identifier: `sema:${listing.whenType}`,
        reason: "official Whatson list request failed",
      });
      continue;
    }

    const matches = [
      ...html.matchAll(
        /id="dv_(\d+)"[^>]*data-whatson-menu-div="EX"[^>]*>[\s\S]*?<strong class="o_h1">([\s\S]*?)<\/strong>[\s\S]*?<span class="o_h2 epEcPlaceNm[^"]*">([\s\S]*?)<\/span>[\s\S]*?<span class="o_h3">([\s\S]*?)<\/span>/g,
      ),
    ];
    fetchedCount += matches.length;

    for (const match of matches) {
      const exNo = match[1];
      const title = cleanTitle(decodeHtml(match[2] ?? ""));
      const listVenue = plausibleVenue(stripHtml(match[3] ?? ""));
      const dates = parseDateRange(decodeHtml(match[4] ?? ""));
      if (!exNo || !title || !dates || seen.has(exNo)) {
        continue;
      }
      seen.add(exNo);

      if (isOverseasSemaTitle(title)) {
        skipped.push({
          identifier: `sema:${exNo}`,
          reason: "hosted outside Korea",
        });
        continue;
      }

      const detail = await fetchSemaDetail(exNo);
      const venue =
        listVenue ?? plausibleVenue(detail.venue) ?? inferSemaVenue(title);
      if (!venue || !dates.start || !dates.end) {
        skipped.push({
          identifier: `sema:${exNo}`,
          reason: "missing venue or dates on official page",
        });
        continue;
      }

      rows.push({
        external_source: "sema",
        external_id: exNo,
        title,
        venue,
        city: "서울",
        address: plausibleAddress(detail.address) ?? semaAddress(venue),
        start_date: dates.start,
        end_date: dates.end,
        description: detail.description,
        image_url: null,
        official_url: `https://sema.seoul.go.kr/kr/whatson/exhibition/detail?exNo=${exNo}`,
        ticket_url: detail.ticketUrl,
        artists: detail.artists,
        tags: semaTags(title, venue),
      });
    }
  }

  return { rows, fetchedCount };
}

async function fetchSemaDetail(exNo: string): Promise<{
  venue: string | null;
  address: string | null;
  description: string | null;
  ticketUrl: string | null;
  artists: ExhibitionArtistSeed[];
}> {
  const html = await fetchText(
    `https://sema.seoul.go.kr/kr/whatson/exhibition/detail?exNo=${exNo}`,
  );
  if (!html) {
    return {
      venue: null,
      address: null,
      description: null,
      ticketUrl: null,
      artists: [],
    };
  }

  const venue =
    labeledValue(html, "전시장소") ??
    labeledValue(html, "장소");
  const address = addressFromSemaHtml(html);
  const description = trimDescription(
    stripHtml(firstMatch(html, /<div[^>]*class="[^"]*ex_info[^"]*"[^>]*>([\s\S]*?)<\/div>/i)?.[1]) ??
      trimDescription(stripHtml(firstMatch(html, /<meta property="og:description" content="([^"]+)"/i)?.[1])),
  );
  const artistField =
    labeledValue(html, "출품작가") ??
    labeledValue(html, "참여작가") ??
    labeledValue(html, "작가");

  return {
    venue: plausibleVenue(venue),
    address: plausibleAddress(address),
    description,
    ticketUrl: httpUrl(firstMatch(html, /href="(https?:\/\/[^"]*ticket[^"]*)"/i)?.[1] ?? null),
    artists: parseArtistField(artistField),
  };
}

async function collectLeeumExhibitions(
  skipped: SkippedExhibition[],
): Promise<{ rows: ExhibitionSeedRow[]; fetchedCount: number }> {
  const rows: ExhibitionSeedRow[] = [];
  let fetchedCount = 0;

  for (const tab of [
    { tab: "present", state: 1 },
    { tab: "expect", state: 2 },
  ] as const) {
    const payload = {
      page: 1,
      limit: 20,
      state: tab.state,
      tab: tab.tab,
      found: "LM",
      view: "list",
      mainFlag: false,
    };
    const json =
      (await fetchJsonRecord("https://www.leeumhoam.org/leeum/exhibition/list", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      })) ??
      (await fetchJsonRecord("https://www.leeumhoam.org/leeum/exhibition/list", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams(
          Object.entries(payload).map(([key, value]) => [key, String(value)]),
        ).toString(),
      }));

    const list = Array.isArray(json?.list) ? json.list : [];
    fetchedCount += list.length;
    if (!json) {
      skipped.push({
        identifier: `leeum:${tab.tab}`,
        reason: "official /leeum/exhibition/list request failed",
      });
      continue;
    }

    for (const item of list) {
      if (!item || typeof item !== "object") {
        continue;
      }
      const record = item as Record<string, unknown>;
      const id = asText(record.exhibitionSeq) ?? asText(record.seq);
      const title = asText(record.title);
      const start = parseDate(asText(record.startDate));
      const end = parseDate(asText(record.endDate));
      if (!id || !title || !start || !end || end.startsWith("9999")) {
        skipped.push({
          identifier: `leeum:${id ?? title ?? "unknown"}`,
          reason: "missing or open-ended dates",
        });
        continue;
      }

      const detail = await fetchLeeumDetail(id);
      rows.push({
        external_source: "leeum",
        external_id: id,
        title: cleanTitle(title),
        venue: asText(record.location) ?? "리움미술관",
        city: "서울",
        address: "서울특별시 용산구 이태원로55길 60-16",
        start_date: start,
        end_date: end,
        description: detail.description,
        image_url: null,
        official_url: `https://www.leeumhoam.org/leeum/exhibition/${encodeURIComponent(id)}`,
        ticket_url: "https://ticket.leeum.org/",
        artists: detail.artists,
        tags: leeumTags(title),
      });
    }
  }

  if (rows.length === 0) {
    const listingHtml = await fetchText("https://www.leeumhoam.org/leeum/exhibition");
    let homepage = listingHtml ? parseLeeumHomepage(listingHtml) : [];
    if (homepage.length === 0) {
      const homeHtml = await fetchText("https://www.leeumhoam.org/leeum");
      homepage = homeHtml ? parseLeeumHomepage(homeHtml) : [];
    }
    fetchedCount += homepage.length;
    if (homepage.length > 0) {
      rows.push(...homepage);
    } else {
      skipped.push({
        identifier: "leeum:homepage",
        reason: "official Leeum exhibition pages had no dated listings",
      });
    }
  }

  return { rows, fetchedCount };
}

function parseLeeumHomepage(html: string): ExhibitionSeedRow[] {
  const rows: ExhibitionSeedRow[] = [];
  const seen = new Set<string>();
  const slides = [
    ...html.matchAll(
      /<h4>([\s\S]*?)<\/h4>[\s\S]{0,500}?location\.href = '([^']+)'[\s\S]{0,500}?<p[^>]*>\s*(\d{4}\.\d{2}\.\d{2})\.?\s*[–\-]\s*(?:(\d{4}\.\d{2}\.\d{2})\.?)?\s*<\/p>/g,
    ),
  ];

  for (const match of slides) {
    const title = cleanTitle(decodeHtml(stripHtml(match[1]) ?? ""));
    const href = match[2] ?? "";
    const start = parseDate(match[3] ?? "");
    const end = parseDate(match[4] ?? "");
    if (!title || !start || !end) {
      continue;
    }

    const seq = firstMatch(href, /\/leeum\/exhibition\/(\d+)/)?.[1];
    const externalId = seq ?? `homepage-${start}-${title}`;
    if (seen.has(externalId)) {
      continue;
    }
    seen.add(externalId);

    const officialUrl = seq
      ? `https://www.leeumhoam.org/leeum/exhibition/${seq}`
      : httpUrl(href) ?? "https://www.leeumhoam.org/leeum/exhibition";

    rows.push({
      external_source: "leeum",
      external_id: externalId,
      title,
      venue: "리움미술관",
      city: "서울",
      address: "서울특별시 용산구 이태원로55길 60-16",
      start_date: start,
      end_date: end,
      description: null,
      image_url: null,
      official_url: officialUrl,
      ticket_url: "https://ticket.leeum.org/",
      artists: parseArtistField(artistFromTitledShow(title)),
      tags: leeumTags(title),
    });
  }

  return rows;
}

async function fetchLeeumDetail(id: string): Promise<{
  description: string | null;
  artists: ExhibitionArtistSeed[];
}> {
  const html = await fetchText(`https://www.leeumhoam.org/leeum/exhibition/${encodeURIComponent(id)}`);
  if (!html) {
    return { description: null, artists: [] };
  }

  const description = trimDescription(
    stripHtml(firstMatch(html, /<meta property="og:description" content="([^"]+)"/i)?.[1]) ??
      stripHtml(firstMatch(html, /<p class="[^"]*desc[^"]*"[^>]*>([\s\S]*?)<\/p>/i)?.[1]),
  );
  const artistField =
    labeledValue(html, "작가") ??
    labeledValue(html, "참여작가") ??
    asText(firstMatch(html, /"artist"\s*:\s*"([^"]+)"/i)?.[1]);

  return {
    description,
    artists: parseArtistField(artistField),
  };
}

async function collectSacExhibitions(
  skipped: SkippedExhibition[],
): Promise<{ rows: ExhibitionSeedRow[]; fetchedCount: number }> {
  const rows: ExhibitionSeedRow[] = [];
  let fetchedCount = 0;

  for (let page = 1; page <= 5; page += 1) {
    const json = await fetchJsonRecord(
      `https://www.sac.or.kr/site/main/show/dataList?cp=${page}&PAGE_SIZE=20&catePriArr=6`,
    );
    const list = Array.isArray(asRecord(json?.paging)?.result)
      ? (asRecord(json?.paging)?.result as unknown[])
      : Array.isArray(json?.list)
        ? json.list
        : [];
    if (!json) {
      skipped.push({
        identifier: `sac:page${page}`,
        reason: "official dataList request failed",
      });
      break;
    }
    fetchedCount += list.length;
    if (list.length === 0) {
      break;
    }

    for (const item of list) {
      if (!item || typeof item !== "object") {
        continue;
      }
      const record = item as Record<string, unknown>;
      const id = asText(record.SN) ?? asText(record.sn);
      const title = asText(record.PROGRAM_SUBJECT) ?? asText(record.program_subject);
      const start = parseDate(asText(record.BEGIN_DATE) ?? asText(record.begin_date));
      const end = parseDate(asText(record.END_DATE) ?? asText(record.end_date));
      const venue =
        asText(record.PLACE_NAME) ??
        asText(record.place_name) ??
        asText(record.HALL_NAME) ??
        "예술의전당";
      if (!id || !title || !start || !end) {
        skipped.push({
          identifier: `sac:${id ?? title ?? "unknown"}`,
          reason: "missing title or dates",
        });
        continue;
      }
      if (!isVisualArtVenue(venue, title)) {
        skipped.push({
          identifier: `sac:${id}`,
          reason: "not a visual-art venue",
        });
        continue;
      }

      rows.push({
        external_source: "sac",
        external_id: id,
        title: cleanTitle(title),
        venue,
        city: "서울",
        address: "서울특별시 서초구 남부순환로 2406",
        start_date: start,
        end_date: end,
        description: trimDescription(stripHtml(asText(record.PROGRAM_DESC))),
        image_url: null,
        official_url: `https://www.sac.or.kr/site/main/show/show_view?SN=${encodeURIComponent(id)}`,
        ticket_url: httpUrl(asText(record.TICKET_URL)),
        artists: parseArtistField(asText(record.ARTIST_NAME) ?? asText(record.artist)),
        tags: [{ movement: null, period: null, country: null }].filter((tag) =>
          Boolean(tag.movement || tag.period || tag.country),
        ),
      });
    }
  }

  return { rows, fetchedCount };
}

async function collectDdpExhibitions(
  skipped: SkippedExhibition[],
): Promise<{ rows: ExhibitionSeedRow[]; fetchedCount: number }> {
  const html = await fetchText("https://www.ddp.or.kr/index.html?menuno=240");
  if (!html) {
    skipped.push({
      identifier: "ddp:list",
      reason: "official DDP exhibition board request failed",
    });
    return { rows: [], fetchedCount: 0 };
  }

  const rows: ExhibitionSeedRow[] = [];
  const items = [
    ...html.matchAll(
      /bbsno=(\d+)[\s\S]{0,400}?title="([^"]+)"[\s\S]{0,900}?<span>(\d{4}-\d{2}-\d{2})\s*~\s*(\d{4}-\d{2}-\d{2})<\/span>/g,
    ),
  ];
  const fetchedCount = items.length;

  for (const match of items) {
    const id = match[1];
    const title = cleanTitle(decodeHtml(match[2] ?? ""));
    const start = parseDate(match[3] ?? "");
    const end = parseDate(match[4] ?? "");
    if (!id || !title || !start || !end) {
      continue;
    }
    if (!isDdpVisualArt(title)) {
      skipped.push({
        identifier: `ddp:${id}`,
        reason: "not a visual-art exhibition",
      });
      continue;
    }

    rows.push({
      external_source: "ddp",
      external_id: id,
      title,
      venue: "동대문디자인플라자",
      city: "서울",
      address: "서울특별시 중구 을지로 281",
      start_date: start,
      end_date: end,
      description: null,
      image_url: null,
      official_url: `https://ddp.or.kr/index.html?menuno=240&siteno=2&bbsno=${id}&boardno=15&bbstopno=${id}&act=view&subno=1`,
      ticket_url: null,
      artists: [],
      tags: [],
    });
  }

  return { rows, fetchedCount };
}

async function collectCulturePortalExhibitions(
  skipped: SkippedExhibition[],
): Promise<{ rows: ExhibitionSeedRow[]; fetchedCount: number }> {
  const rows: ExhibitionSeedRow[] = [];
  let fetchedCount = 0;

  for (let page = 1; page <= 8; page += 1) {
    if (rows.length >= CULTURE_PORTAL_CAP) {
      break;
    }
    const url =
      "https://www.culture.go.kr/portal/cltInfo/oneCltInfo/list.do" +
      `?menuNo=200010&srvcSeCdTab=02&sGubun=T&pageIndex=${page}`;
    const html = await fetchText(url);
    if (!html) {
      skipped.push({
        identifier: `culture-portal:page${page}`,
        reason: "official 전시 tab request failed",
      });
      break;
    }

    const items = [
      ...html.matchAll(
        /name="subSeq" value="(\d+)"[\s\S]*?oneCltInfoView\.do\?pblprfrSn=\1[^>]*>[\s\S]*?alt="([^"]+)"[\s\S]*?<span class="txt">\s*전시\s*<\/span>[\s\S]*?<dt class="term">장소<\/dt>\s*<dd class="desc">([\s\S]*?)<\/dd>[\s\S]*?<dt class="term">기간<\/dt>\s*<dd class="desc">([\s\S]*?)<\/dd>/g,
      ),
    ];
    fetchedCount += items.length;

    if (items.length === 0 && page === 1) {
      const loose = [
        ...html.matchAll(
          /pblprfrSn=(\d+)[^>]*>[\s\S]{0,200}?alt="([^"|]+)\s*\|\s*([^"|]+)\s*\|\s*(\d{4}-\d{2}-\d{2})\s*~\s*(\d{4}-\d{2}-\d{2})"/g,
        ),
      ];
      fetchedCount += loose.length;
      for (const match of loose) {
        const mapped = mapCultureListItem({
          id: match[1] ?? "",
          title: match[2] ?? "",
          venue: match[3] ?? "",
          range: `${match[4]} ~ ${match[5]}`,
        }, skipped);
        if (mapped) {
          rows.push(mapped);
        }
      }
      continue;
    }

    for (const match of items) {
      const mapped = mapCultureListItem({
        id: match[1] ?? "",
        title: (match[2] ?? "").split("|")[0] ?? "",
        venue: match[3] ?? "",
        range: match[4] ?? "",
      }, skipped);
      if (mapped) {
        rows.push(mapped);
      }
      if (rows.length >= CULTURE_PORTAL_CAP) {
        break;
      }
    }
  }

  return { rows, fetchedCount };
}

function mapCultureListItem(
  item: { id: string; title: string; venue: string; range: string },
  skipped: SkippedExhibition[],
): ExhibitionSeedRow | null {
  const id = item.id.trim();
  const title = cleanTitle(decodeHtml(item.title));
  const venue = cleanVenue(decodeHtml(stripHtml(item.venue) ?? item.venue));
  const dates = parseDateRange(item.range);
  if (!id || !title || !venue || !dates?.start || !dates.end) {
    skipped.push({
      identifier: `culture-portal:${id || title || "unknown"}`,
      reason: "missing title, venue, or dates",
    });
    return null;
  }
  if (isNonExhibitionTitle(title)) {
    skipped.push({
      identifier: `culture-portal:${id}`,
      reason: "not a visual-art exhibition listing",
    });
    return null;
  }
  if (!isVisualArtVenue(venue, title)) {
    skipped.push({
      identifier: `culture-portal:${id}`,
      reason: "venue is not a visual-art institution",
    });
    return null;
  }

  return {
    external_source: "culture-portal",
    external_id: id,
    title,
    venue,
    city: cityFromText(venue),
    address: null,
    start_date: dates.start,
    end_date: dates.end,
    description: null,
    image_url: null,
    official_url: `https://www.culture.go.kr/portal/cltInfo/oneCltInfo/oneCltInfoView.do?pblprfrSn=${encodeURIComponent(id)}&menuNo=200010`,
    ticket_url: null,
    artists: [],
    tags: cultureTags(venue, title),
  };
}

async function collectCultureOpenApiExhibitions(
  skipped: SkippedExhibition[],
): Promise<{ rows: ExhibitionSeedRow[]; fetchedCount: number }> {
  const serviceKey = cultureServiceKey();
  if (!serviceKey) {
    skipped.push({
      identifier: "culture-api",
      reason:
        "DATA_GO_KR_SERVICE_KEY / KCISA_SERVICE_KEY is not set. Official 문화포털 Open API was skipped.",
    });
    return { rows: [], fetchedCount: 0 };
  }

  const rows: ExhibitionSeedRow[] = [];
  let fetchedCount = 0;
  const today = koreaTodayIso().replaceAll("-", "");
  const until = shiftIsoDate(koreaTodayIso(), 180).replaceAll("-", "");

  for (let page = 1; page <= 5; page += 1) {
    const params = new URLSearchParams({
      serviceKey,
      from: today,
      to: until,
      cPage: String(page),
      rows: "20",
      realmCode: "D000",
      sortStdr: "1",
    });
    const xml = await fetchText(
      `https://apis.data.go.kr/B553457/nopenapi/rest/publicperformancedisplays/realm?${params.toString()}`,
    );
    if (!xml) {
      skipped.push({
        identifier: `culture-api:page${page}`,
        reason: "Open API request failed",
      });
      break;
    }
    if (/SERVICE_KEY|Unauthorized|INVALID/i.test(xml) && xmlItems(xml).length === 0) {
      skipped.push({
        identifier: "culture-api",
        reason: "Open API rejected the service key",
      });
      break;
    }

    const items = xmlItems(xml);
    fetchedCount += items.length;
    if (items.length === 0) {
      break;
    }

    for (const chunk of items) {
      const fields = xmlItemFields(chunk);
      const id = nullableText(fields.seq);
      const title = nullableText(fields.title);
      const start = parseDate(fields.startDate);
      const end = parseDate(fields.endDate);
      const venue = nullableText(fields.place);
      if (!id || !title || !start || !end || !venue) {
        skipped.push({
          identifier: `culture-api:${id ?? title ?? "unknown"}`,
          reason: "missing title, venue, or dates",
        });
        continue;
      }
      if (!isVisualArtVenue(venue, title)) {
        skipped.push({
          identifier: `culture-api:${id}`,
          reason: "venue is not a visual-art institution",
        });
        continue;
      }

      rows.push({
        external_source: "culture-portal",
        external_id: id,
        title: cleanTitle(title),
        venue: cleanVenue(venue),
        city: cityFromText(fields.area ?? venue),
        address: nullableText(fields.placeAddr ?? fields.addr),
        start_date: start,
        end_date: end,
        description: trimDescription(stripHtml(fields.contents1 ?? fields.contents)),
        image_url: null,
        official_url:
          httpUrl(fields.url) ??
          `https://www.culture.go.kr/portal/cltInfo/oneCltInfo/oneCltInfoView.do?pblprfrSn=${encodeURIComponent(id)}&menuNo=200010`,
        ticket_url: httpUrl(fields.ticketUrl ?? fields.relateurl),
        artists: parseArtistField(fields.author ?? fields.artist),
        tags: cultureTags(venue, title),
      });
    }
  }

  return { rows, fetchedCount };
}

export function renderExhibitionSeedSql(options: {
  generator: string;
  sourceLabel: string;
  rows: ExhibitionSeedRow[];
  skipped: SkippedExhibition[];
}): string {
  const generatedAt = new Date().toISOString();
  const today = koreaTodayIso();
  const currentCount = options.rows.filter((row) => row.start_date <= today && today <= row.end_date).length;
  const upcomingCount = options.rows.filter((row) => today < row.start_date).length;
  const artistCoverage = options.rows.filter((row) => row.artists.length > 0).length;
  const imageCoverage = options.rows.filter((row) => row.image_url).length;

  const header = [
    `-- Generated by ${options.generator}`,
    `-- Generated at: ${generatedAt}`,
    `-- Source: ${options.sourceLabel}`,
    `-- Korea calendar date used for current/upcoming split: ${today}`,
    `-- Valid exhibitions: ${options.rows.length}`,
    `-- Current exhibitions: ${currentCount}`,
    `-- Upcoming exhibitions: ${upcomingCount}`,
    `-- With participating artists: ${artistCoverage}`,
    `-- With legally reusable image_url: ${imageCoverage}`,
    `-- Skipped records: ${options.skipped.length}`,
    "-- Paste into the Supabase SQL Editor after supabase/exhibitions-schema.sql.",
    "-- This file does not modify schema and does not write via service-role keys.",
    "",
  ];

  const skipComments = options.skipped.slice(0, 80).map(
    (item) => `-- SKIPPED: ${item.identifier} (${item.reason.replace(/\s+/g, " ")})`,
  );
  if (options.skipped.length > 80) {
    skipComments.push(`-- SKIPPED: ${options.skipped.length - 80} more rows omitted from comments`);
  }

  const exhibitionStatements = options.rows.map((row) => {
    const values = [
      sqlLiteral(row.external_source),
      sqlLiteral(row.external_id),
      sqlLiteral(row.title),
      sqlLiteral(row.venue),
      sqlLiteral(row.city),
      sqlLiteral(row.address),
      sqlLiteral(row.start_date),
      sqlLiteral(row.end_date),
      sqlLiteral(row.description),
      sqlLiteral(row.image_url),
      sqlLiteral(row.official_url),
      sqlLiteral(row.ticket_url),
    ];

    return [
      "INSERT INTO public.exhibitions (external_source, external_id, title, venue, city, address, start_date, end_date, description, image_url, official_url, ticket_url, updated_at)",
      "VALUES (",
      `  ${values.join(",\n  ")},`,
      "  now()",
      ")",
      "ON CONFLICT (external_source, external_id)",
      "DO UPDATE SET",
      "  title = EXCLUDED.title,",
      "  venue = EXCLUDED.venue,",
      "  city = EXCLUDED.city,",
      "  address = EXCLUDED.address,",
      "  start_date = EXCLUDED.start_date,",
      "  end_date = EXCLUDED.end_date,",
      "  description = COALESCE(EXCLUDED.description, public.exhibitions.description),",
      "  image_url = EXCLUDED.image_url,",
      "  official_url = COALESCE(EXCLUDED.official_url, public.exhibitions.official_url),",
      "  ticket_url = COALESCE(EXCLUDED.ticket_url, public.exhibitions.ticket_url),",
      "  updated_at = now()",
      ";",
    ].join("\n");
  });

  const keys = options.rows
    .map((row) => `(${sqlLiteral(row.external_source)}, ${sqlLiteral(row.external_id)})`)
    .join(",\n  ");

  const refreshRelated = keys
    ? [
        "DELETE FROM public.exhibition_artists",
        "WHERE exhibition_id IN (",
        "  SELECT id FROM public.exhibitions",
        `  WHERE (external_source, external_id) IN (\n  ${keys}\n  )`,
        ");",
        "",
        "DELETE FROM public.exhibition_tags",
        "WHERE exhibition_id IN (",
        "  SELECT id FROM public.exhibitions",
        `  WHERE (external_source, external_id) IN (\n  ${keys}\n  )`,
        ");",
      ]
    : [];

  const artistStatements: string[] = [];
  const tagStatements: string[] = [];

  for (const row of options.rows) {
    for (const artist of row.artists) {
      artistStatements.push(
        [
          "INSERT INTO public.exhibition_artists (exhibition_id, artist_name, artist_name_ko)",
          "SELECT id, ",
          `  ${sqlLiteral(artist.artist_name)}, ${sqlLiteral(artist.artist_name_ko)}`,
          "FROM public.exhibitions",
          `WHERE external_source = ${sqlLiteral(row.external_source)}`,
          `  AND external_id = ${sqlLiteral(row.external_id)}`,
          "ON CONFLICT (exhibition_id, artist_name) DO NOTHING",
          ";",
        ].join("\n"),
      );
    }

    const uniqueTags = uniqueTagRows(row.tags);
    for (const tag of uniqueTags) {
      tagStatements.push(
        [
          "INSERT INTO public.exhibition_tags (exhibition_id, movement, period, country)",
          "SELECT id,",
          `  ${sqlLiteral(tag.movement)}, ${sqlLiteral(tag.period)}, ${sqlLiteral(tag.country)}`,
          "FROM public.exhibitions",
          `WHERE external_source = ${sqlLiteral(row.external_source)}`,
          `  AND external_id = ${sqlLiteral(row.external_id)}`,
          ";",
        ].join("\n"),
      );
    }
  }

  return [
    ...header,
    ...skipComments,
    "",
    ...exhibitionStatements,
    "",
    ...refreshRelated,
    "",
    ...artistStatements,
    "",
    ...tagStatements,
    "",
  ].join("\n");
}

export async function writeExhibitionSeed(options: {
  generator: string;
  sourceLabel: string;
  rows: ExhibitionSeedRow[];
  skipped: SkippedExhibition[];
}): Promise<string> {
  const sql = renderExhibitionSeedSql(options);
  return writeSeedFile("supabase/seed-korean-exhibitions.sql", sql);
}

function parseArtistField(raw: string | null | undefined): ExhibitionArtistSeed[] {
  const text = nullableText(raw);
  if (!text) {
    return [];
  }
  if (/^[-–—]|^(9인|다수|미정|없음|작가미상)$/i.test(text.replace(/\s+/g, ""))) {
    return [];
  }

  const withoutEtc = text.replace(/\s*등[^,]*$/, "").trim();
  const parts = withoutEtc
    .split(/\s*(?:,|·|、|;)\s*/)
    .map((part) => part.replace(/\s*작가$/, "").trim())
    .filter(Boolean);

  const artists: ExhibitionArtistSeed[] = [];
  const seen = new Set<string>();
  for (const part of parts) {
    if (part.length < 2 || part.length > 40) {
      continue;
    }
    if (/^\d/.test(part) || /여\s*명|점$/.test(part)) {
      continue;
    }
    const key = part.toLowerCase();
    if (seen.has(key)) {
      continue;
    }
    seen.add(key);
    const hangul = /[\uAC00-\uD7A3]/.test(part);
    artists.push({
      artist_name: part,
      artist_name_ko: hangul ? part : null,
    });
  }
  return artists;
}

function mmcaTags(
  title: string,
  theme: string | null,
  summary: string | null,
  place: string | null,
): ExhibitionTagSeed[] {
  const haystack = `${title} ${theme ?? ""} ${summary ?? ""} ${place ?? ""}`;
  const tags: ExhibitionTagSeed[] = [];
  if (/개념미술|개념주의/.test(haystack)) {
    tags.push({ movement: "개념미술", period: null, country: null });
  }
  if (/설치미술/.test(haystack)) {
    tags.push({ movement: "설치미술", period: null, country: null });
  }
  if (/그래픽 디자인/.test(haystack)) {
    tags.push({ movement: "그래픽 디자인", period: null, country: null });
  }
  if (/근현대/.test(haystack)) {
    tags.push({ movement: null, period: "근현대", country: null });
  } else if (/현대미술|동시대/.test(haystack)) {
    tags.push({ movement: null, period: "현대", country: null });
  }
  if (/한·일|한일/.test(haystack)) {
    tags.push({ movement: null, period: null, country: "대한민국" });
    tags.push({ movement: null, period: null, country: "일본" });
  } else if (/프랑스|파리/.test(haystack)) {
    tags.push({ movement: null, period: null, country: "대한민국" });
    tags.push({ movement: null, period: null, country: "프랑스" });
  } else if (/한국/.test(haystack)) {
    tags.push({ movement: null, period: null, country: "대한민국" });
  }
  return tags;
}

function semaTags(title: string, venue: string): ExhibitionTagSeed[] {
  const tags: ExhibitionTagSeed[] = [];
  if (/근대/.test(title)) {
    tags.push({ movement: null, period: "근대", country: "대한민국" });
  } else if (/한국/.test(title)) {
    tags.push({ movement: null, period: null, country: "대한민국" });
  }
  if (/사진/.test(title) || /사진미술관/.test(venue)) {
    tags.push({ movement: "사진", period: null, country: null });
  }
  if (/조각/.test(title)) {
    tags.push({ movement: "조각", period: null, country: null });
  }
  return tags;
}

function leeumTags(title: string): ExhibitionTagSeed[] {
  const tags: ExhibitionTagSeed[] = [];
  if (/여성 작가|1956/.test(title)) {
    tags.push({ movement: null, period: "현대", country: null });
  }
  return tags;
}

function cultureTags(venue: string, title: string): ExhibitionTagSeed[] {
  const tags: ExhibitionTagSeed[] = [];
  if (/국립중앙박물관|국립.*박물관/.test(venue)) {
    tags.push({ movement: null, period: null, country: "대한민국" });
  }
  if (/근대/.test(title)) {
    tags.push({ movement: null, period: "근대", country: null });
  }
  return tags;
}

function uniqueTagRows(tags: ExhibitionTagSeed[]): ExhibitionTagSeed[] {
  const seen = new Set<string>();
  const unique: ExhibitionTagSeed[] = [];
  for (const tag of tags) {
    if (!tag.movement && !tag.period && !tag.country) {
      continue;
    }
    const key = `${tag.movement ?? ""}|${tag.period ?? ""}|${tag.country ?? ""}`;
    if (seen.has(key)) {
      continue;
    }
    seen.add(key);
    unique.push(tag);
  }
  return unique;
}

function isVisualArtVenue(venue: string, title: string): boolean {
  const text = `${venue} ${title}`;
  if (/콘서트|오페라|뮤지컬|연극|무용|발레|체육|도서관 강연/.test(text)) {
    return false;
  }
  return /미술관|갤러리|아트|리움|DDP|디디피|한가람|국립현대|시립미|호암|대림|아모레|사진미|미술아카이브|전시실|뮤지엄|박물관/.test(
    text,
  );
}

function isDdpVisualArt(title: string): boolean {
  if (/아기상어|뷰티|Beauty|LALARECIPE|서울라이트|버스킹/.test(title)) {
    return false;
  }
  return /전시|SPECTRUM|Soban|소반|디자인|아트|Art/i.test(title);
}

function isOverseasSemaTitle(title: string): boolean {
  return /캐나다|뉴욕|파리|도쿄|해외|문화원/.test(title);
}

function inferSemaVenue(title: string): string | null {
  if (/서서울/.test(title)) return "서울시립 서서울미술관";
  if (/북서울/.test(title)) return "서울시립 북서울미술관";
  if (/남서울/.test(title)) return "서울시립 남서울미술관";
  if (/사진미/.test(title)) return "서울시립 사진미술관";
  if (/미술아카이브|오윤/.test(title)) return "서울시립 미술아카이브";
  if (/서소문|유영국/.test(title)) return "서울시립미술관 서소문본관";
  if (/난지/.test(title)) return "서울시립 난지미술창작스튜디오";
  return "서울시립미술관";
}

function semaAddress(venue: string): string | null {
  if (/서소문/.test(venue)) return "서울특별시 중구 덕수궁길 61";
  if (/북서울/.test(venue)) return "서울특별시 노원구 동일로 1238";
  if (/서서울/.test(venue)) return "서울특별시 양천구 남부순환로 331";
  if (/남서울/.test(venue)) return "서울특별시 관악구 남부순환로 2076";
  if (/사진미|미술아카이브/.test(venue)) return "서울특별시 은평구 통일로 684";
  if (/난지/.test(venue)) return "서울특별시 마포구 하늘공원로 108-1";
  return "서울특별시 중구 덕수궁길 61";
}

function artistFromTitledShow(title: string): string | null {
  const match = title.match(/^([가-힣]{2,8})\s*[:：]/);
  if (!match?.[1]) {
    return null;
  }
  if (/공간|전시|뮤지엄|환경|안으로|라운지/.test(match[1])) {
    return null;
  }
  return match[1];
}

function isNonExhibitionTitle(title: string): boolean {
  return /리플렛|리플릿|워크숍|강연|모집|공고|설명회/.test(title);
}

function addressFromSemaHtml(html: string): string | null {
  const labeled = labeledValue(html, "주소");
  if (labeled) {
    return labeled;
  }
  return nullableText(firstMatch(html, /우편번호\s*\d+\s*([가-힣0-9\s\-()]+)/)?.[1]);
}

function labeledValue(html: string, label: string): string | null {
  const uncommented = html.replace(/<!--[\s\S]*?-->/g, " ");
  const match = uncommented.match(
    new RegExp(
      `(?:^|[>\\s])${label}\\s*[:：]?\\s*(?:</dt>\\s*)?(?:<dd[^>]*>)?\\s*([^<]{2,160})`,
      "i",
    ),
  );
  return plausiblePlainText(decodeHtml(match?.[1] ?? ""));
}

function plausibleVenue(value: string | null | undefined): string | null {
  const text = plausiblePlainText(value)?.replace(/[,\s]+$/g, "") ?? null;
  if (!text || text.length < 2 || text.length > 80) {
    return null;
  }
  return cleanVenue(text);
}

function plausibleAddress(value: string | null | undefined): string | null {
  const text = plausiblePlainText(value);
  if (!text || text.length < 8) {
    return null;
  }
  if (!/로|길|동|구|시/.test(text)) {
    return null;
  }
  return text;
}

function plausiblePlainText(value: string | null | undefined): string | null {
  const text = nullableText(value);
  if (!text) {
    return null;
  }
  if (/--|<!--|-->|^!|^복사$/.test(text)) {
    return null;
  }
  return text;
}

function parseDateRange(raw: string): { start: string; end: string } | null {
  const text = raw.replace(/\s+/g, " ");
  const match = text.match(
    /(\d{4}[./-]\d{1,2}[./-]\d{1,2})\s*[~～–-]\s*(\d{4}[./-]\d{1,2}[./-]\d{1,2})/,
  );
  if (!match) {
    return null;
  }
  const start = parseDate(match[1]);
  const end = parseDate(match[2]);
  if (!start || !end) {
    return null;
  }
  return { start, end };
}

function parseDate(raw: string | null | undefined): string | null {
  const text = nullableText(raw)?.replaceAll("/", "-").replaceAll(".", "-");
  if (!text) {
    return null;
  }
  const match = text.match(/(\d{4})-(\d{1,2})-(\d{1,2})/);
  if (!match) {
    const compact = text.match(/^(\d{4})(\d{2})(\d{2})$/);
    if (!compact) {
      return null;
    }
    return `${compact[1]}-${compact[2]}-${compact[3]}`;
  }
  return `${match[1]}-${match[2].padStart(2, "0")}-${match[3].padStart(2, "0")}`;
}

function isActiveOnOrAfter(row: ExhibitionSeedRow, today: string): boolean {
  return row.end_date >= today;
}

function cleanTitle(value: string): string {
  return decodeHtml(value)
    .replace(/[《》〈〉「」]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

function cleanVenue(value: string): string {
  return decodeHtml(value).replace(/\s+/g, " ").trim();
}

function cityFromText(value: string | null): string | null {
  if (!value) {
    return null;
  }
  if (/서울|종로|중구|용산|서초|강남|마포|성북/.test(value)) return "서울";
  if (/과천/.test(value)) return "과천";
  if (/청주/.test(value)) return "청주";
  if (/부산/.test(value)) return "부산";
  if (/대구/.test(value)) return "대구";
  if (/광주/.test(value)) return "광주";
  if (/대전/.test(value)) return "대전";
  if (/인천/.test(value)) return "인천";
  if (/경기/.test(value)) return "경기";
  if (/경남/.test(value)) return "경남";
  if (/경북/.test(value)) return "경북";
  if (/전남/.test(value)) return "전남";
  if (/전북/.test(value)) return "전북";
  if (/충남/.test(value)) return "충남";
  if (/충북/.test(value)) return "충북";
  if (/춘천/.test(value)) return "춘천";
  if (/강원/.test(value)) return "강원";
  if (/제주/.test(value)) return "제주";
  return null;
}

function trimDescription(value: string | null | undefined): string | null {
  const text = nullableText(value);
  if (!text) {
    return null;
  }
  return text.length > 2400 ? `${text.slice(0, 2400).trim()}…` : text;
}

function httpUrl(value: string | null | undefined): string | null {
  const text = nullableText(value);
  if (!text) {
    return null;
  }
  try {
    const url = new URL(text);
    if (url.protocol !== "http:" && url.protocol !== "https:") {
      return null;
    }
    return url.toString();
  } catch {
    return null;
  }
}

function decodeHtml(value: string): string {
  return value
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&middot;/g, "·");
}

function firstMatch(text: string, re: RegExp): RegExpMatchArray | null {
  return text.match(re);
}

function asText(value: unknown): string | null {
  if (typeof value === "string" || typeof value === "number") {
    return nullableText(String(value));
  }
  return null;
}

function asNumber(value: unknown): number | null {
  if (typeof value === "number" && Number.isFinite(value)) {
    return value;
  }
  if (typeof value === "string" && value.trim()) {
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : null;
  }
  return null;
}

function asRecord(value: unknown): Record<string, unknown> | null {
  if (!value || typeof value !== "object") {
    return null;
  }
  return value as Record<string, unknown>;
}

function cultureServiceKey(): string | null {
  return (
    nullableText(process.env.DATA_GO_KR_SERVICE_KEY) ??
    nullableText(process.env.DATA_GO_KR_API_KEY) ??
    nullableText(process.env.KCISA_SERVICE_KEY) ??
    nullableText(process.env.CULTURE_API_KEY)
  );
}

function shiftIsoDate(iso: string, days: number): string {
  const date = new Date(`${iso}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

async function fetchText(
  url: string,
  init?: RequestInit,
): Promise<string | null> {
  for (let attempt = 1; attempt <= 3; attempt += 1) {
    try {
      await throttle.wait();
      const response = await fetch(url, {
        ...init,
        headers: {
          "User-Agent": USER_AGENT,
          Accept: "application/json,text/html,application/xml,*/*",
          ...(init?.headers ?? {}),
        },
        signal: AbortSignal.timeout(25000),
      });
      if (!response.ok) {
        if (attempt < 3 && (response.status === 429 || response.status >= 500)) {
          await sleep(750 * attempt);
          continue;
        }
        return null;
      }
      return await response.text();
    } catch (error) {
      if (attempt >= 3) {
        console.warn(formatError(error));
        return null;
      }
      await sleep(750 * attempt);
    }
  }
  return null;
}

async function fetchJsonRecord(
  url: string,
  init?: RequestInit,
): Promise<Record<string, unknown> | null> {
  const text = await fetchText(url, init);
  if (!text) {
    return null;
  }
  try {
    const parsed: unknown = JSON.parse(text);
    return asRecord(parsed);
  } catch {
    return null;
  }
}
