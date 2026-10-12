export type OsPermissionState =
  | "granted"
  | "denied"
  | "prompt"
  | "picker"
  | "unavailable";

export type NativePlatform = "ios" | "android" | "web";

export type ScanPermissionSnapshot = {
  camera: OsPermissionState;
  photos: OsPermissionState;
};

export type NotificationPromptDecision = "later" | "opted-in";

export type PermissionFallback = {
  camera?: "granted" | "denied" | "unavailable";
  photos?: "granted" | "denied" | "picker" | "unavailable";
};

/**
 * Device-level flags. These are not account data.
 * OS permission state is queried from the platform when it can be queried.
 * These keys only remember the in-app explanation and a fallback for browsers
 * that cannot report camera permission.
 */
export const SCAN_EXPLANATION_KEY = "ai-docent:scan-permission-explanation-v1";
/** Remembers that the in-app photo-upload explanation was shown. Not a permission grant. */
export const PHOTO_UPLOAD_EXPLANATION_KEY =
  "ai-docent:photo-upload-explanation-shown-v1";
export const NOTIFICATION_DECISION_KEY =
  "ai-docent:exhibition-notification-decision-v1";
export const PERMISSION_FALLBACK_KEY = "ai-docent:device-permission-fallback-v1";
export const EXHIBITION_REMINDER_SCHEDULE_KEY =
  "ai-docent:exhibition-reminder-schedule-v1";

export const CAMERA_DENIED_TITLE = "카메라 권한이 필요해요";
export const CAMERA_DENIED_BODY =
  "작품을 촬영하려면 브라우저 또는 기기 설정에서 카메라 접근을 허용해 주세요.";
export const CAMERA_UNAVAILABLE_TITLE = "카메라를 사용할 수 없어요";
export const CAMERA_UNAVAILABLE_BODY =
  "이 브라우저나 기기에서는 촬영을 지원하지 않아요. 사진에서 선택해 주세요.";
export const PHOTO_UPLOAD_EXPLANATION_TITLE = "사진 접근이 필요해요";
export const PHOTO_UPLOAD_EXPLANATION_BODY =
  "작품 사진을 선택하려면 기기의 사진 또는 파일을 열어야 해요.\n선택한 사진만 AI Docent에서 사용합니다.";
export const PHOTO_UPLOAD_EXPLANATION_CONFIRM = "사진 선택하기";
export const PHOTO_UPLOAD_EXPLANATION_CANCEL = "취소";
export const CAMERA_CANCELLED_MESSAGE = "촬영을 취소했어요.";
export const CAMERA_OPEN_FAILED_MESSAGE =
  "카메라를 열지 못했어요. 잠시 후 다시 시도해 주세요.";
export const CAMERA_SETTINGS_COPY = `${CAMERA_DENIED_TITLE} ${CAMERA_DENIED_BODY}`;
export const PHOTOS_SETTINGS_COPY =
  "사진 권한이 꺼져 있어요. 기기 설정에서 사진 권한을 켜면 저장된 사진으로 작품을 찾을 수 있어요.";
export const NOTIFICATION_SETTINGS_COPY =
  "알림이 꺼져 있어요. 기기 설정에서 알림을 켜면 저장한 전시의 시작과 종료를 알려드릴 수 있어요.";
export const NOTIFICATION_UNAVAILABLE_COPY =
  "이 환경에서는 전시 알림을 보낼 수 없어요. 전시는 알림 없이도 볼 수 있어요.";

export type ScanPermissionPort = {
  requestCamera: () => Promise<OsPermissionState>;
  requestPhotos: () => Promise<OsPermissionState>;
};

const ANDROID_API_BY_MAJOR: Record<number, number> = {
  13: 33,
  14: 34,
  15: 35,
  16: 36,
};

export function androidApiFromUserAgent(userAgent: string): number | null {
  const match = /Android\s+(\d+)(?:\.(\d+))?/i.exec(userAgent);
  if (!match) {
    return null;
  }

  const major = Number(match[1]);
  const minor = match[2] ? Number(match[2]) : 0;
  if (major === 12) {
    return minor > 0 ? 32 : 31;
  }
  if (major < 12) {
    return major + 19;
  }
  return ANDROID_API_BY_MAJOR[major] ?? (major > 16 ? major + 20 : null);
}

