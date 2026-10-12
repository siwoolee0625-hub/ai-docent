import type { ExhibitionAlert } from "@/lib/exhibition-alerts";
import { CalendarClock } from "lucide-react";
import Link from "next/link";

type ExhibitionAlertsProps = {
  alerts: ExhibitionAlert[];
};

export function ExhibitionAlerts({ alerts }: ExhibitionAlertsProps) {
  if (alerts.length === 0) {
    return null;
  }

  return (
    <section className="mt-5" aria-label="알림">
    <h2 className="font-medium text-[1.05rem] leading-snug">알림</h2>
      <ul className="mt-2.5 space-y-2">
        {alerts.map((alert) => (
          <li key={alert.exhibitionId}>
            <Link
              href={`/exhibitions/${alert.exhibitionId}`}
              className="museum-card flex items-center gap-3 px-3.5 py-2.5 transition-colors hover:bg-[hsl(36_28%_97%)]"
            >
              <CalendarClock
                className="h-4 w-4 shrink-0 text-foreground/50"
                strokeWidth={1.35}
                aria-hidden
              />
              <div className="min-w-0 flex-1">
                <p className="text-[10px] tracking-[0.18em] text-muted-foreground">
                  {alert.kicker}
                </p>
                <p className="mt-0.5 truncate break-keep text-[0.95rem] leading-snug text-foreground">
                  {alert.title}
                </p>
                <p className="mt-0.5 text-[11px] tracking-wide text-muted-foreground">
                  {alert.body}
                </p>
              </div>
              <span className="shrink-0 text-[11px] tracking-wide text-foreground/70">
                보러 가기
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
