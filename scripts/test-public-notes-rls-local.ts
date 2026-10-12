/**
 * Applies the public-notes migration to an embedded Postgres and checks RLS.
 * Does not connect to the hosted Supabase project.
 *
 * Run:
 * npm exec --yes --package @electric-sql/pglite -- node --experimental-strip-types scripts/test-public-notes-rls-local.ts
 */
import { readFile } from "node:fs/promises";
import path from "node:path";
import { PGlite } from "@electric-sql/pglite";

const userA = "11111111-1111-4111-8111-111111111111";
const userB = "22222222-2222-4222-8222-222222222222";
const artworkA = "33333333-3333-4333-8333-333333333333";
const artworkB = "44444444-4444-4444-8444-444444444444";

const results: { name: string; ok: boolean; detail?: string }[] = [];

function check(name: string, ok: boolean, detail?: string) {
  results.push({ name, ok, detail });
  console.log(`${ok ? "ok" : "FAIL"}  ${name}${detail ? ` — ${detail}` : ""}`);
}

const db = new PGlite();

await db.exec(`
  create role anon;
  create role authenticated;
  create role service_role;
  grant authenticated to postgres;
  grant service_role to postgres;
  create schema auth;
  create table auth.users (id uuid primary key);
  create function auth.uid()
  returns uuid
  language sql
  stable
  as $$
    select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid;
  $$;
  grant usage on schema public to authenticated;
  create table public.artworks (id uuid primary key);
  create table public.profiles (
    id uuid primary key references auth.users (id) on delete cascade,
    taste_starter_status text,
    created_at timestamptz not null default now()
  );
  alter table public.profiles enable row level security;
  grant select, insert, update on table public.profiles to authenticated;
  create policy profiles_select_own on public.profiles
    for select to authenticated using (auth.uid() = id);
  create policy profiles_insert_own on public.profiles
    for insert to authenticated with check (auth.uid() = id);
  create policy profiles_update_own on public.profiles
    for update to authenticated using (auth.uid() = id) with check (auth.uid() = id);
  create table public.artwork_reflections (
    id uuid primary key,
    user_id uuid not null,
    reflection_text text not null
  );
  alter table public.artwork_reflections enable row level security;
  create policy artwork_reflections_select_own on public.artwork_reflections
    for select to authenticated using (auth.uid() = user_id);
  grant select on table public.artwork_reflections to authenticated;
  insert into auth.users (id) values ('${userA}'), ('${userB}');
  insert into public.artworks (id) values ('${artworkA}'), ('${artworkB}');
  insert into public.artwork_reflections (id, user_id, reflection_text)
    values ('55555555-5555-4555-8555-555555555555', '${userA}', 'private note');
`);

const migration = await readFile(
  path.join(process.cwd(), "supabase/migrations/20261011_artwork_public_notes.sql"),
  "utf8",
);
try {
  await db.exec(migration);
} catch (error) {
  const message = error instanceof Error ? error.message : String(error);
  console.error(message.split("\n").slice(0, 8).join("\n"));
  process.exit(1);
}

async function asUser<T>(userId: string, run: () => Promise<T>): Promise<T> {
  await db.exec(
    `select set_config('request.jwt.claim.sub', '${userId}', false); set role authenticated;`,
  );
  try {
    return await run();
  } finally {
    await db.exec("reset role");
  }
}

async function fails(name: string, run: () => Promise<unknown>) {
  try {
    await run();
    check(name, false, "statement succeeded");
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    check(name, true, message.split("\n")[0]);
  }
}

await fails("profile-less account cannot publish", () =>
  asUser(userA, () =>
    db.exec(`
      insert into public.artwork_public_notes (user_id, artwork_id, body, display_name)
      values ('${userA}', '${artworkA}', '첫 감상', '시우');
    `),
  ),
);

