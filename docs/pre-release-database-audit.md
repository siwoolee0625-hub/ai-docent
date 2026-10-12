# Pre-release database audit

Audit date: 2026-09-21  
Scope: NORMAL authenticated app only. Frozen Wanted demo UX was not modified and is out of scope except where it shares catalog data.  
Method: source + tracked SQL inventory, prior conversation notes, and **read-only** live PostgREST probes (`GET` with `limit=0`). No inserts, updates, deletes, alters, or migration runs.

Live project probed: `anlhvwrtsgwaqydlfkyv.supabase.co`

# Executive summary

Overall status: **READY AFTER MIGRATIONS**

The live database already has the public catalog and the recent private feature tables (`personal_artworks`, `artwork_views`, `artwork_reflections`, `exhibition_saves`, `exhibition_visits`, `exhibition_visit_items`). Several migrations that implementers originally marked “not applied remotely” **are now present live**.

The remaining schema gap is Taste Starter: `public.profiles` exists with `id` and `created_at` only. `taste_starter_status` / `taste_starter_updated_at` are **missing**. The app currently stores starter completion in `auth.users` metadata as a fallback, so Home/Taste can look finished while the intended table is incomplete.

Untracked core user tables (`favorites`, `collections`, `collection_items`) exist live, but **no tracked SQL defines their RLS**. That is the main security verification still required before calling the database release-complete.

`artwork_sources` exists and is empty (0 rows). That is a data/provenance gap, not a missing table.

No application RPCs are used.

# Required before release

1. Apply `supabase/migrations/20260921_profiles_taste_starter.sql` in the Supabase SQL Editor. Live `profiles` is missing `taste_starter_status` and `taste_starter_updated_at`. The file is written to be rerunnable (`IF NOT EXISTS` / `ADD COLUMN IF NOT EXISTS`).
2. Confirm `storage.buckets` contains private `personal-artworks` (same migration as the already-live table). Anon Storage APIs returned `NoSuchBucket`; that is expected for a private bucket and is **not** proof of absence.
3. Confirm RLS policies on untracked user tables: `favorites`, `collections`, `collection_items`. There is no tracked SQL for these. If RLS is off or policies are missing, another authenticated user could read/write another user’s library.
4. Confirm `ON DELETE CASCADE` from `auth.users` on live user-owned tables. Account deletion relies on cascade for views / reflections / saves / visits and only manually deletes library rows + storage + profiles.
5. Confirm public `artwork-images` bucket only if production `image_url` values actually point at it. Live catalog currently has 1,154 non-null `image_url` values; most are expected to be remote museum URLs. This is not a schema blocker for catalog browse if those URLs work.
6. Do **not** rerun `supabase/seed-korean-exhibitions-v2.sql`. It `DELETE`s all exhibitions and all `artist_profiles`.

Not blockers for DB schema, but do not treat UI as proof:

- Taste Starter currently fails soft onto auth metadata.
- Recently viewed / saved exhibitions / visit history / reflection journal also fail soft when tables are missing. Those tables **are live now**, so those soft paths should no longer be hiding a missing-table outage.

# Migration inventory

Tracked files in `supabase/migrations/` (chronological). Production status uses live evidence. Conversation notes that said “not applied remotely” are recorded, then overridden only where live schema proved the object exists.

| Migration | Purpose | Dependency | Production status |
|---|---|---|---|
| `20260918_personal_artworks.sql` | Create private `personal_artworks`; private `personal-artworks` bucket + storage policies | `auth.users` | **VERIFIED APPLIED** (table exists; `anon` `SELECT` revoked with `42501`). Bucket itself: **UNVERIFIED** via Storage API |
| `20260918_collection_personal_artworks.sql` | Make `collection_items.artwork_id` nullable; add `personal_artwork_id` + surrogate `id` + exclusive-source check | `collection_items`, `personal_artworks` | **VERIFIED APPLIED** (`collection_items.id` and `personal_artwork_id` exist) |
| `20260919_personal_artworks_user_metadata.sql` | Add `user_artist`, `user_title` | `personal_artworks` | **VERIFIED APPLIED** (selecting those columns returns table permission error, not `42703`) |
| `20260919_personal_artworks_metadata_source.sql` | Add `metadata_source` | `personal_artworks` | **VERIFIED APPLIED** (same evidence) |
| `20260920_artwork_reflections.sql` | Private viewing notes | `auth.users`, `artworks`, `personal_artworks` | **VERIFIED APPLIED** (table exists; `anon` `SELECT` revoked). Conversation had said not applied; live evidence supersedes that |
| `20260920_artwork_views.sql` | Private recently viewed catalog works | `auth.users`, `artworks` | **VERIFIED APPLIED** |
| `20260921_exhibition_saves.sql` | Private saved exhibitions | `auth.users`, `exhibitions` | **VERIFIED APPLIED** |
| `20260921_exhibition_visits.sql` | Visit sessions + visit items | `auth.users`, `exhibitions`, `artworks`, `personal_artworks` | **VERIFIED APPLIED** (both tables exist; `anon` `SELECT` revoked) |
| `20260921_profiles_taste_starter.sql` | `profiles` Taste Starter status columns + owner RLS | `auth.users` | **NOT APPLIED**. Table exists with `id` + `created_at` only. `taste_starter_status` / `taste_starter_updated_at` return `42703` |

