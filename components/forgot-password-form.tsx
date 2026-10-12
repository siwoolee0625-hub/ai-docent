"use client";

import { mapAuthError, unknownToAuthError } from "@/lib/auth-errors";
import { getBrowserOrigin } from "@/lib/site-url";
import { createClient } from "@/lib/supabase/client";
import Link from "next/link";
import { useState, type FormEvent } from "react";

export function ForgotPasswordForm() {
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const handleForgotPassword = async (event: FormEvent) => {
    event.preventDefault();
    const supabase = createClient();
    setIsLoading(true);
    setError(null);

    try {
      const { error: resetError } = await supabase.auth.resetPasswordForEmail(
        email,
        {
          redirectTo: `${getBrowserOrigin()}/auth/callback?next=/auth/update-password`,
        },
      );
      if (resetError) throw resetError;
      setSuccess(true);
    } catch (caught) {
      setError(mapAuthError(unknownToAuthError(caught)));
    } finally {
      setIsLoading(false);
    }
  };

  if (success) {
    return (
      <div className="px-5 pt-16 pb-12">
        <p className="type-wordmark text-foreground">
          AI DOCENT
        </p>
        <h1 className="type-page-title mt-4">
          재설정 메일을 보냈어요
        </h1>
        <p className="mt-4 max-w-[22rem] text-sm leading-relaxed text-muted-foreground">
          메일함에서 비밀번호 재설정 링크를 확인해 주세요.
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

  return (
    <div className="px-5 pt-16 pb-12">
      <p className="type-wordmark text-foreground">
        AI DOCENT
      </p>
      <h1 className="type-page-title mt-4">
        비밀번호 찾기
      </h1>
      <p className="mt-4 max-w-[22rem] text-sm leading-relaxed text-muted-foreground">
        가입한 이메일을 입력하면 재설정 링크를 보내드려요.
      </p>
      <form className="mt-12" onSubmit={handleForgotPassword}>
        <label className="block text-[11px] tracking-[0.16em] text-muted-foreground uppercase" htmlFor="email">
          이메일
        </label>
        <input
          id="email"
          type="email"
          autoComplete="email"
          required
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          className="mt-2 h-12 w-full border border-border bg-transparent px-3 text-sm outline-none focus:border-foreground"
          placeholder="you@example.com"
        />
        {error ? (
          <p className="mt-4 text-sm leading-relaxed text-red-700" role="alert">
            {error}
          </p>
        ) : null}
        <button
          type="submit"
          disabled={isLoading}
          className="mt-8 flex h-12 w-full items-center justify-center bg-foreground text-sm tracking-wide text-[hsl(var(--background))] disabled:opacity-60"
        >
          {isLoading ? "보내는 중..." : "재설정 메일 보내기"}
        </button>
      </form>
      <Link
        href="/"
        className="mt-6 inline-block text-sm text-muted-foreground underline decoration-border underline-offset-4 hover:text-foreground"
      >
        로그인으로 돌아가기
      </Link>
    </div>
  );
}
