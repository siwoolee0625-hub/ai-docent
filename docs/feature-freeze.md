# Feature freeze

**The NORMAL AI Docent app is feature-frozen as of 2026-09-21.**

Native artwork/exhibition sharing was the last planned product feature.

## Default

Do **not** add new product features unless the user explicitly asks for one.

After this point, work should be limited to:

- bugs
- performance
- accessibility
- security/privacy
- store-review requirements
- packaging/release

Do not propose additional product features in ordinary work.

## Still frozen separately

The Wanted demo remains frozen. See `docs/demo-freeze.md`.

Sharing is **normal-app only**. Do not add share controls to `/demo` or `components/demo/**` unless the user writes `apply this to demo too`.

## Sharing rules that remain in force

- Public catalog artwork (`/artwork/[id]`) and exhibition (`/exhibitions/[id]`) links only
- No login required to open a shared link
- No social feed, public profiles, comments, or follow system
- No new database table for sharing
- Do not share personal artworks, visit query strings, favorites, collections, reflections, or recommendation reasons
- Capacitor Share when packaged; otherwise `navigator.share()` when the browser has it; clipboard copy when it does not; treat `AbortError` as cancellation
