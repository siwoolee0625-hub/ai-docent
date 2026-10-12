import {
  cameraAccessAfterCapture,
  cameraAccessFromReportedState,
  cameraRecheckUsesCaptureProbe,
  classifyNativeCameraError,
  nativeCameraFailureMessage,
  readPermissionFallback,
  runCameraTap,
  webCameraEnvironment,
  writePermissionFallback,
  type CameraAccess,
  type CameraTapResult,
  type NativeCameraFailureKind,
  type NativePlatform,
  type OsPermissionState,
  type ScanPermissionPort,
  type ScanPermissionSnapshot,
} from "@/lib/device-permissions";

type CapacitorPermission = {
  camera?: string;
  photos?: string;
  display?: string;
};

type CameraPermissionPlugin = {
  checkPermissions: () => Promise<CapacitorPermission>;
  requestPermissions: (options?: {
    permissions: ["camera"];
  }) => Promise<CapacitorPermission>;
};

type CapacitorGlobal = {
  isNativePlatform?: () => boolean;
  getPlatform?: () => string;
  nativePromise?: (
    pluginName: string,
    methodName: string,
    options?: object,
  ) => Promise<CapacitorPermission>;
};

let cameraPlugin: CameraPermissionPlugin | null = null;
let cameraPluginLoad: Promise<CameraPermissionPlugin | null> | null = null;

export function isNativeApp(): boolean {
  return capacitorGlobal()?.isNativePlatform?.() === true;
}

export function nativePlatform(): NativePlatform {
  const platform = capacitorGlobal()?.getPlatform?.();
  if (platform === "ios" || platform === "android") {
    return platform;
  }
  return "web";
}

export function preloadScanPermissionPlugins(): void {
  if (!isNativeApp()) {
    return;
  }
  void loadCameraPlugin();
}

export async function queryCameraPermission(): Promise<OsPermissionState> {
  return (await queryCameraAccess()).state;
}

export async function queryCameraAccess(): Promise<CameraAccess> {
  if (isNativeApp()) {
    return queryNativeCamera();
  }
  return queryWebCamera();
}

/**
 * Re-reads camera permission after the user returns from settings.
 * Does not open the system prompt when the platform already reports a denial.
 * Browsers that cannot report camera permission get one capture probe from
 * this explicit recheck. A permanent denial rejects without a new dialog.
 */
export async function recheckCameraAccess(
  current: CameraAccess,
): Promise<CameraAccess> {
  if (isNativeApp()) {
    return queryNativeCamera();
  }
  if (readWebCameraEnvironment() === "unavailable") {
    return { state: "unavailable", denialObserved: true };
  }
  const canQueryPermission = await canQueryCameraPermission();
  if (
    cameraRecheckUsesCaptureProbe({
      state: current.state,
      denialObserved: current.denialObserved,
      canQueryPermission,
    })
  ) {
    return startWebCameraRequest();
  }
  return queryWebCamera();
}

export function subscribeCameraPermission(
  onChange: (access: CameraAccess) => void,
): () => void {
  if (
    isNativeApp() ||
    typeof navigator === "undefined" ||
    !navigator.permissions?.query
  ) {
    return () => undefined;
  }

  let cancelled = false;
  let status: PermissionStatus | null = null;
  const listener = () => {
    if (!status) {
      return;
    }
    onChange(cameraAccessFromReportedState(status.state));
  };

  void navigator.permissions
    .query({ name: "camera" as PermissionName })
    .then((next) => {
      if (cancelled) {
        return;
      }
      status = next;
      next.addEventListener("change", listener);
    })
    .catch(() => undefined);

  return () => {
    cancelled = true;
    status?.removeEventListener("change", listener);
  };
}

export function queryPhotosPermission(): Promise<OsPermissionState> {
  return Promise.resolve("picker");
}

export function beginCameraPermissionRequest(): Promise<CameraAccess> {
  return startCameraRequest();
}

/**
 * Click-time camera flow. This does not run on page load.
 * Native detection uses the Capacitor bridge at tap time.
 * The web Permissions API is not consulted here: in the Android WebView that
 * query can stay pending forever, which must not block the camera button.
 */
