import {
  koreaMorning,
  planExhibitionReminders,
  shiftIsoDate,
} from "@/lib/exhibition-reminders";

type TestResult = { name: string; ok: boolean; detail?: string };

const tests: TestResult[] = [];

function check(name: string, ok: boolean, detail?: string) {
  tests.push({ name, ok, detail });
  const mark = ok ? "ok" : "FAIL";
  console.log(`${mark}  ${name}${detail ? ` — ${detail}` : ""}`);
}

const now = new Date("2026-09-23T00:00:00.000Z");

check(
  "09:00 Korea is midnight UTC",
  koreaMorning("2026-10-03").toISOString() === "2026-10-03T00:00:00.000Z",
);
check(
  "calendar shift crosses a month",
  shiftIsoDate("2026-09-28", 7) === "2026-10-05",
);

const planned = planExhibitionReminders({
  now,
  exhibitions: [
    {
      id: "11111111-1111-4111-8111-111111111111",
      title: "가을 전시",
      start_date: "2026-10-10",
      end_date: "2026-10-20",
    },
  ],
});

const kinds = planned.map((reminder) => reminder.kind);
check(
  "a future exhibition gets start and end reminders",
  kinds.join(",") === "starting_soon,starts_today,ending_soon,ends_today",
  kinds.join(","),
);
check(
  "the approaching start reminder is 7 days before opening, at 09:00 Korea",
  planned[0]?.at.toISOString() === "2026-10-03T00:00:00.000Z" &&
    planned[0]?.body === "가을 전시이 7일 후 시작해요.",
);
check(
  "past reminder moments are not backfilled",
  planExhibitionReminders({
    now: new Date("2026-10-03T00:00:00.000Z"),
    exhibitions: [
      {
        id: "11111111-1111-4111-8111-111111111111",
        title: "가을 전시",
        start_date: "2026-10-10",
        end_date: "2026-10-20",
      },
    ],
  }).every((reminder) => reminder.kind !== "starting_soon"),
);
check(
  "an ended exhibition is not scheduled",
  planExhibitionReminders({
    now,
    exhibitions: [
      {
        id: "22222222-2222-4222-8222-222222222222",
        title: "끝난 전시",
        start_date: "2026-01-01",
        end_date: "2026-02-01",
      },
    ],
  }).length === 0,
);
check(
  "a malformed date is not scheduled",
  planExhibitionReminders({
    now,
    exhibitions: [
      {
        id: "33333333-3333-4333-8333-333333333333",
        title: "날짜 오류",
        start_date: "2026-13-40",
        end_date: "2026-10-01",
      },
    ],
  }).length === 0,
);

const failed = tests.filter((test) => !test.ok);
if (failed.length > 0) {
  console.error(`${failed.length} failed`);
  process.exit(1);
}
console.log(`${tests.length} passed`);
