"use client";

import { cn } from "@/lib/utils";
import { Archive, Camera, Home, Landmark } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

const ITEMS = [
  { href: "/home", label: "홈", icon: Home },
  { href: "/scan", label: "작품찾기", icon: Camera },
  { href: "/exhibitions", label: "전시", icon: Landmark },
  { href: "/collections", label: "보관함", icon: Archive },
] as const;

export function BottomNav() {
  const pathname = usePathname();

  return (
    <nav aria-label="주요 메뉴" className="app-bottom-nav">
      <div className="h-px bg-foreground/[0.06]" aria-hidden />
      <ul className="grid grid-cols-4 px-4 pb-[max(0.45rem,env(safe-area-inset-bottom))] pt-1.5">
        {ITEMS.map((item) => {
          const active =
            item.href === "/home"
              ? pathname === "/home"
              : pathname.startsWith(item.href);
          const Icon = item.icon;

          return (
            <li key={item.href}>
              <Link
                href={item.href === "/scan" ? "/scan?new=1" : item.href}
                prefetch
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex min-h-11 flex-col items-center justify-center gap-1 py-1 text-[11px] tracking-[0.04em] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand",
                  active ? "text-brand" : "text-muted-foreground hover:text-foreground",
                )}
              >
                <Icon
                  className="h-[17px] w-[17px]"
                  strokeWidth={active ? 1.7 : 1.3}
                />
                <span className="relative">
                  {item.label}
                  <span
                    className={cn(
                      "absolute inset-x-1.5 -bottom-1 h-px bg-brand transition-opacity",
                      active ? "opacity-100" : "opacity-0",
                    )}
                    aria-hidden
                  />
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
