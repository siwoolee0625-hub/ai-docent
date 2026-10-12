# Google Play release audit — AI Docent Android

Audit date: 2026-10-09  
Target: public Google Play release of the phone app in 2026  
Scope: source in this repository. The Wanted demo (`/demo`, `components/demo/**`) was not modified and was not treated as the shipping product.

This pass did not change application code, did not query or change Supabase, did not deploy, and did not build or sign a release AAB. No secrets are included.

Policy dates below were checked against Google’s public pages on 2026-10-09:

- [Target API level requirement](https://developer.android.com/google/play/requirements/target-sdk) — since 2026-08-31, new phone/tablet apps and updates must target Android 16 (API 36).
- [User Data policy](https://support.google.com/googleplay/android-developer/answer/10144311) and [account deletion](https://support.google.com/googleplay/android-developer/answer/13327111).
- [Data safety form](https://support.google.com/googleplay/android-developer/answer/10787469).
- [Closed testing for new personal accounts](https://support.google.com/googleplay/android-developer/answer/14151465).
- [Play Console requirements, including a reviewer demo account](https://support.google.com/googleplay/android-developer/answer/17125096).

## Verdict

**Not ready for public production.**

The product loop is implemented in the normal app, and `targetSdkVersion` / `compileSdk` are already 36. Release is blocked by items that Play review and a public commercial catalog both depend on: a privacy policy that still calls itself a draft, no Play-ready account-deletion URL, unverified row-level security on the core library tables, unauthenticated paid AI routes, Commons images that require attribution, and the absence of a signed release bundle plus Play Console declarations.

Live database state was last probed on 2026-09-21 in `docs/pre-release-database-audit.md`. Those results are cited as historical evidence. They were not re-checked in this audit.

## Severity

| Level | Meaning |
| --- | --- |
| P0 | Must fix before a public production release |
| P1 | Important before release; a rejection or a user-trust failure is plausible |
| P2 | Can ship and improve after release |

## Already in the shipping path

These items were verified in source. They are not open findings.

| Area | What the code does | Evidence |
| --- | --- | --- |
| Email authentication | Sign-in, sign-up with email confirmation, password reset, session refresh, and route protection for the normal app | `components/AuthScreen.tsx`, `app/auth/callback/route.ts`, `app/auth/forgot-password/page.tsx`, `app/auth/update-password/page.tsx`, `lib/supabase/proxy.ts`, `lib/auth-paths.ts` |
| Artwork identification | Camera or photo selection, 8 MB and MIME checks, server-side OpenAI analysis, catalog match, Korean error copy, retry | `components/ScanView.tsx`, `app/api/artworks/identify/route.ts`, `lib/artwork-identify-upload.ts`, `docs/mobile-permissions.md` |
| AI docent | Artwork-scoped chat, source list returned with the answer, in-app trust footnote | `app/api/docent/chat/route.ts`, `components/DocentChat.tsx`, `components/AiTrustNotice.tsx` |
| Saves, collections, recommendations | Favorites, collections, scored artwork recommendations, scored exhibition recommendations | `lib/user-library.ts`, `lib/artwork-recommendations.ts`, `lib/exhibition-recommendations.ts` |
| In-app account deletion | Signed-in user can delete the account from Settings. The server uses the session user id, removes private storage and library rows, then calls `auth.admin.deleteUser` | `components/SettingsView.tsx`, `components/AccountDeleteDialog.tsx`, `app/settings/actions.ts`, `lib/account-deletion.server.ts` |
| API key handling | OpenAI and the Supabase service role are read only on the server. A public `NEXT_PUBLIC_` service-role variable throws | `lib/analyze-artwork-image.ts`, `lib/docent-chat.ts`, `lib/supabase/admin.ts` |
| Target API 36 | `minSdkVersion` 24, `compileSdkVersion` 36, `targetSdkVersion` 36. A previous debug merge recorded `targetSdkVersion="36"` | `android/variables.gradle`, `android/app/build.gradle`, `android/app/build/intermediates/merged_manifest/debug/processDebugMainManifest/AndroidManifest.xml` |
| Android permissions | `INTERNET` and `CAMERA` only. Camera hardware is optional. Notification, boot, wake, and exact-alarm permissions are removed at merge. Photo selection is the system picker | `android/app/src/main/AndroidManifest.xml`, `capacitor.config.ts` (`includePlugins` omits local notifications) |
| Cleartext | `android:usesCleartextTraffic="false"` and Capacitor `cleartext: false`. The shell loads `https://ai-docent-ten.vercel.app` | `AndroidManifest.xml`, `capacitor.config.ts` |
| External links | Hosts other than the app origin are handed to `ACTION_VIEW` | `capacitor.config.ts` `allowNavigation`, Capacitor `Bridge.launchIntent` |
| Branded launcher art | Density PNGs for `ic_launcher` and `ic_launcher_foreground` are a framed artwork-and-magnifier mark. Splash uses `@drawable/splash_icon` | `android/app/src/main/res/mipmap-*/`, `android/app/src/main/res/values/styles.xml` |

---

## 1. Core feature completeness

### GP-P1-01 — Cold start with no network is not an in-app failure screen

**Current implementation.** After the site has loaded, `OfflineNotice` shows “네트워크에 연결할 수 없어요.” Production builds register `public/sw.js`, which caches `/offline.html`. Scan, docent, and library actions have their own retry copy.

**Evidence.** `components/OfflineNotice.tsx`, `app/layout.tsx`, `components/ServiceWorkerRegister.tsx` (registration skipped when `NODE_ENV !== "production"`), `public/sw.js`, `public/offline.html`, `next.config.ts` (`experimental.useOffline: true`).

**What is missing.** Capacitor does not set `server.errorPath`. `BridgeWebViewClient` only loads an error URL when that path is configured. The first launch of the APK with no connectivity therefore falls through to the system WebView error page. Service-worker offline behavior inside this WebView was not executed in this audit.

**Files.** `capacitor.config.ts`, `android/app/src/main/java/app/aidocent/MainActivity.java`, `public/offline.html`, `public/sw.js`, `components/ServiceWorkerRegister.tsx`.

**Recommended fix.** Set a Capacitor error path that loads the existing offline page for main-frame failures, and confirm on a device that airplane mode before first launch, and airplane mode after a successful launch, both show the Korean offline screen with a retry.

### GP-P2-01 — Android Back is implemented and has not been exercised on API 36

**Current implementation.** `MainActivity` disables Capacitor’s default back handler and injects `android-back.js`. The script closes a dialog, walks in-app history, returns to Home from a top tab, and returns `"exit"` on Home so the activity finishes. Links whose host is not the Vercel origin open outside the WebView.

**Evidence.** `capacitor.config.ts` (`App.disableBackButtonHandler`), `android/app/src/main/java/app/aidocent/MainActivity.java`, `android/app/src/main/assets/android-back.js`, `node_modules/@capacitor/android/capacitor/src/main/java/com/getcapacitor/Bridge.java` `launchIntent`.

**What is missing.** No device pass on Android 16 predictive back, gesture navigation, or a `target="_blank"` museum link from inside the packaged WebView. The callback is attached in `onResume` and always consumes the back event before the script answers.

**Files.** Same as the evidence list, plus `components/ArtworkDetailView.tsx` and `components/ExhibitionDetailView.tsx` (`target="_blank"`).

**Recommended fix.** On an API 36 device, walk Home → Explore → artwork → external 출처 → system Back, and Home → system Back (app exits). Adjust the callback only if that pass fails.

### GP-P2-02 — Feature loop is present; this audit did not click through it

Authentication, scan, docent chat, favorites, collections, artwork recommendations, and exhibition recommendations all have normal-app implementations (see the table above). Empty, error, and minimum-favorite states exist in code (`lib/library-errors.ts`, `RECOMMENDATION_MIN_FAVORITES` / `EXHIBITION_RECOMMENDATION_MIN_FAVORITES`). They were not run in a browser or on a device for this document.

**Recommended fix.** Use the reviewer account (GP-P0-08) for one full pass on the release candidate before Play review: sign up, confirm email, save five works, open Taste recommendations, save an exhibition, scan a photo, ask the docent one question, then delete the account.

---

## 2. Privacy and security

### GP-P0-01 — The public privacy policy is still a draft and has no operator

**Current implementation.** `/privacy` is a public route (it is not in `PROTECTED_PREFIXES`). Settings links to it and to `#ai-guide`. The page lists account data, photo handling, OpenAI, Supabase, and Vercel, and it states that chat is not stored as an account history.

**Evidence.** `app/privacy/page.tsx` lines 7–8 and 25–26 call the page a draft and say it is not a legally reviewed policy. The same file’s 문의 section says the operator and contact are not designated, with an explicit TODO. `components/AuthScreen.tsx` does not link to `/privacy`. `components/SettingsView.tsx` does.

**What is missing.** Play requires a privacy policy that discloses collection, use, and sharing, both inside the app and as a Play Console URL. A page that disclaims itself and names no controller or contact does not meet that bar. Korean users also have no privacy contact.

**Files.** `app/privacy/page.tsx`, `components/SettingsView.tsx`, `components/AuthScreen.tsx`.

**Recommended fix.** Replace the draft with a policy that names the operator, a contact email, the data in the Data safety worksheet below, retention, and account deletion. Link it from the signed-out screen as well as Settings. Put the final HTTPS URL in Play Console. Have counsel review it before production.

### GP-P0-02 — In-app deletion exists; the Play account-deletion URL does not

**Current implementation.** Settings → 계정 삭제 opens a confirm sheet. `deleteAccount()` refuses demo mode, then `deleteCurrentAccount()`:

1. Requires `supabase.auth.getUser()` and ignores any client-supplied user id.
2. Deletes objects in the `personal-artworks` bucket for that user.
3. Deletes `collection_items`, `collections`, `favorites`, and `profiles` with the service role.
4. Deletes the auth user, relying on `ON DELETE CASCADE` for `personal_artworks`, `artwork_views`, `artwork_reflections`, `exhibition_saves`, and `exhibition_visits`.
5. Clears onboarding and recently-viewed local storage and signs out.

**Evidence.** `lib/account-deletion.server.ts`, `app/settings/actions.ts`, `components/AccountDeleteDialog.tsx`, `lib/account-local-state.ts`. `/settings` is auth-gated in `lib/supabase/proxy.ts`. `/privacy` describes deletion and does not offer a form, a mailto, or a deletion control. The 문의 section says there is no contact.

**What is missing.** Play requires both an in-app path and a web resource where a user can request account and associated-data deletion without reinstalling the app. The web resource must load, name the app or developer, and make the deletion path easy to find. A customer-service email or a form is an accepted web path. Neither exists. There is no URL in the repo that is ready to paste into the Play Console account-deletion field. Cascade on the live `favorites` / `collections` tables was unverified on 2026-09-21 and was not re-checked.

**Files.** `app/privacy/page.tsx`, `app/settings/page.tsx`, `lib/account-deletion.server.ts`, `lib/auth-paths.ts`, `lib/supabase/proxy.ts`.

**Recommended fix.** Publish a stable URL, for example `https://ai-docent-ten.vercel.app/privacy#delete-account`, that names AI Docent, explains how to sign in on the web and delete the account, and gives an email for people who cannot sign in. Enter that URL in the Data safety / account-deletion field. Before release, delete a test account and confirm the auth user, library rows, and `personal-artworks` objects are gone.

### GP-P0-03 — Library RLS is not in the repo and was unverified live

**Current implementation.** The normal app reads and writes `favorites`, `collections`, and `collection_items` with the signed-in Supabase client (`lib/user-library.ts`). Tracked migrations enable owner-only RLS for `personal_artworks`, `artwork_views`, `artwork_reflections`, `exhibition_saves`, and `exhibition_visits`.

**Evidence.** `supabase/migrations/20260918_personal_artworks.sql`, `20260920_artwork_views.sql`, `20260920_artwork_reflections.sql`, `20260921_exhibition_saves.sql`, `20260921_exhibition_visits.sql`. A search of `supabase/**/*.sql` finds no `CREATE POLICY` for `favorites`, `collections`, or `collection_items`. `docs/pre-release-database-audit.md` (2026-09-21) records those three tables as live and their RLS as unverified. The same audit records `profiles` without the Taste Starter columns, and anonymous `SELECT` of `profiles.id`. `supabase/migrations/20260921_profiles_taste_starter.sql` would revoke anon and add owner policies, and that file was marked not applied.

**What is missing.** This audit did not re-query production. Until owner policies are confirmed on the live project, another signed-in user may be able to read or write someone else’s saves and collections. Anonymous listing of profile ids, if still true, exposes user identifiers.

**Files.** `lib/user-library.ts`, `supabase/migrations/20260921_profiles_taste_starter.sql`, `docs/pre-release-database-audit.md`. There is no tracked SQL file that creates `favorites` or `collections`.

**Recommended fix.** In the Supabase SQL editor, read `pg_class.relrowsecurity` and `pg_policies` for `favorites`, `collections`, `collection_items`, and `profiles`. Add owner-only policies and `REVOKE` from `anon` where they are absent. Apply `20260921_profiles_taste_starter.sql` if the Taste columns are still missing. Confirm with two test users that each JWT can see only its own rows. Do not grant the service role to the client.

### GP-P0-04 — Identify and docent APIs accept anonymous callers and have no app rate limit

**Current implementation.** `POST /api/artworks/identify`, `/api/artworks/identify/similar`, `/api/artworks/identify/explain`, and `/api/docent/chat` run OpenAI on the server. The key is `process.env.OPENAI_API_KEY`. Identify rejects a missing file, a disallowed MIME type, and files over 8 MB. Docent rejects a non-UUID artwork id and questions longer than 800 characters. The UI routes `/scan` and the rest of the app shell require a session. The API routes do not.

**Evidence.** `app/api/artworks/identify/route.ts`, `app/api/artworks/identify/similar/route.ts`, `app/api/artworks/identify/explain/route.ts`, and `app/api/docent/chat/route.ts` contain no `getUser()` call. `lib/auth-paths.ts` does not treat `/api` as protected, so `lib/supabase/proxy.ts` refreshes the session and still lets the request through. A repo search finds no application rate limiter on these routes. OpenAI request bodies do not set a zero-retention or `store: false` flag (`lib/analyze-artwork-image.ts`, `lib/docent-chat.ts`, `lib/artwork-no-match-explain.ts`, `lib/artwork-identify-verify.ts`).

**What is missing.** Anyone who can reach `https://ai-docent-ten.vercel.app` can spend the OpenAI budget and send arbitrary images to the model. Play review and public users will be on that same origin because the Capacitor shell loads it. Vercel or OpenAI project limits were not inspected; they are not a substitute for an application check.

**Files.** The four route files above, `lib/supabase/proxy.ts`, `lib/auth-paths.ts`, `lib/analyze-artwork-image.ts`, `lib/docent-chat.ts`.

**Recommended fix.** Require a verified Supabase session on every OpenAI route. Add a per-user limit (for example a small number of identify and docent calls per hour) and return a clear Korean error when it trips. Keep the service role and `OPENAI_API_KEY` server-only.

### GP-P1-02 — Photo retention at OpenAI is not disclosed

**Current implementation.** An identify photo is sent to OpenAI as a base64 data URL. The app writes it to Storage only when the user saves a personal artwork (`lib/personal-artworks.ts`, path `{userId}/{uuid}`). Account deletion removes that prefix. The privacy draft says an unsaved photo is not kept in the app’s user storage, and that OpenAI receives identify photos and docent questions.

**Evidence.** `app/privacy/page.tsx` (사진 / AI 처리, 제3자 처리), `lib/analyze-artwork-image.ts`, `lib/personal-artworks.ts`, `lib/account-deletion.server.ts`.

**What is missing.** The policy does not say how long OpenAI may keep prompts and images for abuse monitoring, and the API calls do not select a zero-retention option. Data safety must describe data shared with a third party for app functionality.

**Files.** `app/privacy/page.tsx`, `lib/analyze-artwork-image.ts`, `lib/docent-chat.ts`.

**Recommended fix.** State in the privacy policy that photos and questions are sent to OpenAI to identify works and write answers, whether they are used to train models, and the retention window that matches the OpenAI account settings. If the product promise is “unsaved photos are not kept,” enable the corresponding OpenAI retention setting and name it in the policy.

### GP-P1-03 — `android:allowBackup="true"`

**Current implementation.** The application element allows Auto Backup. Auth cookies live in the WebView of the remote site.

**Evidence.** `android/app/src/main/AndroidManifest.xml` line 9.

**What is missing.** A backup can include WebView cookies and therefore a signed-in session. There is no backup-rules file excluding that data.

**Files.** `android/app/src/main/AndroidManifest.xml`.

**Recommended fix.** Set `android:allowBackup="false"`, or add `android:dataExtractionRules` and `android:fullBackupContent` that exclude WebView cookies and app data. Re-test sign-in after the change.

### GP-P2-03 — Account-deletion copy omits saved photos

**Current implementation.** The confirm sheet warns that saves, collections, reflections, recently viewed works, saved exhibitions, and visit records are deleted. The server also deletes personal-artwork images. The privacy page mentions those photos.

**Evidence.** `lib/account.ts` `ACCOUNT_DELETE_WARNING`, `lib/account-deletion.server.ts`.

**Recommended fix.** Add the saved scan photos to the confirm sentence so it matches the deletion job.

---

## 3. Artwork content rights

Import scripts are written to avoid storing images that the museums do not offer for reuse. The running app does not read `image_license` when it decides to render a picture. `Artwork` and `ARTWORK_SELECT_COLUMNS` include `is_public_domain` and `source_url`, and they omit `image_license` (`lib/artwork.ts`).

| Source in import code | Image handling in the script | File |
| --- | --- | --- |
| Art Institute of Chicago | Stored only when `is_public_domain` is true. License string: CC0 1.0 | `scripts/import-aic-artworks.ts` |
| The Met | Stored only when `isPublicDomain` is true. License string: Public Domain / The Met Open Access | `scripts/import-met-artworks.ts` |
| Cleveland Museum of Art | Stored only for `share_license_status` CC0 | `scripts/import-cleveland-artworks.ts` |
| Rijksmuseum | CC0 or a Commons public-domain image | `scripts/import-rijksmuseum-artworks.ts` |
| Louvre, National Gallery, MoMA | Metadata only. Image URL is not stored. National Gallery narrative data is noted as CC BY-NC-ND for images | `scripts/import-korean-priority-overseas.ts` |
| MMCA | Image URL null. License text says reproduction and transmission are not allowed | `scripts/lib/korean-domestic-import.ts` |
| 국가유산청 | Image stored only for a public-domain era and KOGL type 0 (`imageNuri` E) or type 1 (`imageNuri` A) | `scripts/lib/korean-domestic-import.ts` `preferredChaImage`, `koglLicense` |
| e뮤지엄 | Image URL left null, including when `glsv` is 1, because the image URL is a short-lived token | `mapEmuseumDetail` in the same file |
| Exhibitions | A poster is shown only when `image_reuse_status` is `kogl_type0`, `kogl_type1`, `public_domain`, or `wikimedia_commons` | `lib/exhibition.ts` `REUSABLE_IMAGE_STATUSES` |

On 2026-09-21, `artwork_sources` existed and had 0 rows (`docs/pre-release-database-audit.md`). Detail pages can still show a `source_url` from the artwork row as “출처”, and “퍼블릭 도메인” when `is_public_domain` is true (`components/ArtworkDetailView.tsx`).

### GP-P0-05 — Eight Commons fallbacks require attribution and the UI does not show it

**Current implementation.** `data/artwork-image-fallbacks.ts` builds `COMMONS_BY_ARTWORK_ID` from every record that has an `image_url`, with no license filter. `verifiedArtworkImageFallback()` returns that URL, and card eligibility treats a Wikimedia URL as a renderable image (`lib/artwork-image.ts`).

**Evidence.** License strings in `data/artwork-image-fallbacks.ts`:

| Line | License | Title |
| --- | --- | --- |
| 939 | CC BY-SA 4.0 | Charing Cross Bridge, London |
| 978 | CC BY-SA 4.0 | Branch of the Seine near Giverny (Mist) |
| 1459 | CC BY 2.0 | (record at this line) |
| 2291 | CC BY-SA 4.0 | (record at this line) |
| 2759 | CC BY-SA 4.0 | (record at this line) |
| 2798 | CC BY-SA 4.0 | (record at this line) |
| 3149 | CC BY 2.0 | (record at this line) |
| 3227 | CC BY 2.0 | (record at this line) |

Each of those records also has `commons_file_page`. The detail UI never reads `license` or `commons_file_page`. CC BY and CC BY-SA allow commercial display only with the attribution those licenses require. CC BY-SA also carries share-alike duties if the app creates an adaptation.

**What is missing.** A commercial Play app cannot treat these eight files like CC0. The rest of the fallback file is labeled Public Domain or CC0, or is an AIC LQIP data URI that `hasRenderableCardImage()` already rejects as a finished image.

**Files.** `data/artwork-image-fallbacks.ts`, `lib/artwork-image.ts`, `components/ArtworkDetailView.tsx`.

**Recommended fix.** Remove these eight URLs from the display map before release, or render the required credit (title, author, license, and `commons_file_page`) on every surface that shows the file, including cards if the license requires it. Prefer removal for the first release. Re-run `scripts/audit-aic-image-fallbacks.ts` only with a license allow-list of public domain and CC0.

### GP-P1-04 — KOGL type 1 attribution is stored and not rendered

**Current implementation.** Heritage images with `imageNuri` A are stored with the license text “공공누리 제1유형(출처표시); 국가유산청 제공 사진.” Exhibition posters with `kogl_type1` are eligible to display. The screen shows a “출처” link when `source_url` exists. It does not show the KOGL type or the provider name from `image_license`.

**Evidence.** `scripts/lib/korean-domestic-import.ts` `koglLicense`, `lib/artwork.ts` select columns, `lib/exhibition.ts` `exhibitionHasReusableImage`, `components/ArtworkDetailView.tsx`, `components/ExhibitionDetailView.tsx`.

**What is missing.** 공공누리 제1유형 requires source indication. A generic 출처 link is only sufficient when the linked page is the actual source and the app also shows the provider. The license string never reaches the client for artworks.

**Files.** Same as the evidence list.

**Recommended fix.** Select `image_license` (and the exhibition equivalent) and show “국가유산청 · 공공누리 제1유형” next to the source link whenever that status is stored. Keep type 0 / public-domain rows on the shorter “퍼블릭 도메인” label.

### GP-P1-05 — The app will display any usable `image_url`

**Current implementation.** `preferredArtworkImageSrc()` accepts a usable HTTPS image URL. It does not consult `image_license` or `is_public_domain`. Korean modern works are often kept off image cards by a missing URL, an excluded id list, or a non-image URL (`lib/korean-discovery-images.ts`). That is a catalog filter, not a rights check at render time.

**Evidence.** `lib/artwork-image.ts` `isUsableArtworkImageUrl`, `hasRenderableCardImage`. `docs/pre-release-database-audit.md` recorded 1,154 non-null `image_url` values on 2026-09-21. This audit did not re-count them or sample licenses.

**What is missing.** A later SQL edit, a mirror into the public `artwork-images` bucket, or a row whose `image_url` is set despite a restrictive `image_license` will appear in the commercial app. The public Storage bucket itself was unverified in the September audit.

**Files.** `lib/artwork-image.ts`, `scripts/mirror-artwork-images.ts`, `lib/korean-discovery-images.ts`.

**Recommended fix.** Before release, run a read-only report of live `image_url` values whose `image_license` is null, non-CC0, non-public-domain, or contains “무단” / “not stored”, and of any URL that is not AIC, Met, Cleveland, Rijksmuseum, Wikimedia Commons, 국가유산청, or the project’s own Storage bucket. Hide or replace the failures. Add a server-side allow-list so a restrictive license cannot be paired with a rendered URL.

---

## 4. Android release requirements

### GP-P0-06 — There is no upload key and no release AAB

**Current implementation.** `applicationId` is `app.aidocent`. `versionCode` is 1 and `versionName` is `"1.0"`. The release build type sets `minifyEnabled false` and does not set `signingConfig`. No `storeFile`, keystore, or `bundleRelease` output is in the Android project. A debug APK metadata file exists under `android/app/build/outputs/apk/debug/` and reports the same id and version. This audit did not generate a release build.

**Evidence.** `android/app/build.gradle`, `capacitor.config.ts` (`appId: "app.aidocent"`), `android/app/src/main/res/values/strings.xml`.

**What is missing.** Play accepts an Android App Bundle signed with the upload key and enrolled in Play App Signing. An unsigned or debug-signed artifact cannot be the production release. `versionCode` 1 is valid for the first upload and must increase on every later upload.

**Files.** `android/app/build.gradle`, `android/variables.gradle`.

**Recommended fix.** Create the upload keystore outside the git tree. Point `signingConfigs.release` at environment variables or an untracked `keystore.properties`. Run `bundleRelease` only when you intend to upload. Enroll Play App Signing in Play Console. Do not commit the keystore or passwords.

### GP-P1-06 — Toolchain matches API 36 on paper; the release binary is untested

**Current implementation.** Android Gradle Plugin 8.13.0, Gradle 8.14.3, Capacitor Android 8.5.2 (`package.json`), `compileSdk` 36, `targetSdkVersion` 36, `minSdkVersion` 24. Included native plugins are App, Camera, and Share. Local notifications stay out of the Android project.

**Evidence.** `android/build.gradle`, `android/gradle/wrapper/gradle-wrapper.properties`, `android/variables.gradle`, `package.json`, `android/app/src/main/assets/capacitor.plugins.json`.

**What is missing.** No release AAB was inspected for 16 KB ELF alignment. Capacitor 8’s Java/Kotlin plugins do not obviously ship project-owned `.so` files; that is not a measurement of the merged bundle. Edge-to-edge behavior on target 36 was not checked on a device. `splash_window.xml` references `@drawable/splash_symbol`, and that drawable was not found as `.xml` or `.png` under `res/drawable`. The splash *theme* uses `@drawable/splash_icon`, which does exist. A clean resource link can still fail on `splash_symbol`.

**Files.** `android/app/src/main/res/drawable/splash_window.xml`, `android/app/build.gradle`, `android/variables.gradle`.

**Recommended fix.** Produce the release AAB and run Play Console’s pre-launch report plus a 16 KB alignment check. Point `splash_window.xml` at `@drawable/splash_icon` or add the missing symbol. Install the AAB on an API 36 phone and confirm the status bar does not cover the tab bar.

### GP-P2-04 — Play Console still needs a 512 px icon and a feature graphic

**Current implementation.** Launcher and splash art in the Android project is the framed magnifier mark. `drawable-v24/ic_launcher_foreground.xml` is still the Android Studio template vector; the adaptive icon XML references `@mipmap/ic_launcher_foreground`, and those PNGs are the branded mark.

**Evidence.** `android/app/src/main/res/mipmap-anydpi-v26/ic_launcher.xml`, `mipmap-xxxhdpi/ic_launcher_foreground.png`, `drawable-v24/ic_launcher_foreground.xml`.

**What is missing.** The repo has no Play listing package: 512×512 icon, 1024×500 feature graphic, phone screenshots, short description, or full description.

**Recommended fix.** Export the branded mark at Play’s required sizes. Do not upload the Android Studio robot vector.

### GP-P2-05 — `versionCode` / `versionName` have no release record

**Current implementation.** Both are hardcoded as `1` and `"1.0"` in `android/app/build.gradle`.

**Recommended fix.** Keep 1 / 1.0 for the first production upload. Record the mapping in the Play release notes and bump `versionCode` for every subsequent AAB.

---

## 5. Google Play Console requirements

These items live in Play Console, not in git. The repo contains no Data safety export, no reviewer credentials, and no closed-testing record. Absence from git is expected for passwords. It still means the release checklist is incomplete.

### GP-P0-07 — Data safety form is not prepared

**Current implementation.** The app collects and shares the data below. No Play Console form is in the repository, and this audit could not open the developer account.

**What is missing.** Every app on a closed, open, or production track must complete Data safety. The answers have to match the privacy policy and the binary.

**Recommended fix.** Submit the worksheet below, then read it back against a release build. Declare account deletion as provided, with the URL from GP-P0-02.

#### Data safety worksheet (from code, not from a submitted form)

| Data | Collected | Shared | Purpose | Optional? | Notes for the form |
| --- | --- | --- | --- | --- | --- |
| Email address | Yes | Supabase Auth | Account management | Required to register | Password is a credential, not a Data safety “password” export of the hash. Say that authentication credentials are handled by Supabase |
| App interactions: saved artworks, collections, reflections, recently viewed works, saved exhibitions, visit records, Taste Starter status | Yes | Supabase | App functionality | Created by using those features | User-generated content |
| Photos | Yes | OpenAI for identification; Supabase Storage only if the user saves | App functionality | Camera and upload are user-initiated | Do not declare photo-library access. The manifest has no `READ_MEDIA_IMAGES` |
| Chat text | Yes, sent to generate an answer | OpenAI | App functionality | User-initiated | Not stored as an account transcript in this codebase |
| Device or other IDs | Not implemented in app code | — | — | — | Do not declare advertising ID. There is no ads SDK |
| Location, contacts, SMS, microphone, calendar | Not requested | — | — | — | Manifest and `docs/mobile-permissions.md` |
| Data sold | No code path | — | — | — | Privacy draft says third-party sale is not implemented |
| Encryption in transit | HTTPS only | Supabase, OpenAI, Vercel | — | — | `usesCleartextTraffic` is false |
| Deletion | In-app path exists | — | — | — | Web URL is GP-P0-02 and is not ready |

### GP-P0-08 — No reviewer test account is documented

**Current implementation.** Almost every product screen redirects to `/` unless the visitor has a verified session (`lib/auth-paths.ts`, `lib/supabase/proxy.ts`). Email confirmation is part of sign-up (`components/AuthScreen.tsx`).

**What is missing.** Play asks for an active demo account, login details, and any other resources the reviewer needs. Credentials must not be committed.

**Files.** `lib/auth-paths.ts`, `components/AuthScreen.tsx`.

**Recommended fix.** Create a dedicated confirmed Supabase user with a few saved works and one saved exhibition. Enter the email and password under Play Console app access. Add a one-line note that scan can use any artwork photo and that the camera permission appears only after 사진 찍기. Leave `/demo` out of the instructions.

### GP-P0-09 — Closed testing depends on the developer account, which this repo cannot see

**Current implementation.** Nothing in the project records a Play closed-test track, tester count, or production-access application.

**What is missing.** If the Play Console account is a personal account created after 2023-11-13, production access requires a closed test with at least 12 testers opted in continuously for the 14 days before the application. Organization accounts should still run a closed test; the 12-tester rule is specifically the personal-account gate. This audit cannot see which kind of account will publish AI Docent.

**Recommended fix.** Confirm the account type in Play Console. If the 12-tester rule applies, ship the release-candidate AAB to closed testing only after GP-P0-01 through GP-P0-06 are fixed, keep 12 testers opted in for 14 days, then answer the production-access questions. Do not apply for production on a debug APK.

### GP-P1-07 — Store listing assets and the public privacy URL are console work

**Current implementation.** The Android label is “AI Docent” (`android/app/src/main/res/values/strings.xml`). The site that the shell loads is `https://ai-docent-ten.vercel.app`.

**What is missing.** Play listing text, screenshots, feature graphic, content rating questionnaire, ads declaration (the app has no ads SDK), news or health declarations (not applicable from the code), and the privacy-policy URL field. Target audience and whether the app is designed for children were not specified in the repo. The product is a signed-in art guide; it should be declared as not designed for children unless product intent says otherwise.

**Recommended fix.** Complete the store listing and the content-rating questionnaire from the real app, using the normal signed-in UI. Set the privacy URL only after GP-P0-01 is a finished policy.

---

## Suggested order

1. Finish the privacy policy and the public deletion URL (GP-P0-01, GP-P0-02).
2. Confirm or add live RLS, then apply the Taste Starter profile migration if it is still pending (GP-P0-03).
3. Require a session and a rate limit on the four OpenAI routes (GP-P0-04).
4. Remove the eight CC BY / CC BY-SA fallbacks, then sample live `image_url` licenses (GP-P0-05, GP-P1-04, GP-P1-05).
5. Sign an AAB with an upload key kept outside git, and fix `splash_symbol` if the release resource link fails (GP-P0-06, GP-P1-06).
6. Fill Data safety, app access, and the store listing (GP-P0-07, GP-P0-08, GP-P1-07).
7. Run closed testing for as long as the developer account requires, including the offline, back, and account-deletion checks (GP-P0-09, GP-P1-01, GP-P2-01).

## What this audit did not verify

- The live Supabase project after 2026-09-21.
- Play Console account type, Data safety answers, or an existing closed test.
- A release AAB, Play App Signing, or 16 KB alignment of the merged native libraries.
- Behavior on an Android 16 device or in the production WebView.
