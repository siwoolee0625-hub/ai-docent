// FROZEN WANTED DEMO — do not modify unless explicitly requested
import { Archive, Compass, ScanLine, Sparkles } from "lucide-react";
import Link from "next/link";
import type { LucideIcon } from "lucide-react";

const ACTION_CARDS = [
  {
    href: "/scan",
    title: "작품 찾기",
    description: "사진으로 찾아보세요",
    icon: ScanLine,
  },
  {
    href: "/explore",
    title: "작품 탐색",
    description: "소장 작품을 둘러보세요",
    icon: Compass,
  },
  {
    href: "/taste",
    title: "취향 추천",
    description: "저장한 취향으로",
    icon: Sparkles,
  },
  {
    href: "/collections",
    title: "내 보관함",
    description: "저장한 작품과 컬렉션",
    icon: Archive,
  },
] as const satisfies ReadonlyArray<{
  href: string;
  title: string;
  description: string;
  icon: LucideIcon;
}>;

const BROWSE_PILLS = [
  { href: "/explore#famous", label: "유명 작품" },
  { href: "/explore?scope=한국", label: "한국 작품" },
  { href: "/exhibitions", label: "전시 추천" },
] as const;

export function HomeActionGrid() {
  return (
    <nav aria-label="바로가기" className="px-5">
      <ul className="grid grid-cols-2 gap-2.5">
        {ACTION_CARDS.map((item) => {
          const Icon = item.icon;
          return (
            <li key={item.href}>
              <Link
                href={item.href}
                prefetch
                className="museum-card flex min-h-[4.75rem] flex-col justify-between px-3.5 py-2.5 transition-colors hover:bg-[hsl(36_28%_97%)]"
              >
                <Icon
                  className="h-[18px] w-[18px] text-foreground/70"
                  strokeWidth={1.35}
                />
                <div>
                  <p className="text-[13px] tracking-wide text-foreground">
                    {item.title}
                  </p>
                  <p className="mt-0.5 text-[11px] leading-relaxed text-muted-foreground">
                    {item.description}
                  </p>
                </div>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

export function HomeBrowsePills() {
  return (
    <nav aria-label="더 둘러보기" className="px-5">
      <ul className="flex flex-wrap gap-2">
        {BROWSE_PILLS.map((item) => (
          <li key={item.href}>
            <Link
              href={item.href}
              prefetch
              className="inline-flex min-h-9 items-center rounded-full border border-foreground/10 bg-[hsl(var(--card))] px-3.5 text-[12px] tracking-wide text-foreground/80 hover:border-foreground/20 hover:text-foreground"
            >
              {item.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