await asUser(userA, () =>
  db.exec(`
    insert into public.profiles (id, nickname) values ('${userA}', '시우');
  `),
);
await asUser(userA, () =>
  db.exec(`
    insert into public.artwork_public_notes (user_id, artwork_id, body, display_name)
    values ('${userA}', '${artworkA}', '첫 감상', '시우');
  `),
);

const inserted = await asUser(userA, () =>
  db.query<{ id: string; body: string }>(
    `select id::text, body from public.artwork_public_notes`,
  ),
);
const noteId = inserted.rows[0]?.id ?? "";
check("author can read their own note", inserted.rows.length === 1 && inserted.rows[0]?.body === "첫 감상", noteId);

await fails("author cannot read user_id", () =>
  asUser(userA, () => db.query(`select user_id from public.artwork_public_notes`)),
);

await db.exec(`
  update public.profiles set public_notes_disabled = true where id = '${userA}';
`);

const stillVisible = await asUser(userB, () =>
  db.query<{ body: string }>(
    `select body from public.artwork_public_notes where artwork_id = '${artworkA}'`,
  ),
);
check(
  "posting restriction keeps the existing note visible to others",
  stillVisible.rows.length === 1 && stillVisible.rows[0]?.body === "첫 감상",
);

await fails("restricted account cannot publish another note", () =>
  asUser(userA, () =>
    db.exec(`
      insert into public.artwork_public_notes (user_id, artwork_id, body, display_name)
      values ('${userA}', '${artworkB}', '또 다른 감상', '시우');
    `),
  ),
);

await fails("restricted account cannot edit the existing note", () =>
  asUser(userA, () =>
    db.exec(`
      update public.artwork_public_notes set body = '바꾼 감상' where id = '${noteId}';
    `),
  ),
);

await db.exec(`
  update public.profiles set public_notes_disabled = false where id = '${userA}';
`);

await fails("author cannot change the artwork id", () =>
  asUser(userA, () =>
    db.exec(`
      update public.artwork_public_notes
      set artwork_id = '${artworkB}'
      where id = '${noteId}';
    `),
  ),
);

await fails("author cannot change created_at", () =>
  asUser(userA, () =>
    db.exec(`
      update public.artwork_public_notes
      set created_at = now() - interval '10 days'
      where id = '${noteId}';
    `),
  ),
);

await fails("author cannot set removed_at", () =>
  asUser(userA, () =>
    db.exec(`
      update public.artwork_public_notes
      set removed_at = now()
      where id = '${noteId}';
    `),
  ),
);

const beforeUpdate = await db.query<{ updated_at: string }>(
  `select updated_at::text from public.artwork_public_notes where id = '${noteId}'`,
);
await new Promise((resolve) => setTimeout(resolve, 20));
await asUser(userA, () =>
  db.exec(`
    update public.artwork_public_notes set body = '고친 감상' where id = '${noteId}';
  `),
);
const afterUpdate = await db.query<{ body: string; updated_at: string; artwork_id: string }>(
  `select body, updated_at::text, artwork_id::text from public.artwork_public_notes where id = '${noteId}'`,
);
check("author can change the body", afterUpdate.rows[0]?.body === "고친 감상");
check(
  "updated_at changes in the database",
  Boolean(afterUpdate.rows[0]?.updated_at) &&
    afterUpdate.rows[0]?.updated_at !== beforeUpdate.rows[0]?.updated_at,
);
check("artwork id stays the same", afterUpdate.rows[0]?.artwork_id === artworkA);

const otherUpdate = await asUser(userB, () =>
  db.query(
    `update public.artwork_public_notes set body = '남의 글' where id = '${noteId}' returning id`,
  ),
);
check("another user cannot modify the note", otherUpdate.rows.length === 0);
const unchanged = await db.query<{ body: string }>(
  `select body from public.artwork_public_notes where id = '${noteId}'`,
);
check("the note text is unchanged after the other user's update", unchanged.rows[0]?.body === "고친 감상");