Additional schema SQL **not** in `supabase/migrations/`:

| File | Purpose | Dependency | Production status |
|---|---|---|---|
| `supabase/exhibitions-schema.sql` | `exhibitions`, `exhibition_artists`, `exhibition_tags` + public-read RLS | none (catalog) | **VERIFIED APPLIED** (38 exhibitions, 186 artists, 32 tags; localized/v2 columns also present) |
| `supabase/exhibitions-v2-schema.sql` | Exhibition image provenance; `artist_profiles`; `artist_major_works`; `exhibition_works` | exhibitions schema, `artworks` | **VERIFIED APPLIED** (23 artist profiles, 8 exhibition works, 1 major-work row; v2 columns selectable) |
| `supabase/korean-display-fields.sql` | `*_ko` / recommendation display columns | `artworks`, `artist_profiles`, `exhibitions` | **VERIFIED APPLIED** (those columns selectable; 632 artworks have `short_description_ko`) |

Untracked but live (no `CREATE TABLE` in repo):

| Resource | Production status |
|---|---|
| `artworks` | **VERIFIED APPLIED** / exists. Live count **1,194** (1,154 with `image_url`) |
| `artwork_sources` | **VERIFIED APPLIED** / exists. Live count **0** |
| `favorites` | **VERIFIED APPLIED** / exists. No `id` column (`42703`). Anon count 0 |
| `collections` | **VERIFIED APPLIED** / exists. Anon count 0 |
| `collection_items` | **VERIFIED APPLIED** / exists, including `id` + `personal_artwork_id` |

## Per-migration detail

### `20260918_personal_artworks.sql`

Creates:

- Table `personal_artworks`: `id`, `user_id` → `auth.users` **ON DELETE CASCADE**, `image_path`, `created_at`, visual fields (`visual_summary`, `colors`, `object_category`, `material`, `style_notes`, `title`)
- Index `(user_id, created_at desc)`
- RLS on; `REVOKE ALL` from `public`/`anon`; `GRANT` select/insert/update/delete to `authenticated`
- Owner policies for SELECT/INSERT/UPDATE/DELETE
- Private storage bucket `personal-artworks` (8MB, jpeg/png/webp/gif)
- Storage policies: first path segment must equal `auth.uid()`

Feature: Scan save of unidentified photos; Library personal cards; visit/reflection personal targets.

Idempotent: mostly yes (`IF NOT EXISTS`, `ON CONFLICT (id) DO UPDATE` for the bucket, `DROP POLICY IF EXISTS`). Safe to rerun for schema/policies. Does not truncate rows.

Depends on: `auth.users`.

### `20260918_collection_personal_artworks.sql`

Changes `collection_items`:

- If PK is `(collection_id, artwork_id)`, replace with surrogate `id`
- Drop unique `(collection_id, artwork_id)`
- `artwork_id` nullable
- `personal_artwork_id` → `personal_artworks(id)` **ON DELETE CASCADE**
- CHECK: exactly one of `artwork_id` / `personal_artwork_id`
- Partial unique indexes for each target type

Feature: add unidentified finds to collections.

Idempotent: guarded, but it is a structural rewrite. Second run should no-op once PK is already `id`. **Not** a blind data import. Do not run if `collection_items` is in an unexpected shape without reviewing.

Depends on: existing `collection_items`, `personal_artworks`.

### `20260919_personal_artworks_user_metadata.sql`

Adds `user_artist`, `user_title`. Optional user-entered labels. Idempotent (`ADD COLUMN IF NOT EXISTS`). Depends on `personal_artworks`.

### `20260919_personal_artworks_metadata_source.sql`

Adds `metadata_source` (`user_entered` \| `image_label`). Idempotent. Depends on `personal_artworks`.

Code still has column fallbacks (`PGRST204` / `42703`) for these three columns; live schema no longer needs them.

### `20260920_artwork_reflections.sql`

