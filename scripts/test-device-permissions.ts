import { requestNotificationPermissionFromGesture } from "@/lib/exhibition-notification-client";
import {
  androidApiFromUserAgent,
  cameraAccessAfterCapture,
  cameraAccessFromReportedState,
  cameraRecheckUsesCaptureProbe,
  classifyCameraCaptureFailure,
  classifyNativeCameraError,
  nativeCameraFailureMessage,
  gallerySelectionRequestsBroadPermission,
  PHOTO_UPLOAD_EXPLANATION_BODY,
  PHOTO_UPLOAD_EXPLANATION_CANCEL,
  PHOTO_UPLOAD_EXPLANATION_CONFIRM,
  PHOTO_UPLOAD_EXPLANATION_TITLE,
  photoAccessMode,
  photoUploadExplanationChoice,
  photoUploadTap,
  requestNotificationFromGesture,
  requestScanPermissionsFromGesture,
  savedExhibitionAlertsRequestNotificationPermission,
  shareRequiresOsPermission,
  scanIdleControls,
  shouldRequestCameraPermission,
  shouldShowNotificationExplanation,
  shouldShowScanExplanation,
  webCameraEnvironment,
  runCameraTap,
  type CameraAccess,
  type OsPermissionState,
  type ScanPermissionSnapshot,
} from "@/lib/device-permissions";

type TestResult = { name: string; ok: boolean; detail?: string };

const tests: TestResult[] = [];

function check(name: string, ok: boolean, detail?: string) {
  tests.push({ name, ok, detail });
  const mark = ok ? "ok" : "FAIL";
  console.log(`${mark}  ${name}${detail ? ` — ${detail}` : ""}`);
}

function deferred<T>() {
  let resolve: (value: T) => void = () => undefined;
  const promise = new Promise<T>((next) => {
    resolve = next;
  });
  return { promise, resolve };
}

check("scan explanation shows until it is acknowledged", shouldShowScanExplanation(false));
check(
  "scan explanation stays hidden after acknowledgement",
  !shouldShowScanExplanation(true),
);
check(
  "saved exhibition alerts do not show a notification permission prompt",
  !shouldShowNotificationExplanation(null) &&
    !shouldShowNotificationExplanation("later") &&
    !shouldShowNotificationExplanation("opted-in") &&
    !savedExhibitionAlertsRequestNotificationPermission(),
);

check(
  "android 14 uses the photo picker",
  photoAccessMode({
    platform: "android",
    androidApi: androidApiFromUserAgent("Mozilla/5.0 (Linux; Android 14)"),
  }) === "picker",
);
check(
  "older android still uses the photo picker",
  androidApiFromUserAgent("Android 12") === 31 &&
    photoAccessMode({ platform: "android", androidApi: 31 }) === "picker",
);
check(
  "android 12L is still below API 33",
  androidApiFromUserAgent("Android 12.1") === 32,
);
check(
  "ios uses the photo picker",
  photoAccessMode({ platform: "ios", androidApi: null }) === "picker",
);
check(
  "web uses the photo picker",
  photoAccessMode({ platform: "web", androidApi: null }) === "picker" &&
    !gallerySelectionRequestsBroadPermission(),
);

check(
  "photo upload explanation uses the specified copy",
  PHOTO_UPLOAD_EXPLANATION_TITLE === "사진 접근이 필요해요" &&
    PHOTO_UPLOAD_EXPLANATION_BODY ===
      "작품 사진을 선택하려면 기기의 사진 또는 파일을 열어야 해요.\n선택한 사진만 AI Docent에서 사용합니다." &&
    PHOTO_UPLOAD_EXPLANATION_CONFIRM === "사진 선택하기" &&
    PHOTO_UPLOAD_EXPLANATION_CANCEL === "취소",
);

let explanationShown = false;
let pickerOpens = 0;
function tapPhotoUpload(): "explain" | "open-picker" {
  const next = photoUploadTap(explanationShown);
  if (next === "open-picker") {
    pickerOpens += 1;
  }
  return next;
}