const otherDelete = await asUser(userB, () =>
  db.query(
    `delete from public.artwork_public_notes where id = '${noteId}' returning id`,
  ),
);
check("another user cannot delete the note", otherDelete.rows.length === 0);

await fails("account owner cannot delete their profile", () =>
  asUser(userA, () => db.exec(`delete from public.profiles where id = '${userA}'`)),
);
await db.exec(
  `update public.profiles set public_notes_disabled = true where id = '${userA}'`,
);
await fails("account owner cannot clear a posting restriction", () =>
  asUser(
    userA,
    () =>
      db.exec(
        `update public.profiles set public_notes_disabled = false where id = '${userA}'`,
      ),
  ),
);
await db.exec(
  `update public.profiles set public_notes_disabled = false where id = '${userA}'`,
);

const listed = await asUser(userB, () =>
  db.query<{ mine: boolean; body: string }>(
    `select mine, body from public.list_artwork_public_notes('${artworkA}')`,
  ),
);
check(
  "list hides the author id and marks another person's note",
  listed.rows.length === 1 && listed.rows[0]?.mine === false && listed.rows[0]?.body === "고친 감상",
);
const listResultType = await db.query<{ result: string }>(
  `select pg_get_function_result(p.oid) as result
   from pg_proc p
   join pg_namespace n on n.oid = p.pronamespace
   where n.nspname = 'public' and p.proname = 'list_artwork_public_notes'`,
);
check(
  "list result has no user_id column",
  !/user_id/i.test(listResultType.rows[0]?.result ?? "user_id"),
  listResultType.rows[0]?.result,
);

await db.exec(`
  update public.artwork_public_notes set removed_at = now() where id = '${noteId}';
`);
const afterRemoval = await asUser(userB, () =>
  db.query(`select id from public.artwork_public_notes where id = '${noteId}'`),
);
const authorAfterRemoval = await asUser(userA, () =>
  db.query(`select id from public.artwork_public_notes where id = '${noteId}'`),
);
check(
  "an operator-removed note is hidden from everyone",
  afterRemoval.rows.length === 0 && authorAfterRemoval.rows.length === 0,
);

const privateReflection = await asUser(userB, () =>
  db.query(`select reflection_text from public.artwork_reflections`),
);
check("another user cannot read private reflections", privateReflection.rows.length === 0);

const reflectionPolicies = await db.query<{ policyname: string }>(
  `select policyname from pg_policies where tablename = 'artwork_reflections'`,
);
check(
  "private reflection policy remains owner-only",
  reflectionPolicies.rows.length === 1 &&
    reflectionPolicies.rows[0]?.policyname === "artwork_reflections_select_own",
);

const idTypes = await db.query<{ table_name: string; data_type: string }>(
  `select table_name, data_type
   from information_schema.columns
   where table_schema = 'public'
     and column_name = 'id'
     and table_name in ('artworks', 'profiles', 'artwork_public_notes')
   order by table_name`,
);
check(
  "artwork, profile, and note ids are uuid",
  idTypes.rows.length === 3 && idTypes.rows.every((row) => row.data_type === "uuid"),
  idTypes.rows.map((row) => `${row.table_name}:${row.data_type}`).join(", "),
);

await db.exec(`delete from auth.users where id = '${userA}'`);
const cascaded = await db.query(
  `select id from public.artwork_public_notes where user_id = '${userA}'`,
);
const cascadedProfile = await db.query(
  `select id from public.profiles where id = '${userA}'`,
);
check(
  "deleting the account cascades the profile and public notes",
  cascaded.rows.length === 0 && cascadedProfile.rows.length === 0,
);

await db.close();

const failed = results.filter((result) => !result.ok);
if (failed.length > 0) {
  console.error(`\n${failed.length} check(s) failed`);
  process.exit(1);
}
console.log(`\n${results.length} checks passed`);
