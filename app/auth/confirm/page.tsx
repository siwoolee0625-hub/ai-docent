import {
  confirmErrorMessage,
  mapConfirmError,
  unknownToAuthError,
} from "@/lib/auth-errors";
import { createClient } from "@/lib/supabase/server";
import { loadTasteStarterStatus } from "@/lib/taste-starter.server";
import { type EmailOtpType } from "@supabase/supabase-js";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";

const OTP_TYPES: EmailOtpType[] = [
  "signup",
  "invite",
  "magiclink",
  "recovery",
  "email_change",
  "email",
];

function isEmailOtpType(value: string): value is EmailOtpType {
  return OTP_TYPES.includes(value as EmailOtpType);
}

function ConfirmError({ reason }: { reason: string }) {
  return (
    <div className="px-5 pt-16 pb-12">
      <p className="text-[11px] tracking-[0.22em] text-muted-foreground uppercase">
        AI DOCENT
      </p>
      <h1 className="type-page-title mt-4">
        인증을 완료하지 못했어요
      </h1>
      <p className="mt-4 max-w-[22rem] text-sm leading-relaxed text-muted-foreground" role="alert">
        {confirmErrorMessage(reason)}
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

async function ConfirmFromParams({
  searchParams,
}: {
  searchParams: Promise<{
    token_hash?: string;
    type?: string;
    next?: string;
    error?: string;
    code?: string;
  }>;
}) {
  const params = await searchParams;

  if (params.error) {
    return <ConfirmError reason={params.error} />;
  }

  const supabase = await createClient();

  if (params.code) {
    let exchangeError: ReturnType<typeof unknownToAuthError> | null = null;
    try {
      const { error } = await supabase.auth.exchangeCodeForSession(params.code);
      if (error) {
        exchangeError = unknownToAuthError(error);
      }
    } catch (caught) {
      return <ConfirmError reason={mapConfirmError(unknownToAuthError(caught))} />;
    }

    if (!exchangeError) {
      const next = params.next;
      if (next && next.startsWith("/") && !next.startsWith("//") && next !== "/") {
        redirect(next);
      }
      redirect(await defaultPostAuthPath());
    }
    return <ConfirmError reason={mapConfirmError(exchangeError)} />;
  }

  const tokenHash = params.token_hash;
  const type = params.type;

  if (!tokenHash || !type || !isEmailOtpType(type)) {
    return <ConfirmError reason="invalid" />;
  }

  try {
    const { error } = await supabase.auth.verifyOtp({
      type,
      token_hash: tokenHash,
    });
    if (error) {
      return <ConfirmError reason={mapConfirmError(unknownToAuthError(error))} />;
    }
  } catch (caught) {
    return <ConfirmError reason={mapConfirmError(unknownToAuthError(caught))} />;
  }

  const next = params.next;
  if (next && next.startsWith("/") && !next.startsWith("//") && next !== "/") {
    redirect(next);
  }
  redirect(await defaultPostAuthPath());
}

async function defaultPostAuthPath(): Promise<"/home" | "/onboarding"> {
  const status = await loadTasteStarterStatus();
  return status ? "/home" : "/onboarding";
}

export default function ConfirmPage({
  searchParams,
}: {
  searchParams: Promise<{
    token_hash?: string;
    type?: string;
    next?: string;
    error?: string;
    code?: string;
  }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="px-5 pt-16 pb-12">
          <p className="text-[11px] tracking-[0.22em] text-muted-foreground uppercase">
            AI DOCENT
          </p>
          <p className="mt-6 text-sm text-muted-foreground">인증을 확인하고 있어요...</p>
        </div>
      }
    >
      <ConfirmFromParams searchParams={searchParams} />
    </Suspense>
  );
}
