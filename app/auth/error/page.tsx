import { confirmErrorMessage, mapAuthError, unknownToAuthError } from "@/lib/auth-errors";
import Link from "next/link";
import { Suspense } from "react";

async function ErrorContent({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const params = await searchParams;
  const raw = params.error ?? "";
  const message =
    raw === "expired" || raw === "invalid" || raw === "network"
      ? confirmErrorMessage(raw)
      : raw
        ? mapAuthError(unknownToAuthError({ message: raw }))
        : "요청을 처리하지 못했습니다. 잠시 후 다시 시도해 주세요.";

  return (
    <p className="mt-4 max-w-[22rem] text-sm leading-relaxed text-muted-foreground" role="alert">
      {message}
    </p>
  );
}

export default function Page({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  return (
    <div className="px-5 pt-16 pb-12">
      <p className="text-[11px] tracking-[0.22em] text-muted-foreground uppercase">
        AI DOCENT
      </p>
      <h1 className="type-page-title mt-4">
        인증을 완료하지 못했어요
      </h1>
      <Suspense>
        <ErrorContent searchParams={searchParams} />
      </Suspense>
      <Link
        href="/"
        className="mt-10 flex h-12 items-center justify-center bg-foreground text-sm tracking-wide text-[hsl(var(--background))]"
      >
        로그인으로 돌아가기
      </Link>
    </div>
  );
}