Creates `artwork_reflections`:

- `user_id` → `auth.users` CASCADE
- `artwork_id` → `artworks` CASCADE (nullable)
- `personal_artwork_id` → `personal_artworks` CASCADE (nullable)
- Exclusive-target CHECK; text 1–300 chars; ≤3 keywords
- Partial unique indexes per target; index `(user_id, updated_at desc)`
- RLS + revoke anon + owner CRUD

Feature: 나의 감상 / 감상 기록.

Idempotent: `CREATE TABLE IF NOT EXISTS` will **not** add constraints if a weaker table already existed. Live table exists and `anon` cannot select. Policy/constraint bodies were not dumped live.

Prior conversation (2026-09-20): not applied; production digest from missing table. **Live now has the table.**

### `20260920_artwork_views.sql`

Creates `artwork_views`: unique `(user_id, artwork_id)`, index `(user_id, viewed_at desc)`, RLS owner CRUD, revoke anon.

Feature: 최근 본 작품. Code upserts then prunes past 20.

Idempotent: yes for create/policies. Unique constraint name is required by the upsert `onConflict: "user_id,artwork_id"`.

Conversation: not applied. **Live table exists.**

### `20260921_exhibition_saves.sql`

Creates `exhibition_saves`: unique `(user_id, exhibition_id)`, index `(user_id, created_at desc)`, RLS owner SELECT/INSERT/DELETE (no UPDATE), revoke anon.

Feature: saved exhibitions + in-app alerts (no extra table).

Conversation: not applied. **Live table exists.**

### `20260921_exhibition_visits.sql`

Creates:

- `exhibition_visits`: `user_id` CASCADE, `exhibition_id` → exhibitions CASCADE, `started_at`, `ended_at`, partial unique active visit `(user_id, exhibition_id) WHERE ended_at IS NULL`
- `exhibition_visit_items`: `visit_id` CASCADE, exclusive catalog/personal target, partial uniques

RLS: visit owner CRUD. Item policies require owning the parent visit; INSERT also requires `ended_at IS NULL`.

Feature: Exhibition Visit Mode.

Conversation: not applied. **Live tables exist.**

### `20260921_profiles_taste_starter.sql`

Intended:

- `profiles(id → auth.users CASCADE, taste_starter_status, taste_starter_updated_at, created_at)`
- CHECK status in (`completed`, `skipped`) or null
- RLS owner SELECT/INSERT/UPDATE (no DELETE grant to `authenticated`)
- `REVOKE ALL` from `public`/`anon`

Live: `profiles` has `id` and `created_at` only. Taste columns missing. Anon `SELECT` on `id` currently **succeeds** (200, 0 rows), so the revoke in this file has not been applied.

Feature: Taste Starter completion. Code upserts profiles, then always writes `user.user_metadata.taste_starter_status`, and reads metadata when the table/column is missing.

**This is the only tracked migration that is still NOT APPLIED.**

# Application resource inventory

Discovered from NORMAL app source (`lib/**`, `app/**`, `components/**` excluding demo-only localStorage). No `.rpc(...)` calls exist in app code.

