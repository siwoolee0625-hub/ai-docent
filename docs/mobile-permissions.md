# Mobile and web permissions

Release checklist for the normal AI Docent app. The Wanted demo is out of scope.

Permissions are requested only when the user starts the feature that needs them. Nothing is requested on launch.

## Current product

| Feature | Web permission | Android | iOS | Request timing |
| --- | --- | --- | --- | --- |
| Camera capture | `getUserMedia` camera, no microphone | `CAMERA` | `NSCameraUsageDescription` | 작품 찾기 → 사진 찍기, and only while the permission is still undecided |
| Photo selection | none; first tap shows an in-app explanation, then `<input type="file" accept="image/*">`. Later taps open the picker | none; system picker. Do not add `READ_MEDIA_IMAGES` or broad storage | none; system picker. Do not add `NSPhotoLibraryUsageDescription` unless a plugin reads the library directly | 작품 찾기 → 사진 업로드 |
| Sharing | none | none | none | 공유하기 uses the browser share sheet when `navigator.share` exists, otherwise copies the link. A packaged Capacitor app uses the native share sheet. |
| In-app exhibition alerts | none | none | none | Shown in the exhibitions list from saved dates. No permission |
| Microphone | none | none | none | Not used |
| Location | none | none | none | Not used |
| Contacts | none | none | none | Not used |
| Calendar | none | none | none | Not used. Exhibition dates are catalog data |
| Bluetooth, phone, SMS | none | none | none | Choosing Messages from the share sheet does not require an SMS permission |

## What the app does now

### Camera

작품 찾기 loads without a permission screen. Tapping **사진 찍기** is the only camera request.

- Undecided: the browser or Capacitor camera plugin shows the system dialog. The app does not show a dialog that pretends permission was granted.
- Granted: the existing capture file input opens. The system dialog is not shown again.
- Denied: the button does not call `getUserMedia` or the native request again. The screen says `카메라 권한이 필요해요` and asks the user to allow camera access in the browser or device settings. Web pages cannot open that settings screen. **다시 확인** re-reads the permission. When the browser or Capacitor already reports a denial, that button does not open the system prompt. On browsers that cannot report camera permission, **다시 확인** probes once; a permanent denial rejects without a new dialog.
- Unavailable, missing camera, or an insecure context: the screen says the camera cannot be used here and points to photo selection. `getUserMedia` is not called.

Web uses `navigator.mediaDevices.getUserMedia({ audio: false, video })`. An insecure page or a browser without `getUserMedia` is treated as unavailable and does not call it. Native, when `Capacitor.isNativePlatform()` is true, waits for `@capacitor/camera` and then calls `requestPermissions({ permissions: ["camera"] })` from that same tap. The plugin is preloaded on the scan screen so the request can run from the tap. It is not requested during app startup, and it does not request photos or the microphone.

### Photos

The first **사진 업로드** tap shows an in-app explanation. It is not an operating-system permission dialog. **사진 선택하기** then opens `<input type="file" accept="image/*">`. **취소** closes the explanation and does not open the picker. After that choice, the app remembers only that the explanation was shown. Later taps open the picker immediately. The picker grants access to the selected file. The app does not call a photo-library or storage permission API, and it does not store a file-permission grant. On a future native build, keep the system photo picker. Do not add broad library or storage permission to match this explanation.

### Sharing

Sharing sends a title, text, and a public URL. It does not request contacts, SMS, storage, camera, or location, and it does not embed a KakaoTalk SDK.

Web Share availability depends on the browser. A normal mobile browser that exposes `navigator.share` opens that browser’s share sheet from the tap. An in-app browser that does not define `navigator.share` cannot open an OS sheet; 공유하기 copies the link instead. That is the finished web behavior, not a failed share call.

After native packaging, `Capacitor.isNativePlatform()` uses `@capacitor/share` (`registerPlugin("Share")`, installed at packaging time). That native sheet is the reliable share path inside the app. Until the plugin is in the shell, the call is unavailable and the web path above runs. Dismissing a sheet does not copy the link.

### Exhibition alerts

The exhibitions page shows in-app alerts derived from saved exhibition dates. Saving an exhibition does not open a notification permission popup and does not call `Notification.requestPermission`.

`lib/exhibition-notification-client.ts` is the later boundary. It currently returns without requesting permission. Device notification permission belongs there only if local or push notifications are actually shipped, and only from an explicit opt-in.

An older device-notification scheduler still exists in `lib/exhibition-reminder-delivery.ts`. It does not request permission. It schedules only when a previous opt-in is stored and the permission is already granted. New sessions are not asked.

## Capacitor packaging checklist

The Android QA app is a Capacitor shell. It loads `https://ai-docent-ten.vercel.app` over HTTPS. It does not static-export the Next.js app and it does not point at localhost.

Already present: `capacitor.config.ts`, `@capacitor/core`, `@capacitor/android`, `@capacitor/camera`, `@capacitor/share`, `@capacitor/local-notifications`. `@capacitor/local-notifications` stays in the web app for the dormant scheduler and is excluded from the Android project with `includePlugins`. Merge `native/permissions/AndroidManifest.xml` into `android/app/src/main/AndroidManifest.xml`. `native/permissions/Info.plist` is for a later iOS project only.

### iOS usage descriptions

| Key | Include |
| --- | --- |
| `NSCameraUsageDescription` | Yes. Capture in 작품 찾기. |
| `NSPhotoLibraryUsageDescription` | No, while selection stays on the system picker. |
| `NSPhotoLibraryAddUsageDescription` | No. The app does not save into the photo library. |
| `NSMicrophoneUsageDescription` | No. |
| `NSLocationWhenInUseUsageDescription` | No. |
| `NSContactsUsageDescription` | No. |
| `NSCalendarsUsageDescription` | No. |
| `NSUserNotificationsUsageDescription` / notification entitlement | No, until device notifications are a shipped feature. |

### Android manifest

| Permission | Include |
| --- | --- |
| `android.permission.CAMERA` | Yes. `android.hardware.camera` is not required, so devices without a camera can still install. |
| `READ_MEDIA_IMAGES` / `READ_EXTERNAL_STORAGE` | No for the system picker. |
| `POST_NOTIFICATIONS` | No. The Android project excludes `@capacitor/local-notifications`. `android/app/src/main/AndroidManifest.xml` also removes this permission if a later sync merges it. |
| `RECEIVE_BOOT_COMPLETED`, `WAKE_LOCK` | No. Removed at manifest merge for the same reason. |
| `SCHEDULE_EXACT_ALARM` | No. Removed at manifest merge. |
| `RECORD_AUDIO`, location, contacts, calendar, Bluetooth, SMS, call | No. |

### Later, only if the feature ships

- Native camera permission: already wired to the capture button.
- Photo library permission: only on an OS version whose chosen plugin cannot use the system picker, and only for that minimum access.
- Notification permission: only from `lib/exhibition-notification-client.ts` after a real local or push notification feature, never because an exhibition was saved.
- Sharing: `@capacitor/share` is in the Android shell. `lib/native-share.ts` keeps the single `registerPlugin("Share")` registration. No permission.