export function resolveCameraOnTap(): Promise<CameraTapResult> {
  return runCameraTap({
    detectNative: async () => isNativeApp(),
    loadCameraPlugin: () => loadCameraPlugin(),
    checkCameraAccess: () =>
      isNativeApp() ? checkNativeCameraAccess() : checkWebCameraAccessForTap(),
    requestCameraAccess: () =>
      isNativeApp() ? requestNativeCameraAccess() : startCameraRequest(),
  });
}

export type NativeCameraCaptureResult =
  | { ok: true; file: File }
  | { ok: false; kind: NativeCameraFailureKind; message: string };

/**
 * Opens the device camera through the Capacitor Camera plugin.
 * Camera.getPhoto requests permission and starts the native capture activity,
 * so this must not be gated behind a separate permission round-trip.
 */
export async function captureNativeCameraPhoto(): Promise<NativeCameraCaptureResult> {
  if (!isNativeApp()) {
    return nativeCaptureFailure("unavailable");
  }

  try {
    const camera = await import("@capacitor/camera");
    const photo = await camera.Camera.getPhoto({
      source: camera.CameraSource.Camera,
      resultType: camera.CameraResultType.DataUrl,
      direction: camera.CameraDirection.Rear,
      quality: 85,
      width: 1920,
      allowEditing: false,
      correctOrientation: true,
      saveToGallery: false,
    });
    return { ok: true, file: await fileFromCameraPhoto(photo) };
  } catch (error) {
    return nativeCaptureFailure(classifyNativeCameraError(readPluginError(error)));
  }
}

function nativeCaptureFailure(
  kind: NativeCameraFailureKind,
): NativeCameraCaptureResult {
  return { ok: false, kind, message: nativeCameraFailureMessage(kind) };
}

function readPluginError(error: unknown): { code?: string; message?: string } {
  if (typeof error === "string") {
    return { message: error };
  }
  if (!error || typeof error !== "object") {
    return {};
  }
  const record = error as { code?: unknown; message?: unknown };
  return {
    code: typeof record.code === "string" ? record.code : undefined,
    message: typeof record.message === "string" ? record.message : undefined,
  };
}

async function fileFromCameraPhoto(photo: {
  dataUrl?: string;
  base64String?: string;
}): Promise<File> {
  const dataUrl =
    photo.dataUrl ??
    (photo.base64String
      ? `data:image/jpeg;base64,${photo.base64String}`
      : "");
  if (!dataUrl.startsWith("data:image/")) {
    throw new Error("missing camera image");
  }

  const blob = await fetch(dataUrl).then((response) => response.blob());
  const type = blob.type.startsWith("image/") ? blob.type : "image/jpeg";
  const extension = type === "image/png" ? "png" : "jpg";
  return new File([blob], `capture.${extension}`, {
    type,
    lastModified: Date.now(),
  });
}

/** Gallery selection stays on the system picker and never requests photo access. */
export function beginPhotosPermissionRequest(): Promise<OsPermissionState> {
  return Promise.resolve("picker");
}

export function createScanPermissionPort(): ScanPermissionPort {
  return {
    requestCamera: () => startCameraRequest().then((access) => access.state),
    requestPhotos: () => Promise.resolve("picker"),
  };
}

export async function queryScanPermissionSnapshot(): Promise<ScanPermissionSnapshot> {
  const [camera, photos] = await Promise.all([
    queryCameraPermission(),
    queryPhotosPermission(),
  ]);
  return { camera, photos };
}

function startCameraRequest(): Promise<CameraAccess> {
  if (isNativeApp()) {
    return loadCameraPlugin().then((plugin) => {
      if (!plugin) {
        return { state: "unavailable", denialObserved: true };
      }
      return plugin
        .requestPermissions({ permissions: ["camera"] })
        .then((status) => cameraAccessFromReportedState(status.camera ?? ""))
        .catch(() => ({ state: "unavailable" as const, denialObserved: true }));
    });
  }
  return startWebCameraRequest();
}

function startWebCameraRequest(): Promise<CameraAccess> {
  if (readWebCameraEnvironment() === "unavailable") {
    writePermissionFallback("camera", "unavailable");
    return Promise.resolve({ state: "unavailable", denialObserved: true });
  }

  return navigator.mediaDevices
    .getUserMedia({
      audio: false,
      video: { facingMode: { ideal: "environment" } },
    })
    .then((stream) => {
      for (const track of stream.getTracks()) {
        track.stop();
      }
      writePermissionFallback("camera", "granted");
      return cameraAccessAfterCapture({ ok: true, denialObserved: false });
    })
    .catch(async (error: unknown) => {
      const name = error instanceof DOMException ? error.name : "";
      const failure = classifyCapturedFailure(name);
      if (failure === "denied") {
        writePermissionFallback("camera", "denied");
        const queried = await queryWebCamera();
        return cameraAccessAfterCapture({
          ok: false,
          errorName: name,
          denialObserved: queried.state === "denied" && queried.denialObserved,
        });
      }
      writePermissionFallback("camera", "unavailable");
      return cameraAccessAfterCapture({
        ok: false,
        errorName: name,
        denialObserved: true,
      });
    });
}