/**
 * Photo selection uses the system picker on web and in the planned native shell.
 * That picker grants temporary access to the chosen image and does not need
 * broad photo-library permission.
 */
export function photoAccessMode(input: {
  platform: NativePlatform;
  androidApi: number | null;
}): "picker" {
  if (
    input.platform === "android" &&
    input.androidApi != null &&
    input.androidApi < 33
  ) {
    return "picker";
  }
  return "picker";
}

export function gallerySelectionRequestsBroadPermission(): boolean {
  return false;
}

/**
 * First photo-upload tap shows an in-app explanation.
 * Later taps open the system file picker. This is not an OS permission grant.
 */
export function shouldShowPhotoUploadExplanation(shown: boolean): boolean {
  return !shown;
}

export function photoUploadTap(shown: boolean): "explain" | "open-picker" {
  return shouldShowPhotoUploadExplanation(shown) ? "explain" : "open-picker";
}

export function photoUploadExplanationChoice(choice: "cancel" | "select"): {
  openPicker: boolean;
  markExplanationShown: boolean;
  requestsBroadPermission: boolean;
} {
  if (choice === "cancel") {
    return {
      openPicker: false,
      markExplanationShown: false,
      requestsBroadPermission: false,
    };
  }
  return {
    openPicker: true,
    markExplanationShown: true,
    requestsBroadPermission: false,
  };
}

export function shareRequiresOsPermission(): boolean {
  return false;
}

/** Saved-exhibition alerts are in-app date notices, not device notifications. */
export function savedExhibitionAlertsRequestNotificationPermission(): boolean {
  return false;
}

export function shouldRequestCameraPermission(state: OsPermissionState): boolean {
  return state === "prompt";
}

/** Active primary class for 사진 찍기. Permission state must not replace this. */
export const SCAN_CAMERA_BUTTON_CLASS = "btn-primary mt-5 cursor-pointer";
export const SCAN_UPLOAD_BUTTON_CLASS = "btn-secondary mt-2 cursor-pointer";

export type CameraTapOutcome = "open-capture" | "denied" | "unavailable";

export type CameraTapResult = {
  outcome: CameraTapOutcome;
  access: CameraAccess;
};

export type CameraTapPort = {
  detectNative: () => Promise<boolean>;
  loadCameraPlugin: () => Promise<unknown>;
  checkCameraAccess: () => Promise<CameraAccess>;
  requestCameraAccess: () => Promise<CameraAccess>;
};

/**
 * Scan idle controls.
 * Photo upload uses the system picker.
 * Camera permission, native detection, and capability checks do not run here
 * and must not disable 사진 찍기 or change its styling. The tap owns that work.
 * `input` is accepted so callers can pass the unresolved device state; it is
 * intentionally ignored.
 */
export function scanIdleControls(input: {
  cameraResolved: boolean;
  camera: OsPermissionState;
}): {
  uploadVisible: true;
  uploadEnabled: true;
  cameraVisible: true;
  cameraInteractive: true;
  cameraDisabled: false;
  cameraClassName: typeof SCAN_CAMERA_BUTTON_CLASS;
  invokesCameraResolver: true;
  requestsCameraPermissionOnLoad: false;
} {
  void input;
  return {
    uploadVisible: true,
    uploadEnabled: true,
    cameraVisible: true,
    cameraInteractive: true,
    cameraDisabled: false,
    cameraClassName: SCAN_CAMERA_BUTTON_CLASS,
    invokesCameraResolver: true,
    requestsCameraPermissionOnLoad: false,
  };
}

const CAMERA_TAP_UNAVAILABLE: CameraTapResult = {
  outcome: "unavailable",
  access: { state: "unavailable", denialObserved: true },
};

/**
 * Tap-time camera resolution.
 * Unknown permission is not an error: a prompt requests access, then the
 * existing capture flow opens only after a grant.
 */