| Resource | Used by | Privacy | Schema source | Status |
|---|---|---|---|---|
| `artworks` | `lib/supabase-artworks.ts`, Explore/Home/identify, `user-library.ts`, views/reflections/visits | Public catalog read | Untracked `CREATE TABLE`. Columns also in seed/enrichment SQL + `korean-display-fields.sql` | **VERIFIED APPLIED** (1,194 rows) |
| `artwork_sources` | `lib/supabase-artworks.ts` (`source_name`, `source_url`) | Public catalog read; empty | Untracked | **VERIFIED APPLIED**, **0 rows** |
| `artist_profiles` | `lib/supabase-artworks.ts`, `lib/supabase-exhibitions.ts` | Public read | `exhibitions-v2-schema.sql` + `korean-display-fields.sql` | **VERIFIED APPLIED** (23 rows) |
| `artist_major_works` | `lib/supabase-exhibitions.ts` | Public read | `exhibitions-v2-schema.sql` | **VERIFIED APPLIED** (1 row) |
| `exhibitions` | `lib/supabase-exhibitions.ts`, saves/visits/alerts/share | Public catalog read | `exhibitions-schema.sql` + v2 + korean display | **VERIFIED APPLIED** (38 rows; 7 with `image_url`) |
| `exhibition_artists` | `lib/supabase-exhibitions.ts` | Public read | `exhibitions-schema.sql` + v2 `artist_id` | **VERIFIED APPLIED** (186 rows) |
| `exhibition_tags` | `lib/supabase-exhibitions.ts` | Public read | `exhibitions-schema.sql` | **VERIFIED APPLIED** (32 rows) |
| `exhibition_works` | `lib/supabase-exhibitions.ts` | Public read | `exhibitions-v2-schema.sql` | **VERIFIED APPLIED** (8 rows) |
| `favorites` | `lib/user-library.ts`, Taste Starter, visit saved-state | User-private (expected) | **Untracked** | Table **VERIFIED**. RLS **UNVERIFIED**. No `id` column |
| `collections` | `lib/user-library.ts`, account deletion | User-private (expected) | **Untracked** | Table **VERIFIED**. RLS **UNVERIFIED** |
| `collection_items` | `lib/user-library.ts`, account deletion | User-private via parent collection (expected) | Untracked + `20260918_collection_personal_artworks.sql` | Table **VERIFIED**. RLS **UNVERIFIED** |
| `personal_artworks` | `lib/personal-artworks.ts`, collections, reflections, visits, account deletion | User-private | `20260918` + `20260919` | **VERIFIED APPLIED** |
| `artwork_views` | `lib/artwork-views.server.ts` | User-private | `20260920_artwork_views.sql` | **VERIFIED APPLIED** |
| `artwork_reflections` | `lib/artwork-reflections.server.ts`, visits | User-private | `20260920_artwork_reflections.sql` | **VERIFIED APPLIED** |
| `exhibition_saves` | `lib/exhibition-saves.ts`, `exhibition-saves.server.ts`, alerts | User-private | `20260921_exhibition_saves.sql` | **VERIFIED APPLIED** |
| `exhibition_visits` | `lib/exhibition-visits.server.ts` | User-private | `20260921_exhibition_visits.sql` | **VERIFIED APPLIED** |
| `exhibition_visit_items` | `lib/exhibition-visits.server.ts` | User-private via visit | `20260921_exhibition_visits.sql` | **VERIFIED APPLIED** |
| `profiles` | `lib/taste-starter.server.ts`, account deletion | User-private (intended) | `20260921_profiles_taste_starter.sql` | Table exists; Taste columns **NOT APPLIED**. Anon can `SELECT id` |
| `auth.users` | Auth, account deletion (`auth.admin.deleteUser`) | Auth-private | Supabase Auth | Assumed present (login works). Not dumped |
| Storage `personal-artworks` | Scan upload, signed read, account deletion | Private user photos | `20260918_personal_artworks.sql` | Table/policies **VERIFIED**; bucket **UNVERIFIED** |
| Storage `artwork-images` | `lib/artwork-image.ts`, `next.config.ts`, mirror/thumb scripts | Public catalog images | `scripts/mirror-artwork-images.ts` (not a migration) | **UNVERIFIED** / anon Storage API returned `NoSuchBucket` |
| `notes` | `components/tutorial/fetch-data-steps.tsx` only (starter tutorial) | N/A | Not a product table | **Not present** (`PGRST205`). Unused |

Read/write behavior (NORMAL app):

| Resource | Read | Insert | Update | Delete |
|---|---|---|---|---|
| Catalog tables listed above | yes | no (app) | no (app) | no (app) |
| `favorites` | own | toggle / Taste Starter batch | no | toggle / account deletion |
| `collections` | own | create | name/description | delete collection / account deletion |
| `collection_items` | own collection | add catalog or personal | no | remove item / delete collection / account deletion |
| `personal_artworks` | own | scan save | no in current save path | storage cleanup on failed insert; cascade/account deletion |
| `artwork_views` | own | upsert view | upsert `viewed_at` | prune oldest beyond 20 |
| `artwork_reflections` | own | upsert | upsert | delete note |
| `exhibition_saves` | own | save | no | unsave |
| `exhibition_visits` | own | start visit | end visit (`ended_at`) | cascade only |
| `exhibition_visit_items` | own visit | add work | unused in practice | cascade |
| `profiles` | own (intended) | upsert status | upsert status | account deletion (admin). Tracked SQL grants no DELETE to `authenticated` |

# Storage audit

## `personal-artworks` (required for Scan save)

