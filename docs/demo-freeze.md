# Wanted demo freeze

**The Wanted demo is frozen. Future changes are normal-app only unless explicitly requested for demo.**

`/demo` is the frozen Wanted submission version. Keep that URL.

## Default rule

ALL future product, feature, and UI updates apply to the **normal authenticated app only**.

Do **not** update demo unless the request explicitly says:

`apply this to demo too`

Do not infer permission.

Frozen:

- `/demo`
- `components/demo/**`
- demo-specific wrappers/routes (`app/demo/`, `DemoScreen`, `frozen-screens.tsx`)

Do not modify demo screens during ordinary feature work.
Do not refactor demo just because normal components change.

## What is frozen

Freeze applies primarily to:

- UX
- UI
- feature behavior
- navigation
- screen structure
- save behavior (browser-only demo library)
- filter UI
- onboarding
- localStorage behavior

Do not change unless explicitly requested:

- demo entry
- demo onboarding
- demo nav
- demo localStorage behavior
- demo save behavior
- demo filter UI
- demo screen composition

## Frozen demo screens

- `DemoOnboardingView`
- `DemoHomeView` (+ `DemoHomeActions`, `DemoHomeArtworkFeed`, `DemoHomeExhibitionFeed`, `DemoHomeSpotlightCard`)
- `DemoScanView`
- `DemoArtworkDetailView` + `DemoDocentChat`
- `DemoCollectionsView` + `DemoCollectionDetailView`
- `DemoTasteView` + `DemoTasteClient`
- `DemoExhibitionsView` + `DemoExhibitionDetailView`
- `DemoExploreView`
- `DemoBottomNav`

Route/branch helpers:

- `app/demo/page.tsx`
- `DemoScreen`
- `frozen-screens.tsx`

Frozen presentational copies in `components/demo/ui/`:

- `ArtworkCard`
- `ArtworkImage`
- `ArtworkGrid`
- `ArtworkFillList`
- `SaveButton`
- `AddToCollectionButton`
- `ExhibitionCard`
- `ExhibitionSection`

## Shared presentational UI

Do **not** treat shared presentational UI as freely shared.

If modifying a shared presentational component used by demo (`ArtworkCard`, `ArtworkImage`, `ArtworkGrid`, `SaveButton`, shared layout/navigation helpers):

- create/use a normal-only version, OR
- branch normal behavior cleanly

Do NOT let a shared component change alter frozen demo UX accidentally.

When modifying any such component, assume **normal-app only**:

1. If `components/demo/ui/` already has a frozen copy, edit `components/*.tsx` only
2. If demo still imports the shared file, copy the current implementation into `components/demo/ui/`, point demo screens at that copy, then edit the original
3. Do not change demo presentational UI unless the request says `apply this to demo too`

Still-shared presentational files (e.g. `PageHeader`, `EditorialTabs`, `SearchBar`, `ExploreFilters`) must be copied into `components/demo/ui/` **before** a normal-app visual change.

Do not duplicate stable utility code.

## What stays shared

Catalog/database data may remain shared. That is acceptable:

- new artwork rows may still appear in demo
- shared factual corrections may still appear in demo

Do NOT create a second database. Do not snapshot the catalog unless explicitly requested later.

Also keep shared:

- types
- image helpers
- formatting helpers
- public artwork data helpers
- API safety code

Demo browser data stays local:

- `ai-docent-demo-favorites`
- `ai-docent-demo-collection`
- `ai-docent-demo-personal-artworks`

Do not migrate demo state into authenticated Supabase tables.

## Only allowed without explicit permission

- critical security fixes
- severe production-breaking bug fixes
- shared data/API safety fixes that do not alter demo UX

## Architecture

- Public entry: `/demo` only. Do not change this URL.
- Demo navigation continues without auth via the existing demo cookie.
- Normal routes (`/`, `/home`, `/scan`, `/collections`, …) use the evolving app.
- UI branching is centralized in `DemoScreen` (server) and `AppShell` (chrome/nav).
- Use `isDemoMode()` on the client, `isDemoModeServer()` in RSC, and `useDemoMode()` in React trees that already have the provider.

Frozen screen copies live in `components/demo/`. Frozen presentational copies live in `components/demo/ui/`. Shared types, data helpers, and API safety stay in `components/` and `lib/`.

When changing the normal app, edit `components/*.tsx` (and `app/` pages). Do not edit `components/demo/` unless asked to apply the change to demo too.

## Last demo data update

2026-09-20: Demo Explore/search was aligned to the full unique catalog (1,188 works after exact dedupe). This was the last allowed demo update.

Future updates are **normal-app only** unless the request explicitly says `apply this to demo too`.

The NORMAL app is also **feature-frozen** as of 2026-09-21. See `docs/feature-freeze.md`.
