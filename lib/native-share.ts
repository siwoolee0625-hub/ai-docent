import { registerPlugin } from "@capacitor/core";
import { isNativeApp } from "@/lib/device-permission-client";
import type { SharePayload } from "@/lib/share";

export type ShareResult = "shared" | "cancelled" | "copied" | "manual";

export type ShareAdapters = {
  isNativeApp?: () => boolean;
  /**
   * Resolves "unavailable" when the OS share plugin cannot run, so the
   * caller can try the Web Share API. Cancellation and other failures throw.
   */
  nativeShare?: (data: SharePayload) => Promise<"shared" | "unavailable">;
  hasWebShare?: () => boolean;
  share?: (data: SharePayload) => Promise<void>;
  copy?: (text: string) => Promise<boolean>;
};

type CapacitorSharePlugin = {
  share: (options: {
    title?: string;
    text?: string;
    url?: string;
  }) => Promise<void>;
};

let capacitorSharePlugin: CapacitorSharePlugin | null = null;

/**
 * Capacitor adapter for the official Share plugin.
 *
 * `@capacitor/share` is installed so the Android shell includes the native
 * plugin. This file registers that same "Share" plugin and calls
 * `share({ title, text, url })`. No Kakao SDK, Instagram SDK, or extra OS
 * permission.
 *
 * Do not also import `{ Share } from "@capacitor/share"`. Capacitor rejects a
 * second registration of "Share". Dismissing the sheet rejects with
 * "Share canceled" and must not copy.
 */
export function preloadNativeShare() {
  if (!isNativeApp() || capacitorSharePlugin) {
    return;
  }
  capacitorSharePlugin = registerPlugin<CapacitorSharePlugin>("Share");
}

export function isShareCancellation(error: unknown) {
  if (errorName(error) === "AbortError") {
    return true;
  }
  const message = errorMessage(error).trim().toLowerCase();
  return message === "share canceled" || message === "share cancelled";
}

export async function shareOrCopy(
  payload: SharePayload,
  adapters: ShareAdapters = {},
): Promise<ShareResult> {
  const native = adapters.isNativeApp ?? isNativeApp;
  const hasWebShare = adapters.hasWebShare ?? defaultHasWebShare;
  const share = adapters.share ?? defaultWebShare;
  const copy = adapters.copy ?? defaultCopy;
  const data = webShareData(payload);

  if (!native()) {
    return shareWithWebOrCopy(data, hasWebShare, share, copy);
  }

  const outcome = await attemptNativeShare(
    data,
    adapters.nativeShare ?? defaultNativeShare,
  );
  if (outcome === "shared" || outcome === "cancelled") {
    return outcome;
  }
  if (outcome === "failed") {
    return copyOrManual(data.url, copy);
  }

  return shareWithWebOrCopy(data, hasWebShare, share, copy);
}

async function shareWithWebOrCopy(
  data: SharePayload,
  hasWebShare: () => boolean,
  share: (data: SharePayload) => Promise<void>,
  copy: (text: string) => Promise<boolean>,
): Promise<ShareResult> {
  if (hasWebShare()) {
    try {
      await share(data);
      return "shared";
    } catch (error) {
      if (isShareCancellation(error)) {
        return "cancelled";
      }
    }
  }

  return copyOrManual(data.url, copy);
}

async function attemptNativeShare(
  data: SharePayload,
  nativeShare: (data: SharePayload) => Promise<"shared" | "unavailable">,
): Promise<"shared" | "cancelled" | "failed" | "unavailable"> {
  try {
    const result = await nativeShare(data);
    return result === "unavailable" ? "unavailable" : "shared";
  } catch (error) {
    if (isShareCancellation(error)) {
      return "cancelled";
    }
    return "failed";
  }
}

async function copyOrManual(
  url: string,
  copy: (text: string) => Promise<boolean>,
): Promise<ShareResult> {
  const copied = await copy(url);
  return copied ? "copied" : "manual";
}

function webShareData(payload: SharePayload): SharePayload {
  return {
    title: payload.title,
    text: payload.text,
    url: payload.url,
  };
}

/**
 * Title/text/url must not be gated on navigator.canShare().
 * Android Chrome exposes canShare(), and a false result — or a throw, which
 * the previous catch treated as false — skipped navigator.share() and copied
 * the link. canShare() is the file-sharing check. A normal payload calls
 * navigator.share() directly.
 */
function defaultHasWebShare() {
  return (
    typeof navigator !== "undefined" && typeof navigator.share === "function"
  );
}

async function defaultWebShare(payload: SharePayload) {
  await navigator.share({
    title: payload.title,
    text: payload.text,
    url: payload.url,
  });
}

async function defaultNativeShare(
  payload: SharePayload,
): Promise<"shared" | "unavailable"> {
  const plugin = loadCapacitorSharePlugin();
  if (!plugin) {
    return "unavailable";
  }

  try {
    await plugin.share({
      title: payload.title,
      text: payload.text,
      url: payload.url,
    });
    return "shared";
  } catch (error) {
    if (isSharePluginMissing(error)) {
      return "unavailable";
    }
    throw error;
  }
}

function loadCapacitorSharePlugin(): CapacitorSharePlugin | null {
  if (!isNativeApp()) {
    return null;
  }
  if (!capacitorSharePlugin) {
    capacitorSharePlugin = registerPlugin<CapacitorSharePlugin>("Share");
  }
  return capacitorSharePlugin;
}

function isSharePluginMissing(error: unknown) {
  const code = errorCode(error);
  if (code === "UNIMPLEMENTED" || code === "UNAVAILABLE") {
    return true;
  }
  return /not implemented|not available/i.test(errorMessage(error));
}

function errorName(error: unknown) {
  if (
    error &&
    typeof error === "object" &&
    "name" in error &&
    typeof error.name === "string"
  ) {
    return error.name;
  }
  return "";
}

function errorMessage(error: unknown) {
  if (typeof error === "string") {
    return error;
  }
  if (
    error &&
    typeof error === "object" &&
    "message" in error &&
    typeof error.message === "string"
  ) {
    return error.message;
  }
  return "";
}

function errorCode(error: unknown) {
  if (
    error &&
    typeof error === "object" &&
    "code" in error &&
    (typeof error.code === "string" || typeof error.code === "number")
  ) {
    return String(error.code);
  }
  return "";
}

async function defaultCopy(text: string) {
  if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Fall through to a last-resort DOM copy.
    }
  }

  if (typeof document === "undefined") {
    return false;
  }

  try {
    const input = document.createElement("textarea");
    input.value = text;
    input.setAttribute("readonly", "");
    input.setAttribute("aria-hidden", "true");
    input.style.position = "fixed";
    input.style.left = "-9999px";
    document.body.appendChild(input);
    input.select();
    const ok = document.execCommand("copy");
    document.body.removeChild(input);
    return ok;
  } catch {
    return false;
  }
}