| | |
|---|---|
| Public/private | Private (`public = false` in migration) |
| Upload path | `{auth.uid()}/{uuid}.{jpg\|png\|webp\|gif}` from `lib/personal-artworks.ts` |
| Read path | `createSignedUrls` (1 hour) in personal-artworks, reflections, visits |
| Delete path | Failed insert rolls back the object; account deletion lists `{userId}/` and deletes row `image_path` values |
| Policies expected | `storage.objects` SELECT/INSERT/UPDATE/DELETE where `bucket_id = 'personal-artworks'` and `split_part(name, '/', 1) = auth.uid()::text` |
| MIME / size | jpeg/png/webp/gif, 8MB — matches `IDENTIFY_ALLOWED_MIME_TYPES` / `IDENTIFY_MAX_FILE_BYTES` |
| Features | Scan save, Library personal cards, personal reflections, visit personal items |
| Account deletion | **Yes.** `deletePersonalArtworkStorage` in `lib/account-deletion.server.ts` lists the user prefix and removes objects **before** `auth.admin.deleteUser`. Storage does not cascade. If the bucket is missing, deletion fails at stage `storage` |
| Live | Table exists and `anon` cannot SELECT. Bucket GET/list as anon returned `NoSuchBucket` (expected for private). **Confirm in Dashboard or SQL** |

## `artwork-images` (optional mirror / thumbs)

| | |
|---|---|
| Public/private | Public in `scripts/mirror-artwork-images.ts` |
| Paths | `met/...` originals; `artwork-thumbs/met/...` thumbs |
| App read | `lib/artwork-image.ts` recognizes `/storage/v1/object/public/artwork-images/` and render URLs; `next.config.ts` allows those host pathnames |
| App write/delete | None in the NORMAL app. Scripts only |
| Account deletion | Must **not** delete this bucket. Code comment states catalog images are never deleted |
| Live | Anon Storage API returned `NoSuchBucket`. Catalog still has 1,154 `image_url` values, so browse does not depend on this bucket unless URLs point here |

No other buckets are referenced by the NORMAL app.

# Auth cascade / account deletion audit

`lib/account-deletion.server.ts` order:

1. Verify session user id (client cannot pass a target id)
2. Admin client (service role, server-only)
3. Delete `personal-artworks` storage objects
4. Manual row deletes: `collection_items` → `collections` → `favorites` → `profiles` (`id` then fallback `user_id`)
5. `auth.admin.deleteUser(userId)`
6. Sign out (errors logged, not thrown)

Missing-table errors (`42P01`, `PGRST205`, `42703`) are ignored for those manual deletes.

## User-owned tables and tracked ON DELETE

| Table | User FK | Tracked ON DELETE | Deleted how |
|---|---|---|---|
| `personal_artworks` | `user_id` → `auth.users` | CASCADE | Cascade after auth delete (storage deleted first) |
| `artwork_views` | `user_id` → `auth.users` | CASCADE | **Cascade only** (not in manual list) |
| `artwork_reflections` | `user_id` → `auth.users` | CASCADE | **Cascade only** |
| `exhibition_saves` | `user_id` → `auth.users` | CASCADE | **Cascade only** |
| `exhibition_visits` | `user_id` → `auth.users` | CASCADE | **Cascade only** |
| `exhibition_visit_items` | via `visit_id` | CASCADE from visits | **Cascade only** |
| `collection_items.personal_artwork_id` | via personal artwork | CASCADE from personal_artworks | Manual delete of items first, then cascade would also cover leftovers |
| `profiles` | `id` → `auth.users` in tracked SQL | CASCADE | Manual delete + intended cascade |
| `favorites` | `user_id` (inferred) | **unknown** (untracked) | **Manual** |
| `collections` | `user_id` (inferred) | **unknown** (untracked) | **Manual** |
| `collection_items` | via `collection_id` | **unknown** for catalog rows | **Manual** before collections |

Live FK ON DELETE actions were **not** dumped (PostgREST cannot show `pg_constraint`). They are **UNVERIFIED** even where tables exist.

## Risks

- If live `artwork_views` / `artwork_reflections` / `exhibition_saves` / `exhibition_visits` were created **without** `ON DELETE CASCADE` (or with `RESTRICT`), `deleteUser` can fail at `auth-user` after storage and library rows are already gone.
- If those FKs are missing entirely, rows become **orphans**.
- `favorites` / `collections` cascade is intentionally not trusted; they are deleted first. If `collection_items` has `ON DELETE RESTRICT` to `collections`, the current order (items then collections) is correct.
- `profiles` has no `user_id` column live. The fallback `.eq("user_id")` is unused on this database. `.eq("id")` is the matching path.
- Tracked `profiles` SQL does not `GRANT DELETE` to `authenticated`. Account deletion uses the service role, so that is acceptable.
- Public catalog is never deleted. Correct.

# RLS audit

## Tracked private tables (SQL review)

All of the following enable RLS, revoke `public`/`anon`, grant only `authenticated`, and constrain `auth.uid()` to the owner (visit items via parent visit).

