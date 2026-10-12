import Link from "next/link";
import { TASTE_STARTER_PATH } from "@/lib/taste-starter";

export function TasteStarterEntryCta() {
  return (
    <div className="mt-4 max-w-[22rem]">
      <Link
        href={TASTE_STARTER_PATH}
        prefetch
        className="inline-block min-h-9 text-[1.02rem] leading-snug text-foreground underline decoration-border underline-offset-4 hover:text-foreground"
      >
        내 취향 찾아보기
      </Link>
      <p className="mt-1.5 text-[13px] leading-relaxed text-muted-foreground">
        마음에 드는 작품을 골라 추천을 시작해보세요.
      </p>
    </div>
  );
}

export function TasteStarterRetakeLink({ className }: { className?: string }) {
  return (
    <Link
      href={TASTE_STARTER_PATH}
      prefetch
      className={
        className ??
        "mt-3 inline-block min-h-9 text-[12px] tracking-wide text-muted-foreground underline decoration-border underline-offset-4 hover:text-foreground"
      }
    >
      취향 다시 고르기
    </Link>
  );
}

