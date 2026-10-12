import Link from "next/link";

export default function Page() {
  return (
    <div className="px-5 pt-16 pb-12">
      <p className="text-[11px] tracking-[0.22em] text-muted-foreground uppercase">
        AI DOCENT
      </p>
      <h1 className="type-page-title mt-4">
        인증 메일을 보냈어요.
      </h1>
      <p className="mt-4 max-w-[22rem] text-sm leading-relaxed text-muted-foreground">
        메일에서 인증을 완료한 뒤 로그인해 주세요.
      </p>
      <Link
        href="/"
        className="mt-10 flex h-12 items-center justify-center bg-foreground text-sm tracking-wide text-[hsl(var(--background))]"
      >
        로그인으로 돌아가기
      </Link>
    </div>
  );
}