check(
  "first upload tap shows the explanation",
  tapPhotoUpload() === "explain" && pickerOpens === 0,
);
const cancelled = photoUploadExplanationChoice("cancel");
check(
  "cancel does not open the picker or store a permission grant",
  !cancelled.openPicker &&
    !cancelled.markExplanationShown &&
    !cancelled.requestsBroadPermission &&
    pickerOpens === 0,
);
const selected = photoUploadExplanationChoice("select");
if (selected.markExplanationShown) {
  explanationShown = true;
}
if (selected.openPicker) {
  pickerOpens += 1;
}
check(
  "사진 선택하기 opens the picker without a broad permission API",
  selected.openPicker &&
    selected.markExplanationShown &&
    !selected.requestsBroadPermission &&
    !gallerySelectionRequestsBroadPermission() &&
    pickerOpens === 1,
);
check(
  "later upload tap opens the picker directly",
  tapPhotoUpload() === "open-picker" && pickerOpens === 2,
);
check(
  "photo upload explanation leaves the camera request rule unchanged",
  shouldRequestCameraPermission("prompt") &&
    !shouldRequestCameraPermission("denied") &&
    !shouldRequestCameraPermission("granted"),
);
check("sharing requests no OS permission", !shareRequiresOsPermission());
check(
  "camera permission is requested only while undecided",
  shouldRequestCameraPermission("prompt") &&
    !shouldRequestCameraPermission("granted") &&
    !shouldRequestCameraPermission("denied") &&
    !shouldRequestCameraPermission("unavailable"),
);

const unresolved = scanIdleControls({
  cameraResolved: false,
  camera: "prompt",
});
check(
  "unresolved native and camera permission still render an active camera button",
  unresolved.uploadVisible &&
    unresolved.uploadEnabled &&
    unresolved.cameraVisible &&
    unresolved.cameraInteractive &&
    unresolved.cameraDisabled === false &&
    unresolved.cameraClassName === "btn-primary mt-5 cursor-pointer" &&
    !unresolved.cameraClassName.includes("opacity") &&
    unresolved.invokesCameraResolver &&
    !unresolved.requestsCameraPermissionOnLoad,
);
check(
  "opening scan does not request camera permission while state is unresolved",
  !unresolved.requestsCameraPermissionOnLoad,
);
for (const cameraResolved of [false, true]) {
  for (const camera of ["prompt", "granted", "denied", "unavailable"] as const) {
    const controls = scanIdleControls({ cameraResolved, camera });
    check(
      `camera and upload stay enabled when resolved=${cameraResolved} camera=${camera}`,
      controls.uploadVisible &&
        controls.uploadEnabled &&
        controls.cameraVisible &&
        controls.cameraInteractive &&
        controls.cameraDisabled === false &&
        controls.cameraClassName === "btn-primary mt-5 cursor-pointer" &&
        !controls.cameraClassName.includes("opacity") &&
        controls.invokesCameraResolver &&
        !controls.requestsCameraPermissionOnLoad,
    );
  }
}

const grantedCamera = cameraAccessAfterCapture({
  ok: true,
  denialObserved: false,
});
check(
  "camera granted does not ask again",
  grantedCamera.state === "granted" &&
    !shouldRequestCameraPermission(grantedCamera.state),
);

const deniedCamera = cameraAccessAfterCapture({
  ok: false,
  errorName: "NotAllowedError",
  denialObserved: true,
});
check(
  "camera denied is NotAllowedError and is not requested again",
  classifyCameraCaptureFailure("NotAllowedError") === "denied" &&
    classifyCameraCaptureFailure("PermissionDeniedError") === "denied" &&
    deniedCamera.state === "denied" &&
    deniedCamera.denialObserved &&
    !shouldRequestCameraPermission(deniedCamera.state) &&
    !cameraRecheckUsesCaptureProbe({
      state: deniedCamera.state,
      denialObserved: true,
      canQueryPermission: true,
    }),
);

const unavailableCameraAccess = cameraAccessAfterCapture({
  ok: false,
  errorName: "NotFoundError",
  denialObserved: true,
});
check(
  "native camera errors distinguish cancel, denial, and a failed open",
  classifyNativeCameraError({
    code: "OS-PLUG-CAMR-0006",
    message: "User cancelled photos app",
  }) === "cancelled" &&
    classifyNativeCameraError({ message: "User cancelled photos app" }) ===
      "cancelled" &&
    classifyNativeCameraError({
      code: "OS-PLUG-CAMR-0003",
      message: "User denied access to camera",
    }) === "denied" &&
    classifyNativeCameraError({ message: "User denied access to camera" }) ===
      "denied" &&
    classifyNativeCameraError({
      message: "Device doesn't have a camera available",
    }) === "unavailable" &&
    classifyNativeCameraError({
      message: "Unable to resolve camera activity",
    }) === "unavailable" &&
    nativeCameraFailureMessage("cancelled") === "촬영을 취소했어요." &&
    nativeCameraFailureMessage("denied").includes("카메라 권한") &&
    nativeCameraFailureMessage("unavailable").includes("카메라를 열지 못했어요"),
);

