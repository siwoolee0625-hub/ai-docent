const PROTECTED_PREFIXES = [
  "/home",
  "/onboarding",
  "/scan",
  "/explore",
  "/collections",
  "/taste",
  "/history",
  "/visits",
  "/settings",
  "/protected",
] as const;

export function pathMatches(pathname: string, route: string) {
  return pathname === route || pathname.startsWith(`${route}/`);
}

export function isProtectedAppPath(pathname: string) {
  if (PROTECTED_PREFIXES.some((route) => pathMatches(pathname, route))) {
    return true;
  }
  return isExhibitionVisitPath(pathname);
}

export function isExhibitionVisitPath(pathname: string) {
  return /^\/exhibitions\/[^/]+\/visit\/?$/.test(pathname);
}

export function isAuthCallbackPath(pathname: string) {
  return pathname === "/auth" || pathname.startsWith("/auth/");
}

export function isOnboardingPath(pathname: string) {
  return pathMatches(pathname, "/onboarding") || pathMatches(pathname, "/demo");
}

export function isAuthChromeHiddenPath(pathname: string) {
  return pathname === "/" || isAuthCallbackPath(pathname) || isOnboardingPath(pathname);
}

export function safeAuthNextPath(next: string | null | undefined): string | null {
  if (!next || !next.startsWith("/") || next.startsWith("//") || next.includes("\\")) {
    return null;
  }
  if (next === "/") {
    return "/home";
  }
  if (isAuthCallbackPath(next) || isOnboardingPath(next)) {
    return null;
  }
  return next;
}
