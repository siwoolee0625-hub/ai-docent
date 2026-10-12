"use client";

import { mapAuthError, unknownToAuthError } from "@/lib/auth-errors";
import { safeAuthNextPath } from "@/lib/auth-paths";
import { getPostAuthPath } from "@/lib/onboarding";
import { getBrowserOrigin } from "@/lib/site-url";
import { createClient } from "@/lib/supabase/client";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState, type FormEvent } from "react";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function AuthScreen() {
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [awaitingVerification, setAwaitingVerification] = useState(false);
  const searchParams = useSearchParams();
  const nextPath = safeAuthNextPath(searchParams.get("next"));

  function destinationAfterAuth(
    userId: string | null | undefined,
    tasteStatus: unknown,
  ): string {
    const defaultPath = getPostAuthPath(userId, tasteStatus);
    if (defaultPath === "/onboarding") {
      return defaultPath;
    }
    return nextPath ?? defaultPath;
  }

  function leaveAuthScreen(
    userId: string | null | undefined,
    tasteStatus: unknown,
  ) {
    window.location.assign(destinationAfterAuth(userId, tasteStatus));
  }

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setError(null);

    if (!EMAIL_PATTERN.test(email.trim())) {
      setError("올바른 이메일 주소를 입력해 주세요.");
      return;
    }

    const supabase = createClient();
    setIsLoading(true);
    let navigated = false;

    try {
      if (mode === "login") {
        const { data, error: signInError } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        });
        if (signInError) {
          throw signInError;
        }
        navigated = true;
        leaveAuthScreen(
          data.user?.id,
          data.user?.user_metadata?.taste_starter_status,
        );
        return;
      }

      const { data, error: signUpError } = await supabase.auth.signUp({
        email: email.trim(),
        password,
        options: {
          emailRedirectTo: `${getBrowserOrigin()}/auth/confirm`,
        },
      });
      if (signUpError) {
        throw signUpError;
      }

      if (data.user?.identities && data.user.identities.length === 0) {
        setError("이미 가입된 이메일입니다.");
        return;
      }

      const confirmed = Boolean(data.user?.email_confirmed_at);
      if (data.session && !confirmed) {
        await supabase.auth.signOut();
      }

      if (data.session && confirmed) {
        navigated = true;
        leaveAuthScreen(
          data.user?.id,
          data.user?.user_metadata?.taste_starter_status,
        );
        return;
      }

      setAwaitingVerification(true);
    } catch (caught) {
      setError(mapAuthError(unknownToAuthError(caught)));
    } finally {
      if (!navigated) {
        setIsLoading(false);
      }
    }
  };

  if (awaitingVerification) {
    return (
      <div className="px-5 pt-16 pb-12">
        <p className="type-wordmark text-foreground">
          AI DOCENT
        </p>
        <h1 className="type-editorial-title mt-4">
          인증 메일을 보냈어요.
        </h1>
        <p className="mt-4 max-w-[22rem] text-sm leading-relaxed text-muted-foreground">
          메일에서 인증을 완료한 뒤 로그인해 주세요.
        </p>
        <button
          type="button"
          className="mt-10 flex h-12 w-full items-center justify-center bg-foreground text-sm font-medium tracking-wide text-[hsl(var(--background))]"
          onClick={() => {
            setAwaitingVerification(false);
            setMode("login");
            setPassword("");
          }}
        >
          로그인으로 돌아가기
        </button>
      </div>
    );
  }

  return (
    <div className="px-5 pt-16 pb-12">
      <p className="type-wordmark text-foreground">
        AI DOCENT
      </p>
      <h1 className="type-editorial-title mt-4">
        작품 앞에서,
        <br />
        궁금함이 생기는 순간
      </h1>
      <p className="mt-4 max-w-[22rem] text-sm leading-relaxed text-muted-foreground">
        사진 한 장으로 작품을 찾고,
        <br />
        AI 도슨트와 이야기를 시작해보세요.
      </p>

      <form className="mt-12" onSubmit={handleSubmit}>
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

        <label
          className="mt-6 block text-[11px] tracking-[0.16em] text-muted-foreground uppercase"
          htmlFor="password"
        >
          비밀번호
        </label>
        <input
          id="password"
          type="password"
          autoComplete={mode === "login" ? "current-password" : "new-password"}
          required
          minLength={6}
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          className="mt-2 h-12 w-full border border-border bg-transparent px-3 text-sm outline-none focus:border-foreground"
        />

        {error ? (
          <p className="mt-4 text-sm leading-relaxed text-red-700" role="alert">
            {error}
          </p>
        ) : null}

        <button
          type="submit"
          disabled={isLoading}
          className="mt-8 flex h-12 w-full items-center justify-center bg-foreground text-sm font-medium tracking-wide text-[hsl(var(--background))] disabled:opacity-60"
        >
          {isLoading
            ? mode === "login"
              ? "로그인 중..."
              : "가입 중..."
            : mode === "login"
              ? "로그인"
              : "회원가입"}
        </button>
      </form>

      <div className="mt-6 flex flex-col items-start gap-3 text-sm">
        <button
          type="button"
          className="text-muted-foreground underline decoration-border underline-offset-4 hover:text-foreground"
          onClick={() => {
            setMode(mode === "login" ? "signup" : "login");
            setError(null);
          }}
        >
          {mode === "login" ? "회원가입" : "이미 계정이 있으신가요? 로그인"}
        </button>
        <Link
          href="/auth/forgot-password"
          className="text-muted-foreground underline decoration-border underline-offset-4 hover:text-foreground"
        >
          비밀번호 찾기
        </Link>
      </div>
    </div>
  );
}