async function queryNativeCamera(): Promise<CameraAccess> {
  try {
    return await checkNativeCameraAccess();
  } catch {
    return { state: "unavailable", denialObserved: true };
  }
}

async function checkNativeCameraAccess(): Promise<CameraAccess> {
  const bridge = capacitorGlobal();
  if (bridge?.nativePromise) {
    const status = await bridge.nativePromise("Camera", "checkPermissions", {});
    return cameraAccessFromReportedState(status.camera ?? "");
  }
  const plugin = await loadCameraPlugin();
  if (!plugin) {
    return { state: "unavailable", denialObserved: true };
  }
  const status = await plugin.checkPermissions();
  return cameraAccessFromReportedState(status.camera ?? "");
}

function requestNativeCameraAccess(): Promise<CameraAccess> {
  const bridge = capacitorGlobal();
  if (bridge?.nativePromise) {
    return bridge
      .nativePromise("Camera", "requestPermissions", {
        permissions: ["camera"],
      })
      .then((status) => cameraAccessFromReportedState(status.camera ?? ""))
      .catch(() => ({ state: "unavailable" as const, denialObserved: true }));
  }
  return startCameraRequest();
}

function checkWebCameraAccessForTap(): Promise<CameraAccess> {
  if (readWebCameraEnvironment() === "unavailable") {
    return Promise.resolve({ state: "unavailable", denialObserved: true });
  }
  const remembered = readPermissionFallback().camera ?? "prompt";
  return Promise.resolve({
    state: remembered,
    denialObserved: remembered === "denied",
  });
}

async function queryWebCamera(): Promise<CameraAccess> {
  if (readWebCameraEnvironment() === "unavailable") {
    return { state: "unavailable", denialObserved: true };
  }

  const permissions = navigator.permissions;
  if (permissions?.query) {
    try {
      const status = await permissions.query({
        name: "camera" as PermissionName,
      });
      return cameraAccessFromReportedState(status.state);
    } catch {
      // Safari does not expose camera in the Permissions API.
    }
  }

  const remembered = readPermissionFallback().camera ?? "prompt";
  return {
    state: remembered,
    denialObserved: false,
  };
}

function readWebCameraEnvironment(): "ready" | "unavailable" {
  return webCameraEnvironment({
    hasGetUserMedia:
      typeof navigator !== "undefined" &&
      typeof navigator.mediaDevices?.getUserMedia === "function",
    isSecureContext:
      typeof window !== "undefined" && window.isSecureContext === true,
  });
}

async function canQueryCameraPermission(): Promise<boolean> {
  if (typeof navigator === "undefined" || !navigator.permissions?.query) {
    return false;
  }
  try {
    await navigator.permissions.query({ name: "camera" as PermissionName });
    return true;
  } catch {
    return false;
  }
}

function classifyCapturedFailure(errorName: string): "denied" | "unavailable" {
  return cameraAccessAfterCapture({
    ok: false,
    errorName,
    denialObserved: false,
  }).state === "denied"
    ? "denied"
    : "unavailable";
}

function loadCameraPlugin(): Promise<CameraPermissionPlugin | null> {
  if (!isNativeApp()) {
    return Promise.resolve(null);
  }
  if (cameraPlugin) {
    return Promise.resolve(cameraPlugin);
  }
  cameraPluginLoad ??= import("@capacitor/camera")
    .then((mod) => {
      cameraPlugin = mod.Camera as CameraPermissionPlugin;
      return cameraPlugin;
    })
    .catch(() => null);
  return cameraPluginLoad;
}

function capacitorGlobal(): CapacitorGlobal | null {
  if (typeof window === "undefined") {
    return null;
  }
  const cap = (window as Window & { Capacitor?: CapacitorGlobal }).Capacitor;
  return cap ?? null;
}

