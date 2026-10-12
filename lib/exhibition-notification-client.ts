import type { OsPermissionState } from "@/lib/device-permissions";

/**
 * Boundary for a future local or push notification feature.
 *
 * Saved exhibition alerts are in-app date notices. This module must not call
 * `Notification.requestPermission` or `@capacitor/local-notifications`
 * `requestPermissions`. When device notifications are added, the request
 * belongs here and only on an explicit opt-in control.
 */
export function preloadNotificationPermissionPlugin(): Promise<void> {
  return Promise.resolve();
}

export function requestNotificationPermissionFromGesture(): Promise<OsPermissionState> {
  return Promise.resolve("unavailable");
}