| Table | RLS on | SELECT own | INSERT own | UPDATE own | DELETE own | Anon revoked in SQL | Live anon SELECT |
|---|---|---|---|---|---|---|---|
| `personal_artworks` | yes | yes | yes | yes | yes | yes | `42501` — matches |
| `artwork_views` | yes | yes | yes | yes | yes | yes | `42501` — matches |
| `artwork_reflections` | yes | yes | yes | yes | yes | yes | `42501` — matches |
| `exhibition_saves` | yes | yes | yes | no (not needed) | yes | yes | `42501` — matches |
| `exhibition_visits` | yes | yes | yes | yes | yes | yes | `42501` — matches |
| `exhibition_visit_items` | yes | yes via visit | yes, active visit only | yes via visit | yes via visit | yes | `42501` — matches |
| `profiles` (intended) | yes | yes | yes | yes | no (admin/cascade) | yes | **Live anon SELECT on `id` is allowed** — migration not applied |

No **CRITICAL** live finding of cross-user access on the tracked private tables: `anon` is denied at GRANT level.

Policy *bodies* on the live database were not dumped. They are **UNVERIFIED** beyond GRANT behavior.

## Untracked private tables

`favorites`, `collections`, `collection_items`:

- No `CREATE POLICY` in the repo.
- Live anon `SELECT` returns 200 with 0 rows. That is consistent with empty tables **or** RLS hiding rows. It does **not** prove authenticated users cannot read each other.

**HIGH (verification required):** if RLS is disabled or policies are missing, any `authenticated` role with table grants could read/write another user’s library.

This is not labeled CRITICAL because it was not proven. It must still be checked before release.

## Public catalog

Tracked exhibition SQL: RLS on + `FOR SELECT TO anon, authenticated USING (true)`. No INSERT/UPDATE/DELETE policies in those files, so writes should fail if RLS is on.

`artworks` / `artwork_sources` RLS is untracked. Live anon read works (expected for a public catalog). Write grants were not probed (that would not be a schema read).

## Policy breadth

**MEDIUM:** live `profiles` allows `anon` `SELECT`. Table currently has no Taste columns and 0 visible rows, so no user taste data is exposed. Applying the migration revokes this.

**MEDIUM:** `exhibition_saves` has no UPDATE policy. Correct for toggle-by-delete.

**MEDIUM:** `exhibition_visit_items` UPDATE is allowed for owners though the app does not update items. Not a leak.

No recommendation to weaken RLS.

# Code / schema mismatches

## A. Code references absent from tracked schema

- `artworks`, `artwork_sources`, `favorites`, `collections`, `collection_items` have **no `CREATE TABLE` in the repo**. They exist live.
- `favorites.id` is **absent** live. Code never selects `id`; upsert/delete uses `user_id` + `artwork_id`. No functional mismatch.
- `profiles.taste_starter_status` is referenced by Taste Starter and **absent** live.
- Storage bucket `artwork-images` is referenced by image helpers/scripts; not defined in tracked SQL.

## B. Schema unused by NORMAL app

- `notes` (Supabase starter tutorial component only). Not live.
- `artwork_sources` is used, but **empty**. Docent “출처” extra rows will be missing; code returns `[]` on error/empty.
- `artist_major_works` has 1 row; exhibition scoring still works without a full set.

## C. Special handling for missing schema

| Location | Codes | Behavior |
|---|---|---|
| `lib/artwork-views.server.ts` | `42P01`, `PGRST205` | Record/list no-op → empty Home rail |
| `lib/exhibition-saves.ts` / `.server.ts` | `42P01`, `PGRST205` | List empty; write throws user-facing save error |
| `lib/exhibition-visits.server.ts` | `42P01`, `PGRST205` | History/detail fail soft; **start/end/add throw** |
| `lib/artwork-reflections.server.ts` + `app/reflections/actions.ts` | load catch-all | Get/list return null/[]; **upsert/delete still throw** |
| `lib/taste-starter.server.ts` | `42P01`, `PGRST205`, `PGRST204`, `42703` | Ignore profile table/column; use `user_metadata` |
| `lib/personal-artworks.ts` | `PGRST204`, `42703` | Fall back insert/select without `metadata_source` then without user meta |
| `lib/user-library.ts` | `PGRST204`, `42703` | Collection detail can omit `personal_artwork_id` |
| `lib/supabase-artworks.ts` | `PGRST204`, `42703`, `42P01`, `PGRST205` | Column candidate fallback; missing `artist_profiles` → empty |
| `lib/supabase-exhibitions.ts` | same | Exhibition column/relation fallbacks |
| `lib/account-deletion.server.ts` | `PGRST205`, `42P01`, `42703` | Skip missing relations |

## D. Soft-fail hiding a live gap