check(
  "camera unavailable covers missing camera, insecure context, and other failures",
  classifyCameraCaptureFailure("NotFoundError") === "unavailable" &&
    classifyCameraCaptureFailure("NotReadableError") === "unavailable" &&
    classifyCameraCaptureFailure("SecurityError") === "unavailable" &&
    unavailableCameraAccess.state === "unavailable" &&
    webCameraEnvironment({
      hasGetUserMedia: true,
      isSecureContext: false,
    }) === "unavailable" &&
    webCameraEnvironment({
      hasGetUserMedia: false,
      isSecureContext: true,
    }) === "unavailable" &&
    webCameraEnvironment({
      hasGetUserMedia: true,
      isSecureContext: true,
    }) === "ready" &&
    !shouldRequestCameraPermission(unavailableCameraAccess.state),
);

check(
  "an observed denial recheck does not open the camera prompt",
  cameraAccessFromReportedState("denied").denialObserved &&
    cameraAccessFromReportedState("prompt-with-rationale").state === "prompt" &&
    !cameraAccessFromReportedState("prompt-with-rationale").denialObserved &&
    !cameraRecheckUsesCaptureProbe({
      state: "denied",
      denialObserved: true,
      canQueryPermission: false,
    }),
);
check(
  "a browser that cannot report denial may probe only from an explicit recheck",
  cameraRecheckUsesCaptureProbe({
    state: "denied",
    denialObserved: false,
    canQueryPermission: false,
  }) &&
    !cameraRecheckUsesCaptureProbe({
      state: "denied",
      denialObserved: false,
      canQueryPermission: true,
    }) &&
    !shouldRequestCameraPermission("denied"),
);

void main().catch((error: unknown) => {
  console.error(error);
  process.exit(1);
});

