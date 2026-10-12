import { savedExhibitionAlertsRequestNotificationPermission } from "@/lib/device-permissions";
import { parseExhibitionDate } from "@/lib/exhibition";
import {
  deriveSavedExhibitionAlerts,
  savedExhibitionStatusLabel,
  structuredExhibitionDate,
  type ExhibitionAlertSource,
} from "@/lib/exhibition-alerts";
import { koreaTodayIso } from "@/lib/exhibitions";

type TestResult = { name: string; ok: boolean; detail?: string };

const tests: TestResult[] = [];

function check(name: string, ok: boolean, detail?: string) {
  tests.push({ name, ok, detail });
  const mark = ok ? "ok" : "FAIL";
  console.log(`${mark}  ${name}${detail ? ` — ${detail}` : ""}`);
}

const TODAY = "2026-09-21";

function source(
  partial: Partial<ExhibitionAlertSource> & Pick<ExhibitionAlertSource, "id">,
): ExhibitionAlertSource {
  return {
    title: "테스트 전시",
    start_date: "2026-09-01",
    end_date: "2026-11-30",
    ...partial,
  };
}

function alertsFor(
  exhibitions: ExhibitionAlertSource[],
  savedExhibitionIds = exhibitions.map((exhibition) => exhibition.id),
  extra?: {
    demo?: boolean;
    loggedIn?: boolean;
    limit?: number;
    today?: string;
    now?: Date;
  },
) {
  return deriveSavedExhibitionAlerts({
    savedExhibitionIds,
    exhibitions,
    today: extra?.today ?? TODAY,
    now: extra?.now,
    demo: extra?.demo,
    loggedIn: extra?.loggedIn,
    limit: extra?.limit,
  });
}

function runUpcomingTests() {
  const startsToday = alertsFor([
    source({ id: "start-today", title: "오늘 시작 전시", start_date: TODAY }),
  ]);
  check(
    "A. starts today",
    startsToday.length === 1 &&
      startsToday[0]?.kind === "starts_today" &&
      startsToday[0]?.kicker === "오늘 시작" &&
      startsToday[0]?.message === "오늘 시작 전시이 오늘 시작해요." &&
      startsToday[0]?.days === 0,
    startsToday[0]?.kind,
  );

  const startsTomorrow = alertsFor([
    source({
      id: "start-1",
      title: "내일 시작 전시",
      start_date: "2026-09-22",
    }),
  ]);
  check(
    "B. starts in 1 day",
    startsTomorrow.length === 1 &&
      startsTomorrow[0]?.kind === "starting_soon" &&
      startsTomorrow[0]?.kicker === "곧 시작하는 전시" &&
      startsTomorrow[0]?.message === "내일 시작 전시이 1일 후 시작해요." &&
      startsTomorrow[0]?.days === 1,
    startsTomorrow[0]?.message,
  );

  const startsIn7 = alertsFor([
    source({ id: "start-7", title: "7일 후 전시", start_date: "2026-09-28" }),
  ]);
  check(
    "C. starts in 7 days",
    startsIn7.length === 1 &&
      startsIn7[0]?.kind === "starting_soon" &&
      startsIn7[0]?.days === 7,
    String(startsIn7[0]?.days),
  );

  const startsIn8 = alertsFor([
    source({ id: "start-8", start_date: "2026-09-29" }),
  ]);
  check("D. starts in 8 days → no alert", startsIn8.length === 0);
}

function runEndingTests() {
  const endsToday = alertsFor([
    source({
      id: "end-today",
      title: "오늘 종료 전시",
      start_date: "2026-09-01",
      end_date: TODAY,
    }),
  ]);
  check(
    "E. ends today",
    endsToday.length === 1 &&
      endsToday[0]?.kind === "ends_today" &&
      endsToday[0]?.kicker === "오늘 종료" &&
      endsToday[0]?.body === "오늘까지 관람할 수 있어요" &&
      endsToday[0]?.message === "오늘 종료 전시이 오늘 종료돼요." &&
      endsToday[0]?.days === 0,
    endsToday[0]?.kind,
  );

  const endsTomorrow = alertsFor([
    source({
      id: "end-1",
      title: "내일 종료 전시",
      end_date: "2026-09-22",
    }),
  ]);
  check(
    "F. ends in 1 day",
    endsTomorrow.length === 1 &&
      endsTomorrow[0]?.kind === "ending_soon" &&
      endsTomorrow[0]?.kicker === "곧 끝나는 전시" &&
      endsTomorrow[0]?.message === "내일 종료 전시이 1일 후 종료돼요." &&
      endsTomorrow[0]?.days === 1,
    endsTomorrow[0]?.message,
  );

  const endsIn7 = alertsFor([
    source({ id: "end-7", title: "7일 후 종료", end_date: "2026-09-28" }),
  ]);
  check(
    "G. ends in 7 days",
    endsIn7.length === 1 &&
      endsIn7[0]?.kind === "ending_soon" &&
      endsIn7[0]?.days === 7,
    String(endsIn7[0]?.days),
  );

  const endedYesterday = alertsFor([
    source({
      id: "ended-yesterday",
      start_date: "2026-09-01",
      end_date: "2026-09-20",
    }),
  ]);
  check(
    "H. ended yesterday → no urgent alert",
    endedYesterday.length === 0 &&
      savedExhibitionStatusLabel(
        source({
          id: "ended-yesterday",
          end_date: "2026-09-20",
        }),
        TODAY,
      ) === "종료됨",
  );
}

