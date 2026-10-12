"use client";

import { mapAuthError, unknownToAuthError } from "@/lib/auth-errors";
import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";

export function UpdatePasswordForm() {
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();

  const handleUpdatePassword = async (event: FormEvent) => {
    event.preventDefault();
    const supabase = createClient();
    setIsLoading(true);
    setError(null);

    try {
      const { error: updateError } = await supabase.auth.updateUser({
        password,
      });
      if (updateError) throw updateError;
      router.push("/home");
      router.refresh();
    } catch (caught) {
      setError(mapAuthError(unknownToAuthError(caught)));
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="px-5 pt-16 pb-12">
      <p className="type-wordmark text-foreground">
        AI DOCENT
      </p>
      <h1 className="type-page-title mt-4">
        새 비밀번호
      </h1>
      <p className="mt-4 max-w-[22rem] text-sm leading-relaxed text-muted-foreground">
        새로운 비밀번호를 입력해 주세요.
      </p>
      <form className="mt-12" onSubmit={handleUpdatePassword}>
        <label
          className="block text-[11px] tracking-[0.16em] text-muted-foreground uppercase"
          htmlFor="password"
        >
          비밀번호
        </label>
        <input
          id="password"
          type="password"
          autoComplete="new-password"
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
          className="mt-8 flex h-12 w-full items-center justify-center bg-foreground text-sm tracking-wide text-[hsl(var(--background))] disabled:opacity-60"
        >
          {isLoading ? "저장 중..." : "비밀번호 저장"}
        </button>
      </form>
    </div>
  );
}
