"use client";

import { cn } from "@/lib/utils";
import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";

export function LogoutButton({ className }: { className?: string }) {
  const router = useRouter();

  const logout = async () => {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/");
  };

  return (
    <button
      type="button"
      onClick={() => {
        void logout();
      }}
      className={cn(
        "min-h-9 text-xs tracking-wide text-muted-foreground underline decoration-border underline-offset-4 hover:text-foreground",
        className,
      )}
    >
      로그아웃
    </button>
  );
}