function runMissingDateTests() {
  const missingStart = alertsFor([
    source({
      id: "missing-start",
      start_date: null,
      end_date: "2026-09-28",
    }),
  ]);
  check("I. missing start date → no upcoming alert", missingStart.length === 0);
  check(
    "I. missing start date → no ending alert",
    missingStart.length === 0 &&
      savedExhibitionStatusLabel(
        source({
          id: "missing-start",
          start_date: null,
          end_date: "2026-09-28",
        }),
        TODAY,
      ) === null,
  );

  const missingEnd = alertsFor([
    source({
      id: "missing-end",
      title: "시작만 있는 전시",
      start_date: "2026-09-22",
      end_date: null,
    }),
  ]);
  check(
    "J. missing end date → no ending alert",
    missingEnd.length === 1 &&
      missingEnd[0]?.kind === "starting_soon" &&
      missingEnd[0]?.days === 1,
    missingEnd[0]?.kind,
  );

  const emptyDates = alertsFor([
    source({
      id: "empty-dates",
      start_date: "   ",
      end_date: "soon",
    }),
  ]);
  check("malformed dates → no alert", emptyDates.length === 0);
}

function runPriorityAndLimitTests() {
  const bothToday = alertsFor([
    source({
      id: "one-day",
      title: "하루 전시",
      start_date: TODAY,
      end_date: TODAY,
    }),
  ]);
  check(
    "K. both start/end today → ends today",
    bothToday.length === 1 && bothToday[0]?.kind === "ends_today",
    bothToday[0]?.kind,
  );

  const startsTodayEndsSoon = alertsFor([
    source({
      id: "start-today-end-soon",
      title: "오늘 시작 곧 종료",
      start_date: TODAY,
      end_date: "2026-09-25",
    }),
  ]);
  check(
    "K. starts today and ends soon → starts today",
    startsTodayEndsSoon.length === 1 &&
      startsTodayEndsSoon[0]?.kind === "starts_today",
    startsTodayEndsSoon[0]?.kind,
  );

  const upcomingNotEnding = alertsFor([
    source({
      id: "upcoming-with-end",
      start_date: "2026-09-23",
      end_date: "2026-09-26",
    }),
  ]);
  check(
    "K. upcoming with nearby end → start alert only",
    upcomingNotEnding.length === 1 &&
      upcomingNotEnding[0]?.kind === "starting_soon",
    upcomingNotEnding[0]?.kind,
  );

  const manyEnding = alertsFor(
    [
      source({ id: "e1", title: "종료 A", end_date: "2026-09-22" }),
      source({ id: "e2", title: "종료 B", end_date: "2026-09-23" }),
      source({ id: "e3", title: "종료 C", end_date: "2026-09-24" }),
      source({ id: "e4", title: "종료 D", end_date: "2026-09-25" }),
    ],
    ["e1", "e2", "e3", "e4"],
  );
  check(
    "L. max 3 alerts",
    manyEnding.length === 3 &&
      manyEnding.map((alert) => alert.exhibitionId).join(",") === "e1,e2,e3",
    manyEnding.map((alert) => alert.exhibitionId).join(","),
  );

  const duplicates = alertsFor(
    [
      source({
        id: "dup",
        title: "중복 전시",
        start_date: TODAY,
      }),
      source({
        id: "dup",
        title: "중복 전시 복사",
        start_date: TODAY,
      }),
    ],
    ["dup", "dup", "dup"],
  );
  check(
    "M. duplicate saved IDs → no duplicate alert",
    duplicates.length === 1 && duplicates[0]?.exhibitionId === "dup",
    String(duplicates.length),
  );

  const ordered = alertsFor(
    [
      source({
        id: "start-soon-2",
        title: "나중 시작",
        start_date: "2026-09-24",
        end_date: "2026-12-01",
      }),
      source({
        id: "end-soon-5",
        title: "나중 종료",
        end_date: "2026-09-26",
      }),
      source({
        id: "start-today",
        title: "오늘 시작",
        start_date: TODAY,
        end_date: "2026-12-01",
      }),
      source({
        id: "end-today",
        title: "오늘 종료",
        end_date: TODAY,
      }),
      source({
        id: "end-soon-1",
        title: "내일 종료",
        end_date: "2026-09-22",
      }),
      source({
        id: "start-soon-1",
        title: "내일 시작",
        start_date: "2026-09-22",
        end_date: "2026-12-01",
      }),
    ],
    [
      "start-soon-2",
      "end-soon-5",
      "start-today",
      "end-today",
      "end-soon-1",
      "start-soon-1",
    ],
    { limit: 6 },
  );
  check(
    "N. alert ordering",
    ordered.map((alert) => alert.exhibitionId).join(",") ===
      "end-today,start-today,end-soon-1,end-soon-5,start-soon-1,start-soon-2",
    ordered.map((alert) => `${alert.priority}:${alert.exhibitionId}`).join(","),
  );
}