async function main() {
const calls: string[] = [];
const cameraGate = deferred<OsPermissionState>();
const sequential = requestScanPermissionsFromGesture(
  { camera: "prompt", photos: "picker" },
  {
    requestCamera: () => {
      calls.push("camera");
      return cameraGate.promise;
    },
    requestPhotos: () => {
      throw new Error("gallery selection must not request photo permission");
    },
  },
);

check("camera prompt requests only the camera", calls.length === 1 && calls[0] === "camera");
cameraGate.resolve("granted");
const sequentialResult = await sequential;
check(
  "granted camera leaves photo selection on the picker",
  sequentialResult.camera === "granted" && sequentialResult.photos === "picker",
);

const skippedPhotos = await requestScanPermissionsFromGesture(
  { camera: "granted", photos: "picker" },
  {
    requestCamera: () => {
      throw new Error("camera should not be requested");
    },
    requestPhotos: () => {
      throw new Error("photos should not be requested");
    },
  },
);
check(
  "a granted camera and the photo picker are not requested again",
  skippedPhotos.camera === "granted" && skippedPhotos.photos === "picker",
);

const deniedCameraOnly = await requestScanPermissionsFromGesture(
  { camera: "denied", photos: "picker" },
  {
    requestCamera: () => {
      throw new Error("denied camera should not be requested again");
    },
    requestPhotos: () => {
      throw new Error("gallery selection must not request photo permission");
    },
  },
);
check(
  "a permanent camera denial does not request camera or photos again",
  deniedCameraOnly.camera === "denied" && deniedCameraOnly.photos === "picker",
);

const unavailableCamera = await requestScanPermissionsFromGesture(
  { camera: "unavailable", photos: "picker" },
  {
    requestCamera: () => {
      throw new Error("unavailable camera should not be requested");
    },
    requestPhotos: () => {
      throw new Error("gallery selection must not request photo permission");
    },
  },
);
check(
  "an unavailable camera is not requested",
  unavailableCamera.camera === "unavailable" &&
    unavailableCamera.photos === "picker",
);

let notificationRequests = 0;
const keptDenial = await requestNotificationFromGesture({
  current: "denied",
  request: () => {
    notificationRequests += 1;
    return Promise.resolve("granted");
  },
});
check(
  "a denied notification permission is not requested again",
  keptDenial === "denied" && notificationRequests === 0,
);

const prompted = await requestNotificationFromGesture({
  current: "prompt",
  request: () => {
    notificationRequests += 1;
    return Promise.resolve("granted");
  },
});
check(
  "an undecided notification permission is not requested",
  prompted === "prompt" && notificationRequests === 0,
);

const previousNotification = globalThis.Notification;
let notificationPermissionRequests = 0;
globalThis.Notification = {
  permission: "default",
  requestPermission: () => {
    notificationPermissionRequests += 1;
    return Promise.resolve("granted");
  },
} as unknown as typeof Notification;
const adapterResult = await requestNotificationPermissionFromGesture();
globalThis.Notification = previousNotification;
check(
  "the notification adapter does not call Notification.requestPermission",
  adapterResult === "unavailable" && notificationPermissionRequests === 0,
);

const known: ScanPermissionSnapshot = { camera: "prompt", photos: "picker" };
const photoPicker = await requestScanPermissionsFromGesture(known, {
  requestCamera: () => Promise.resolve("granted"),
  requestPhotos: () => {
    throw new Error("gallery selection must not request photo permission");
  },
});
check(
  "camera can be granted without a photo-library request",
  photoPicker.camera === "granted" && photoPicker.photos === "picker",
);

const grantedAccess: CameraAccess = { state: "granted", denialObserved: false };
const promptAccess: CameraAccess = { state: "prompt", denialObserved: false };
const deniedAccess: CameraAccess = { state: "denied", denialObserved: true };

let promptRequests = 0;
const promptTap = await runCameraTap({
  detectNative: async () => false,
  loadCameraPlugin: async () => {
    throw new Error("web tap must not load the native camera plugin");
  },
  checkCameraAccess: async () => promptAccess,
  requestCameraAccess: async () => {
    promptRequests += 1;
    return grantedAccess;
  },
});
check(
  "a permission prompt requests camera access and then opens capture",
  promptRequests === 1 && promptTap.outcome === "open-capture",
);

let grantedRequests = 0;
let nativeLoads = 0;
const grantedTap = await runCameraTap({
  detectNative: async () => true,
  loadCameraPlugin: async () => {
    nativeLoads += 1;
    return { loaded: true };
  },
  checkCameraAccess: async () => grantedAccess,
  requestCameraAccess: async () => {
    grantedRequests += 1;
    return promptAccess;
  },
});
check(
  "a granted tap opens the camera without requesting permission again",
  nativeLoads === 1 &&
    grantedRequests === 0 &&
    grantedTap.outcome === "open-capture",
);

let deniedRequests = 0;
const deniedTap = await runCameraTap({
  detectNative: async () => true,
  loadCameraPlugin: async () => ({ loaded: true }),
  checkCameraAccess: async () => deniedAccess,
  requestCameraAccess: async () => {
    deniedRequests += 1;
    return grantedAccess;
  },
});
check(
  "a denied tap shows the denial outcome without requesting again",
  deniedRequests === 0 &&
    deniedTap.outcome === "denied" &&
    deniedTap.access.state === "denied",
);

const detection = deferred<boolean>();
let delayedLoads = 0;
const delayedTap = runCameraTap({
  detectNative: () => detection.promise,
  loadCameraPlugin: async () => {
    delayedLoads += 1;
    return { loaded: true };
  },
  checkCameraAccess: async () => grantedAccess,
  requestCameraAccess: async () => {
    throw new Error("delayed native detection must not request before the check");
  },
});
const duringNativeDelay = scanIdleControls({
  cameraResolved: false,
  camera: "prompt",
});
check(
  "native detection delayed keeps the camera button active",
  duringNativeDelay.cameraInteractive &&
    duringNativeDelay.cameraDisabled === false &&
    duringNativeDelay.invokesCameraResolver &&
    delayedLoads === 0 &&
    duringNativeDelay.uploadEnabled,
);
detection.resolve(true);
const delayedResult = await delayedTap;
check(
  "a delayed native detection still opens the camera once it resolves",
  delayedResult.outcome === "open-capture" && delayedLoads === 1,
);

let thrownRequests = 0;
const thrownTap = await runCameraTap({
  detectNative: async () => true,
  loadCameraPlugin: async () => ({ loaded: true }),
  checkCameraAccess: async () => {
    throw new Error("camera check failed");
  },
  requestCameraAccess: async () => {
    thrownRequests += 1;
    return grantedAccess;
  },
});
const afterThrownCheck = scanIdleControls({
  cameraResolved: false,
  camera: "prompt",
});
check(
  "a thrown camera check does not leave the camera button faded",
  thrownTap.outcome === "unavailable" &&
    thrownRequests === 0 &&
    afterThrownCheck.cameraInteractive &&
    afterThrownCheck.cameraDisabled === false &&
    !afterThrownCheck.cameraClassName.includes("opacity") &&
    afterThrownCheck.uploadEnabled,
);

const failed = tests.filter((test) => !test.ok);
if (failed.length > 0) {
  console.error(`${failed.length} failed`);
  process.exit(1);
}
console.log(`${tests.length} passed`);
}