**Taste Starter is currently the live example.** The UI can complete/skip via auth metadata while `profiles` lacks the intended columns. That is why applying `20260921_profiles_taste_starter.sql` is still required.

The 2026-09-20 production digest (`감상을 불러오지 못했어요`) was the same class of bug for `artwork_reflections`. Load paths were later made fail-soft. The table is live now; upsert still errors loudly if anything is wrong.

# Recent feature check

## A. Recently viewed artworks

Requires `artwork_views` + public `artworks`. **Live table exists.** Soft-fail would hide a missing table; that is not the current live state.

## B. Artwork reflections

Requires `artwork_reflections` (+ `artworks` / `personal_artworks`). **Live table exists.** Personal image display also needs the private bucket.

## C. Saved exhibitions

Requires `exhibition_saves` + `exhibitions`. **Live table exists.**

## D. Exhibition Visit Mode

Requires `exhibition_visits` + `exhibition_visit_items` (+ catalog/personal/reflections/favorites). **Live tables exist.** Start/add throw if missing rather than fail soft.

## E. Taste Starter

Requires `favorites` (live) and **intended** `profiles.taste_starter_status` (**missing**). Metadata fallback is active. **Apply the profiles migration.**

## F. Account deletion

Requires service role, `personal-artworks` storage cleanup, manual library deletes, then auth delete with cascade. See cascade section. **Confirm bucket + live FK ON DELETE.**

## G. Exhibition alerts

**No new migration.** `lib/exhibition-alerts.ts` is pure derivation from saved IDs + `exhibitions.start_date` / `end_date`. Depends on `exhibition_saves` (live) only.

## H. Native sharing

**No new migration.** `lib/share.ts` / `lib/native-share.ts` share public `/artwork/[id]` and `/exhibitions/[id]` URLs. Uses existing public catalog rows. Personal artworks are not shared.

# Data enrichment SQL

Do **not** rerun these blindly. Schema is already in place for the columns they write.

| File | Purpose | Rerunnable? | Duplicate / overwrite risk | Live representation |
|---|---|---|---|---|
| `catalog-expansion-final-ko-01.sql` … `-08.sql` (and unsplit `catalog-expansion-final-ko.sql`) | Insert 537 localized artworks | `ON CONFLICT (external_source, external_id) DO UPDATE` | **Overwrites** matching identity rows | **LIKELY APPLIED**. Live catalog 1,194 vs expected 1,207. 13-row gap; do not re-paste unless reconciling that gap |
| `catalog-expansion-final.sql` | Untranslated backup of the same 537 | same conflict key | Would overwrite Korean fields with nulls/English | Backup only. **Do not apply** |
| `seed-artworks.sql` / `seed-aic-artworks.sql` / `seed-met-artworks.sql` | Early catalog seeds | `ON CONFLICT (external_source, external_id) DO UPDATE` | Overwrite identity rows | Superseded by later catalog. **Do not rerun** |
| `seed-korean-domestic-artworks.sql` / `seed-korean-priority-overseas.sql` | Korean/priority catalog inserts | conflict upserts | Overwrite | Likely already in the 1,194. **Do not rerun** |
| `enrich-artwork-metadata.sql` | Fill `title_ko` / `artist_ko` / `movement` by UUID | No `ON CONFLICT`; targeted `UPDATE` | Can overwrite those fields | Historical. **Do not rerun** |
| `korean-display-fields.sql` | Schema only | Idempotent `ADD COLUMN IF NOT EXISTS` | Low | **VERIFIED APPLIED** |
| `enrich-korean-translations.sql` | Copy already-Korean source text into `*_ko` | Updates only when `*_ko` is empty | Low overwrite | Partial live coverage exists (632 `short_description_ko`). **Do not rerun blindly** |
| `fill-korean-translations.sql` | Fill remaining `*_ko` by UUID | Only when empty | Low overwrite | Same |
| `repair-artist-nationality.sql` | Insert missing canonical profiles; fill NULL nationality | `ON CONFLICT (canonical_name)` with `COALESCE` | Low; does not clobber existing nationality | 23 profiles live. **Do not rerun unless auditing nationality again** |
| `seed-korean-exhibitions.sql` (v1) | 90 exhibitions | Upserts | Older catalog | Replaced by v2. **Do not apply** |
| `seed-korean-exhibitions-v2.sql` | Replace exhibition catalog | **`DELETE FROM` exhibitions, artists, tags, works, major works, and `artist_profiles`** | **Destroys all artist profiles** | Exhibition count 38 matches this file. **Never rerun** |
| `exhibition-posters-enrichment.sql` | 7 KOGL poster URLs | `UPDATE` only if `image_url` is null / reuse none | Low | **VERIFIED APPLIED** (exactly 7 exhibitions have `image_url`) |