function runAudienceAndTimezoneTests() {
  const catalog = [
    source({ id: "saved", title: "저장 전시", start_date: TODAY }),
  ];
  check(
    "O. logged-out → no alerts",
    alertsFor(catalog, ["saved"], { loggedIn: false }).length === 0,
  );
  check(
    "O. empty saved IDs → no alerts",
    alertsFor(catalog, []).length === 0,
  );
  check(
    "P. demo → no alerts",
    alertsFor(catalog, ["saved"], { demo: true }).length === 0,
  );

  const koreaMorningUtc = new Date("2026-09-20T16:00:00.000Z");
  check(
    "Q. date-only timezone uses Korea calendar date",
    koreaTodayIso(koreaMorningUtc) === TODAY,
    koreaTodayIso(koreaMorningUtc),
  );
  const timezoneAlerts = deriveSavedExhibitionAlerts({
    savedExhibitionIds: ["tz"],
    exhibitions: [
      source({
        id: "tz",
        title: "타임존 전시",
        start_date: "2026-09-21T00:00:00.000Z",
        end_date: "2026-11-30T00:00:00.000Z",
      }),
    ],
    now: koreaMorningUtc,
  });
  check(
    "Q. date-only start is not shifted by UTC timestamp",
    timezoneAlerts.length === 1 &&
      timezoneAlerts[0]?.kind === "starts_today" &&
      parseExhibitionDate("2026-09-21T23:30:00.000Z") === TODAY &&
      structuredExhibitionDate("2026-09-21T15:00:00.000Z") === TODAY,
    timezoneAlerts[0]?.kind,
  );
  check(
    "Q. UTC date slice would be the previous day",
    koreaMorningUtc.toISOString().slice(0, 10) === "2026-09-20",
  );
}

function runStatusLabelTests() {
  check(
    "saved status: starts in 7 days",
    savedExhibitionStatusLabel(
      source({ id: "s7", start_date: "2026-09-28" }),
      TODAY,
    ) === "7일 후 시작",
  );
  check(
    "saved status: ends in 5 days",
    savedExhibitionStatusLabel(
      source({ id: "e5", end_date: "2026-09-26" }),
      TODAY,
    ) === "5일 후 종료",
  );
  check(
    "saved status: ended",
    savedExhibitionStatusLabel(
      source({ id: "ended", end_date: "2026-09-20" }),
      TODAY,
    ) === "종료됨",
  );
  check(
    "saved status: far upcoming has no badge",
    savedExhibitionStatusLabel(
      source({ id: "far", start_date: "2026-10-10" }),
      TODAY,
    ) === null,
  );
}

check(
  "saved-exhibition in-app alerts do not request notification permission",
  !savedExhibitionAlertsRequestNotificationPermission(),
);

runUpcomingTests();
runEndingTests();
runMissingDateTests();
runPriorityAndLimitTests();
runAudienceAndTimezoneTests();
runStatusLabelTests();

const failed = tests.filter((test) => !test.ok);
console.log("");
console.log(`${tests.length - failed.length}/${tests.length} passed`);
if (failed.length > 0) {
  process.exitCode = 1;
}
