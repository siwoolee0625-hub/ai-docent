import { createClient } from "@/lib/supabase/server";
import { loadTasteStarterStatus } from "@/lib/taste-starter.server";
import { NextResponse, type NextRequest } from "next/server";

function safeNextPath(next: string | null) {
  if (next && next.startsWith("/") && !next.startsWith("//")) {
    return next === "/" ? "/home" : next;
  }
  return "/onboarding";
}

export async function GET(request: NextRequest) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  const next = safeNextPath(searchParams.get("next"));

  if (code) {
    const supabase = await createClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) {
      const destination =
        next === "/onboarding" && (await loadTasteStarterStatus())
          ? "/home"
          : next;
      return NextResponse.redirect(`${origin}${destination}`);
    }

    const reason = error.message.toLowerCase().includes("expired")
      ? "expired"
      : "invalid";
    return NextResponse.redirect(`${origin}/auth/confirm?error=${reason}`);
  }

  return NextResponse.redirect(`${origin}/auth/confirm?error=invalid`);
}