# Manual Supabase verification

Live PostgREST already answered table existence, selected columns, and anon GRANT for the objects above. Run these in the SQL Editor for what REST cannot show: policies, FK ON DELETE, and storage buckets.

```sql
-- 1. Tables the NORMAL app expects
select n.nspname as schema, c.relname as table_name, c.relrowsecurity as rls
from pg_class c
join pg_namespace n on n.oid = c.relnamespace
where n.nspname = 'public'
  and c.relkind = 'r'
  and c.relname in (
    'artworks','artwork_sources','artist_profiles','artist_major_works',
    'exhibitions','exhibition_artists','exhibition_tags','exhibition_works',
    'favorites','collections','collection_items','personal_artworks',
    'artwork_views','artwork_reflections','exhibition_saves',
    'exhibition_visits','exhibition_visit_items','profiles'
  )
order by 2;
```

```sql
-- 2. Taste Starter columns (currently expected to be missing)
select column_name, data_type, is_nullable
from information_schema.columns
where table_schema = 'public'
  and table_name = 'profiles'
order by ordinal_position;
```

```sql
-- 3. User-owned FK ON DELETE
select
  conrelid::regclass as table_name,
  conname,
  pg_get_constraintdef(oid) as definition
from pg_constraint
where contype = 'f'
  and conrelid::regclass::text in (
    'personal_artworks','artwork_views','artwork_reflections',
    'exhibition_saves','exhibition_visits','exhibition_visit_items',
    'profiles','favorites','collections','collection_items'
  )
order by 1, 2;
```

```sql
-- 4. RLS policies on user tables (favorites/collections are the important unknown)
select schemaname, tablename, policyname, roles, cmd, qual, with_check
from pg_policies
where schemaname = 'public'
  and tablename in (
    'favorites','collections','collection_items','personal_artworks',
    'artwork_views','artwork_reflections','exhibition_saves',
    'exhibition_visits','exhibition_visit_items','profiles'
  )
order by tablename, policyname;
```

```sql
-- 5. Table grants (anon should not have user-private tables)
select table_name, grantee, privilege_type
from information_schema.role_table_grants
where table_schema = 'public'
  and table_name in (
    'favorites','collections','collection_items','personal_artworks',
    'artwork_views','artwork_reflections','exhibition_saves',
    'exhibition_visits','exhibition_visit_items','profiles','artworks'
  )
  and grantee in ('anon','authenticated','public')
order by table_name, grantee, privilege_type;
```

```sql
-- 6. Storage buckets
select id, name, public, file_size_limit, allowed_mime_types
from storage.buckets
where id in ('personal-artworks','artwork-images');
```

```sql
-- 7. Storage policies for personal photos
select policyname, cmd, roles, qual, with_check
from pg_policies
where schemaname = 'storage'
  and tablename = 'objects'
  and (
    qual ilike '%personal-artworks%'
    or with_check ilike '%personal-artworks%'
    or policyname ilike '%personal_artworks%'
  );
```

```sql
-- 8. Catalog size vs expected expansion (expected ~1207 if the 537-row batch fully applied)
select
  (select count(*) from public.artworks) as artworks,
  (select count(*) from public.artworks where image_url is not null) as artworks_with_image,
  (select count(*) from public.artworks where short_description_ko is not null) as artworks_with_ko_desc,
  (select count(*) from public.artwork_sources) as artwork_sources,
  (select count(*) from public.exhibitions) as exhibitions,
  (select count(*) from public.exhibitions where image_url is not null) as exhibitions_with_image;
```

After applying the profiles migration, rerun query 2. Expected columns: `id`, `taste_starter_status`, `taste_starter_updated_at`, `created_at`. Anon SELECT should then be revoked.

# Release decision

Database readiness is **not complete** until:

1. `20260921_profiles_taste_starter.sql` is applied and query 2 shows the Taste Starter columns.
2. SQL 6 confirms `personal-artworks` exists and is private.
3. SQL 4–5 show owner-only RLS on `favorites`, `collections`, and `collection_items` (and that `anon` cannot read them).
4. SQL 3 shows `ON DELETE CASCADE` from `auth.users` (or via visit parent) for every user-owned table that account deletion does not delete manually.

Do **not** apply exhibition seed v2, catalog expansion chunks, or translation SQL as part of this schema close-out.

Do **not** treat a green UI as evidence. Taste Starter already fails soft.

Once the four checks above pass, status can move from **READY AFTER MIGRATIONS** to **READY**.
