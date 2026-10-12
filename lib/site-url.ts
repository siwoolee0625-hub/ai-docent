export const PRODUCTION_SITE_URL = "https://ai-docent-ten.vercel.app";

function stripTrailingSlash(url: string) {
  return url.replace(/\/$/, "");
}

function withHttps(hostOrUrl: string) {
  if (hostOrUrl.startsWith("http://") || hostOrUrl.startsWith("https://")) {
    return stripTrailingSlash(hostOrUrl);
  }
  return `https://${stripTrailingSlash(hostOrUrl)}`;
}

function normalizeOrigin(hostOrUrl: string) {
  const trimmed = hostOrUrl.trim();
  if (!trimmed) {
    return null;
  }

  try {
    const withProtocol =
      trimmed.startsWith("http://") || trimmed.startsWith("https://")
        ? trimmed
        : isLocalHostname(trimmed.split("/")[0] ?? trimmed)
          ? `http://${trimmed}`
          : withHttps(trimmed);
    const url = new URL(withProtocol);
    if (url.protocol !== "http:" && url.protocol !== "https:") {
      return null;
    }
    return stripTrailingSlash(url.origin);
  } catch {
    return null;
  }
}

function hostnameOf(origin: string) {
  try {
    return new URL(origin).hostname.toLowerCase();
  } catch {
    return "";
  }
}

function isLocalHostname(host: string) {
  const hostname = host.replace(/:\d+$/, "").toLowerCase();
  return (
    hostname === "localhost" ||
    hostname === "127.0.0.1" ||
    hostname === "::1" ||
    hostname === "[::1]"
  );
}

export function isLocalhostOrigin(origin: string) {
  return isLocalHostname(hostnameOf(origin));
}

function isVercelPreviewOrigin(origin: string) {
  const host = hostnameOf(origin);
  return host.endsWith(".vercel.app") && host.includes("-git-");
}

function allowLocalShareOrigin() {
  return (
    process.env.VERCEL_ENV !== "production" &&
    process.env.NODE_ENV !== "production"
  );
}

/**
 * Canonical site origin for server-side absolute URLs.
 * Production never falls back to localhost.
 */
export function getSiteUrl() {
  const explicit = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (explicit) {
    return withHttps(explicit);
  }

  if (process.env.VERCEL_ENV === "production") {
    const productionHost = process.env.VERCEL_PROJECT_PRODUCTION_URL?.trim();
    if (productionHost) {
      return withHttps(productionHost);
    }
    return PRODUCTION_SITE_URL;
  }

  if (process.env.VERCEL_URL) {
    return withHttps(process.env.VERCEL_URL);
  }

  return "http://localhost:3000";
}

/**
 * Public origin used when sharing artwork/exhibition links.
 * Never uses Vercel preview URLs. Localhost is allowed only in local development.
 */
export function getCanonicalShareOrigin() {
  const explicit = normalizeOrigin(process.env.NEXT_PUBLIC_SITE_URL ?? "");
  if (explicit) {
    if (isLocalhostOrigin(explicit)) {
      if (allowLocalShareOrigin()) {
        return explicit;
      }
    } else if (!isVercelPreviewOrigin(explicit)) {
      return explicit;
    }
  }

  const productionHost = normalizeOrigin(
    process.env.VERCEL_PROJECT_PRODUCTION_URL ?? "",
  );
  if (
    productionHost &&
    !isLocalhostOrigin(productionHost) &&
    !isVercelPreviewOrigin(productionHost)
  ) {
    return productionHost;
  }

  if (allowLocalShareOrigin()) {
    return "http://localhost:3000";
  }

  return PRODUCTION_SITE_URL;
}

/** Browser origin of the current page. Safe for auth redirect URLs. */
export function getBrowserOrigin() {
  return window.location.origin;
}