export async function runCameraTap(port: CameraTapPort): Promise<CameraTapResult> {
  let native = false;
  try {
    native = await port.detectNative();
  } catch {
    native = false;
  }

  if (native) {
    try {
      await port.loadCameraPlugin();
    } catch {
      // A failed plugin import is not a disabled button. The check below
      // still runs and reports a real error if the camera cannot be used.
    }
  }

  let checked: CameraAccess;
  try {
    checked = await port.checkCameraAccess();
  } catch {
    return CAMERA_TAP_UNAVAILABLE;
  }

  if (checked.state === "granted") {
    return { outcome: "open-capture", access: checked };
  }
  if (checked.state === "denied") {
    return { outcome: "denied", access: checked };
  }
  if (checked.state !== "prompt") {
    return { outcome: "unavailable", access: checked };
  }

  let requested: CameraAccess;
  try {
    requested = await port.requestCameraAccess();
  } catch {
    return CAMERA_TAP_UNAVAILABLE;
  }
  if (requested.state === "granted") {
    return { outcome: "open-capture", access: requested };
  }
  if (requested.state === "denied") {
    return { outcome: "denied", access: requested };
  }
  return { outcome: "unavailable", access: requested };
}

export type CameraAccess = {
  state: OsPermissionState;
  /** The platform reported a denial, so another prompt would not help. */
  denialObserved: boolean;
};

/**
 * Maps a browser Permissions API or Capacitor camera status.
 * Only an observed denial blocks a later prompt.
 */
export function cameraAccessFromReportedState(state: string): CameraAccess {
  if (state === "granted" || state === "limited") {
    return { state: "granted", denialObserved: false };
  }
  if (state === "denied") {
    return { state: "denied", denialObserved: true };
  }
  if (state === "prompt" || state === "prompt-with-rationale") {
    return { state: "prompt", denialObserved: false };
  }
  return { state: "unavailable", denialObserved: true };
}

export function webCameraEnvironment(input: {
  hasGetUserMedia: boolean;
  isSecureContext: boolean;
}): "ready" | "unavailable" {
  if (!input.hasGetUserMedia || !input.isSecureContext) {
    return "unavailable";
  }
  return "ready";
}

/** Outcome of a getUserMedia or native camera request that did not return a stream. */
export function classifyCameraCaptureFailure(
  errorName: string,
): "denied" | "unavailable" {
  if (errorName === "NotAllowedError" || errorName === "PermissionDeniedError") {
    return "denied";
  }
  return "unavailable";
}

export type NativeCameraFailureKind = "cancelled" | "denied" | "unavailable";

/**
 * Maps a Capacitor Camera.getPhoto rejection.
 * Cancel is checked before denial so "User cancelled" is not treated as a permission error.
 */
export function classifyNativeCameraError(input: {
  code?: string;
  message?: string;
}): NativeCameraFailureKind {
  const code = input.code ?? "";
  const message = (input.message ?? "").toLowerCase();
  if (
    code === "OS-PLUG-CAMR-0006" ||
    code === "OS-PLUG-CAMR-0013" ||
    message.includes("cancel")
  ) {
    return "cancelled";
  }
  if (
    code === "OS-PLUG-CAMR-0003" ||
    message.includes("permission") ||
    message.includes("denied")
  ) {
    return "denied";
  }
  return "unavailable";
}

export function nativeCameraFailureMessage(kind: NativeCameraFailureKind): string {
  if (kind === "cancelled") {
    return CAMERA_CANCELLED_MESSAGE;
  }
  if (kind === "denied") {
    return `${CAMERA_DENIED_TITLE} ${CAMERA_DENIED_BODY}`;
  }
  return CAMERA_OPEN_FAILED_MESSAGE;
}

export function cameraAccessAfterCapture(input: {
  ok: boolean;
  errorName?: string;
  denialObserved: boolean;
}): CameraAccess {
  if (input.ok) {
    return { state: "granted", denialObserved: false };
  }
  const state = classifyCameraCaptureFailure(input.errorName ?? "");
  if (state === "unavailable") {
    return { state: "unavailable", denialObserved: true };
  }
  return { state: "denied", denialObserved: input.denialObserved };
}

