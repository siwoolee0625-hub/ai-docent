export const DEMO_COOKIE_NAME = "ai-docent-demo";
export const DEMO_COOKIE_VALUE = "1";
export const DEMO_QUERY_PARAM = "demo";
export const DEMO_MODE_EVENT = "ai-docent-demo-changed";
export const DEMO_HOME_PATH = "/home";
export const DEMO_ENTRY_PATH = "/demo";
export const DEMO_LOGIN_PATH = "/";

export const DEMO_COOKIE_OPTIONS = {
  path: "/",
  sameSite: "lax" as const,
  httpOnly: false,
};

export function isDemoPath(pathname: string) {
  return pathname === DEMO_ENTRY_PATH || pathname.startsWith(`${DEMO_ENTRY_PATH}/`);
}

export function isDemoQueryEnabled(searchParams: URLSearchParams) {
  return searchParams.get(DEMO_QUERY_PARAM) === "1";
}

type DemoRequestLike = {
  cookies: {
    get(name: string): { value: string } | undefined;
  };
  nextUrl: {
    pathname: string;
    searchParams: URLSearchParams;
  };
  headers?: {
    get(name: string): string | null;
  };
};

export function isDemoRequest(request: DemoRequestLike) {
  return (
    request.cookies.get(DEMO_COOKIE_NAME)?.value === DEMO_COOKIE_VALUE ||
    isDemoPath(request.nextUrl.pathname) ||
    isDemoQueryEnabled(request.nextUrl.searchParams)
  );
}

export function isEnteringDemoRequest(request: DemoRequestLike) {
  return (
    isDemoPath(request.nextUrl.pathname) ||
    isDemoQueryEnabled(request.nextUrl.searchParams)
  );
}

/** Typed/direct `/` is a normal-app entry. Internal demo routes such as `/home` keep demo mode. */
export function isNormalAppRootRequest(request: DemoRequestLike) {
  return request.nextUrl.pathname === "/" && !isEnteringDemoRequest(request);
}

function isFullDocumentRequest(request: DemoRequestLike) {
  const dest = request.headers?.get("sec-fetch-dest");
  const mode = request.headers?.get("sec-fetch-mode");

  // Next.js strips `rsc` / `next-router-prefetch` before proxy.ts. Prefetch and
  // client RSC navigations use dest=empty; typed URL / refresh use document.
  if (dest === "empty" || dest === "script") {
    return false;
  }
  if (mode === "cors" || mode === "no-cors") {
    return false;
  }

  return dest === "document" || dest == null || dest === "";
}

/** Clear demo only on a real `/` document entry, never on prefetch or other app paths. */
export function shouldClearDemoModeCookie(request: DemoRequestLike) {
  return isNormalAppRootRequest(request) && isFullDocumentRequest(request);
}

export function isDemoModeClient(): boolean {
  if (typeof document === "undefined") {
    return false;
  }

  return document.cookie.split(";").some((part) => {
    const [name, value] = part.trim().split("=");
    return name === DEMO_COOKIE_NAME && value === DEMO_COOKIE_VALUE;
  });
}

/** Client helper: true when the Wanted demo cookie is set. */
export function isDemoMode(): boolean {
  return isDemoModeClient();
}

export function setDemoModeCookie(enabled: boolean) {
  if (typeof document === "undefined") {
    return;
  }

  if (enabled) {
    document.cookie = `${DEMO_COOKIE_NAME}=${DEMO_COOKIE_VALUE}; Path=/; SameSite=Lax`;
  } else {
    document.cookie = `${DEMO_COOKIE_NAME}=; Path=/; Max-Age=0; SameSite=Lax`;
  }
}

export function notifyDemoModeChanged() {
  if (typeof window === "undefined") {
    return;
  }
  window.dispatchEvent(new Event(DEMO_MODE_EVENT));
}
