import Link from "next/link";

export default function NotFound() {
  return (
    <div className="page-screen">
      <p className="text-[10px] tracking-[0.28em] text-muted-foreground">
        찾을 수 없음
      </p>
      <h1 className="mt-1.5 type-page-title break-keep">
        작품을 찾지 못했습니다
      </h1>
      <p className="mt-2 text-[13px] leading-relaxed text-muted-foreground">
        목록으로 돌아가 다른 작품을 골라 주세요.
      </p>
      <Link
        href="/explore"
        className="mt-4 inline-flex min-h-11 items-center text-[13px] tracking-wide text-foreground/80 underline decoration-border underline-offset-4 hover:text-foreground"
      >
        탐색으로 이동
      </Link>
    </div>
  );
}