/**
 * A capture tap requests the camera only while the permission is undecided.
 * A denial, including one we only remember locally, does not request again.
 * Browsers that cannot report camera permission use an explicit recheck instead.
 */
export function cameraRecheckUsesCaptureProbe(input: {
  state: OsPermissionState;
  denialObserved: boolean;
  canQueryPermission: boolean;
}): boolean {
  return (
    input.state === "denied" &&
    !input.denialObserved &&
    !input.canQueryPermission
  );
}

export function shouldShowScanExplanation(acknowledged: boolean): boolean {
  return !acknowledged;
}

export function shouldShowNotificationExplanation(
  decision: NotificationPromptDecision | null,
): boolean {
  void decision;
  return false;
}

/**
 * Camera is requested only while it is still undecided.
 * Photo selection stays on the system picker and is not requested here.
 * Granted, denied, and unavailable camera states are not requested again.
 */
export function requestScanPermissionsFromGesture(
  known: ScanPermissionSnapshot,
  port: ScanPermissionPort,
): Promise<ScanPermissionSnapshot> {
  const cameraPromise = shouldRequestCameraPermission(known.camera)
    ? port.requestCamera()
    : Promise.resolve(known.camera);

  return cameraPromise.then((camera) => ({
    camera,
    photos: known.photos,
  }));
}

/**
 * Device notification permission stays off.
 * The request callback is the later adapter for local or push notifications.
 */
export function requestNotificationFromGesture(input: {
  current: OsPermissionState;
  request: () => Promise<OsPermissionState>;
}): Promise<OsPermissionState> {
  if (
    !savedExhibitionAlertsRequestNotificationPermission() ||
    input.current !== "prompt"
  ) {
    return Promise.resolve(input.current);
  }
  return input.request();
}

export function readPhotoUploadExplanationShown(): boolean {
  return readStorage(PHOTO_UPLOAD_EXPLANATION_KEY) === "1";
}

export function writePhotoUploadExplanationShown(): void {
  writeStorage(PHOTO_UPLOAD_EXPLANATION_KEY, "1");
}

export function readScanExplanationAcknowledged(): boolean {
  return readStorage(SCAN_EXPLANATION_KEY) === "1";
}

export function writeScanExplanationAcknowledged(): void {
  writeStorage(SCAN_EXPLANATION_KEY, "1");
}

export function readNotificationDecision(): NotificationPromptDecision | null {
  const value = readStorage(NOTIFICATION_DECISION_KEY);
  if (value === "later" || value === "opted-in") {
    return value;
  }
  return null;
}

export function writeNotificationDecision(
  decision: NotificationPromptDecision,
): void {
  writeStorage(NOTIFICATION_DECISION_KEY, decision);
}

export function readPermissionFallback(): PermissionFallback {
  const raw = readStorage(PERMISSION_FALLBACK_KEY);
  if (!raw) {
    return {};
  }

  try {
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object") {
      return {};
    }
    const record = parsed as PermissionFallback;
    return {
      camera: isCameraFallback(record.camera) ? record.camera : undefined,
      photos: isPhotosFallback(record.photos) ? record.photos : undefined,
    };
  } catch {
    return {};
  }
}

export function writePermissionFallback(
  kind: keyof PermissionFallback,
  state: NonNullable<PermissionFallback[keyof PermissionFallback]>,
): void {
  const current = readPermissionFallback();
  writeStorage(
    PERMISSION_FALLBACK_KEY,
    JSON.stringify({ ...current, [kind]: state }),
  );
}

function readStorage(key: string): string | null {
  if (typeof window === "undefined") {
    return null;
  }
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function writeStorage(key: string, value: string): void {
  if (typeof window === "undefined") {
    return;
  }
  try {
    window.localStorage.setItem(key, value);
  } catch {
    // Ignore storage access errors.
  }
}

function isCameraFallback(
  value: unknown,
): value is NonNullable<PermissionFallback["camera"]> {
  return value === "granted" || value === "denied" || value === "unavailable";
}

function isPhotosFallback(
  value: unknown,
): value is NonNullable<PermissionFallback["photos"]> {
  return (
    value === "granted" ||
    value === "denied" ||
    value === "picker" ||
    value === "unavailable"
  );
}
