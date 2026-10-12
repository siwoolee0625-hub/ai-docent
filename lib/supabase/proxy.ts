import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import {
  isAuthCallbackPath,
  isExhibitionVisitPath,
  isProtectedAppPath,
  pathMatches,
} from "@/lib/auth-paths";
import {
  DEMO_COOKIE_NAME,
  DEMO_COOKIE_OPTIONS,
  DEMO_COOKIE_VALUE,
  isDemoRequest,
  isEnteringDemoRequest,
  shouldClearDemoModeCookie,
} from "@/lib/demo-mode";
import { hasEnvVars } from "../utils";

function redirectWithCookies(
  request: NextRequest,
  supabaseResponse: NextResponse,
  pathname: string,
) {
  const url = request.nextUrl.clone();
  url.pathname = pathname;
  const response = NextResponse.redirect(url);
  supabaseResponse.cookies.getAll().forEach((cookie) => {
    response.cookies.set(cookie);
  });
  return response;
}

function hasVerifiedSession(claims: unknown) {
  if (!claims || typeof claims !== "object") {
    return false;
  }

  if (!("email_verified" in claims)) {
    return true;
  }

  return (claims as { email_verified?: boolean }).email_verified !== false;
}

export async function updateSession(request: NextRequest) {
  const pathname = request.nextUrl.pathname;
  const enteringDemo = isEnteringDemoRequest(request);
  const clearingDemo = shouldClearDemoModeCookie(request);

  if (clearingDemo) {
    request.cookies.delete(DEMO_COOKIE_NAME);
  }

  let supabaseResponse = NextResponse.next({
    request,
  });

  // If the env vars are not set, skip proxy check. You can remove this
  // once you setup the project.
  if (!hasEnvVars) {
    applyDemoCookie(supabaseResponse, enteringDemo, clearingDemo);
    return supabaseResponse;
  }

  if (pathname === "/" && request.nextUrl.searchParams.has("code")) {
    const url = request.nextUrl.clone();
    url.pathname = "/auth/callback";
    const response = NextResponse.redirect(url);
    applyDemoCookie(response, enteringDemo, clearingDemo);
    return response;
  }

  // With Fluid compute, don't put this client in a global environment
  // variable. Always create a new one on each request.
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value),
          );
          supabaseResponse = NextResponse.next({
            request,
          });
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options),
          );
        },
      },
    },
  );

  // Do not run code between createServerClient and
  // supabase.auth.getClaims(). A simple mistake could make it very hard to debug
  // issues with users being randomly logged out.

  // IMPORTANT: If you remove getClaims() and you use server-side rendering
  // with the Supabase client, your users may be randomly logged out.
  const { data } = await supabase.auth.getClaims();
  const user = data?.claims;
  const authenticated = hasVerifiedSession(user);

  if (isAuthCallbackPath(pathname)) {
    applyDemoCookie(supabaseResponse, enteringDemo, clearingDemo);
    return supabaseResponse;
  }

  applyDemoCookie(supabaseResponse, enteringDemo, clearingDemo);

  const demo = isDemoRequest(request);

  // Normal-app settings, visit records, and Taste Starter only.
  // Frozen demo must not expose these routes.
  if (
    (pathMatches(pathname, "/settings") ||
      pathMatches(pathname, "/visits") ||
      isExhibitionVisitPath(pathname)) &&
    demo
  ) {
    return redirectWithCookies(request, supabaseResponse, "/home");
  }

  if (demo && pathMatches(pathname, "/taste/starter")) {
    return redirectWithCookies(request, supabaseResponse, "/taste");
  }

  if (isProtectedAppPath(pathname) && !authenticated && !demo) {
    return redirectWithCookies(request, supabaseResponse, "/");
  }

  if (pathname === "/" && authenticated) {
    return redirectWithCookies(request, supabaseResponse, "/home");
  }

  // IMPORTANT: You *must* return the supabaseResponse object as it is.
  // If you're creating a new response object with NextResponse.next() make sure to:
  // 1. Pass the request in it, like so:
  //    const myNewResponse = NextResponse.next({ request })
  // 2. Copy over the cookies, like so:
  //    myNewResponse.cookies.setAll(supabaseResponse.cookies.getAll())
  // 3. Change the myNewResponse object to fit your needs, but avoid changing
  //    the cookies!
  // 4. Finally:
  //    return myNewResponse
  // If this is not done, you may be causing the browser and server to go out
  // of sync and terminate the user's session prematurely!

  return supabaseResponse;
}

function applyDemoCookie(
  response: NextResponse,
  enteringDemo: boolean,
  clearingDemo: boolean,
) {
  if (enteringDemo) {
    attachDemoCookie(response);
    return;
  }

  if (clearingDemo) {
    expireDemoCookie(response);
  }
}

function attachDemoCookie(response: NextResponse) {
  response.cookies.set({
    name: DEMO_COOKIE_NAME,
    value: DEMO_COOKIE_VALUE,
    ...DEMO_COOKIE_OPTIONS,
  });
}

function expireDemoCookie(response: NextResponse) {
  response.cookies.delete({
    name: DEMO_COOKIE_NAME,
    path: "/",
    sameSite: "lax",
    httpOnly: false,
  });
}
