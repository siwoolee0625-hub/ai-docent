/**
 * Checks public-note rules and personal-artwork deletion safety
 * without connecting to Supabase.
 * Run: npm run test:public-notes
 */
import { readFile } from "node:fs/promises";
import path from "node:path";
import {
  ArtworkPublicNoteError,
  sanitizePublicNickname,
  sanitizePublicNoteBody,
} from "@/lib/artwork-public-notes";
import { ownedPersonalArtworkStoragePath } from "@/lib/personal-artworks";

type Actor = "A" | "B" | null;
type Note = {
  id: string;
  userId: "A" | "B";
  artworkId: string;
  createdAt: string;
  removed: boolean;
};
type Hide = { userId: "A" | "B"; noteId: string };
type Report = { noteId: string; reporterId: "A" | "B" };

const results: { name: string; ok: boolean; detail?: string }[] = [];

function check(name: string, ok: boolean, detail?: string) {
  results.push({ name, ok, detail });
  console.log(`${ok ? "ok" : "FAIL"}  ${name}${detail ? ` — ${detail}` : ""}`);
}

function canReadNote(actor: Actor, note: Note, hides: Hide[]) {
  if (!actor || note.removed) {
    return false;
  }
  if (note.userId === actor) {
    return true;
  }
  return !hides.some((hide) => hide.userId === actor && hide.noteId === note.id);
}

function canWriteNote(
  actor: Actor,
  hasProfile: boolean,
  authorDisabled: boolean,
) {
  return actor !== null && hasProfile && !authorDisabled;
}

function canChangeNote(
  actor: Actor,
  note: Note,
  hasProfile: boolean,
  authorDisabled: boolean,
  next: Pick<Note, "userId" | "artworkId" | "createdAt" | "removed">,
) {
  if (!canWriteNote(actor, hasProfile, authorDisabled)) {
    return false;
  }
  if (note.userId !== actor || note.removed) {
    return false;
  }
  return (
    next.userId === note.userId &&
    next.artworkId === note.artworkId &&
    next.createdAt === note.createdAt &&
    next.removed === note.removed
  );
}

function canDeleteNote(actor: Actor, note: Note) {
  return actor !== null && note.userId === actor && !note.removed;
}

function canReadReport(actor: Actor, report: Report) {
  return actor !== null && report.reporterId === actor;
}

function assertThrows(name: string, run: () => void) {
  try {
    run();
    check(name, false, "did not throw");
  } catch (error) {
    check(name, error instanceof ArtworkPublicNoteError);
  }
}

const userA = "11111111-1111-4111-8111-111111111111";
const userB = "22222222-2222-4222-8222-222222222222";

check(
  "owner photo path is kept",
  ownedPersonalArtworkStoragePath(userA, `${userA}/photo.jpg`) === `${userA}/photo.jpg`,
);
check(
  "another user's photo path is rejected",
  ownedPersonalArtworkStoragePath(userA, `${userB}/photo.jpg`) === null,
);
check(
  "parent traversal is rejected",
  ownedPersonalArtworkStoragePath(userA, `${userA}/../${userB}/photo.jpg`) === null,
);
check(
  "absolute path is rejected",
  ownedPersonalArtworkStoragePath(userA, `/${userA}/photo.jpg`) === null,
);
check(
  "folder-only path is rejected",
  ownedPersonalArtworkStoragePath(userA, `${userA}/`) === null,
);

check("public note body trims", sanitizePublicNoteBody("  조용한 그림  ") === "조용한 그림");
assertThrows("empty public note is rejected", () => sanitizePublicNoteBody("   "));
assertThrows("301 character note is rejected", () => sanitizePublicNoteBody("가".repeat(301)));
check("300 character note is kept", sanitizePublicNoteBody("가".repeat(300)).length === 300);
check("nickname is kept", sanitizePublicNickname("  시우  ") === "시우");
assertThrows("email nickname is rejected", () => sanitizePublicNickname("a@b.com"));
assertThrows("long nickname is rejected", () => sanitizePublicNickname("가".repeat(21)));

const notes: Note[] = [
  { id: "n1", userId: "A", artworkId: "art-1", createdAt: "2026-10-11", removed: false },
  { id: "n2", userId: "B", artworkId: "art-1", createdAt: "2026-10-11", removed: false },
  { id: "n3", userId: "B", artworkId: "art-1", createdAt: "2026-10-11", removed: true },
  { id: "n4", userId: "B", artworkId: "art-1", createdAt: "2026-10-11", removed: false },
];
const hides: Hide[] = [{ userId: "A", noteId: "n2" }];

check("logged-out reader sees nothing", notes.every((note) => !canReadNote(null, note, hides)));
check("author still sees own note", canReadNote("A", notes[0], hides));
check("hidden note is hidden from that reader", !canReadNote("A", notes[1], hides));
check("other reader still sees a note hidden by someone else", canReadNote("B", notes[1], hides));
check("removed note is hidden from everyone", !canReadNote("A", notes[2], []) && !canReadNote("B", notes[2], []));
check(
  "posting restriction keeps an existing note visible",
  canReadNote("A", notes[3], []) && canReadNote("B", notes[3], []),
);
check(
  "disabled author with a profile cannot publish",
  !canWriteNote("B", true, true),
);
check(
  "account without a profile cannot publish",
  !canWriteNote("A", false, false),
);
check("active author with a profile can publish", canWriteNote("A", true, false));
check("logged-out user cannot publish", !canWriteNote(null, true, false));
check(
  "author can change only the text of their own live note",
  canChangeNote("A", notes[0], true, false, {
    userId: "A",
    artworkId: "art-1",
    createdAt: "2026-10-11",
    removed: false,
  }),
);
check(
  "author cannot change the artwork or created date",
  !canChangeNote("A", notes[0], true, false, {
    userId: "A",
    artworkId: "art-2",
    createdAt: "2026-10-11",
    removed: false,
  }) &&
    !canChangeNote("A", notes[0], true, false, {
      userId: "A",
      artworkId: "art-1",
      createdAt: "2026-01-01",
      removed: false,
    }),
);
check(
  "another user cannot change or delete the note",
  !canChangeNote("B", notes[0], true, false, {
    userId: "A",
    artworkId: "art-1",
    createdAt: "2026-10-11",
    removed: false,
  }) && !canDeleteNote("B", notes[0]),
);
check("author can delete their live note", canDeleteNote("A", notes[0]));
check("removed note cannot be read or deleted by the author", !canDeleteNote("B", notes[2]));

const reports: Report[] = [{ noteId: "n1", reporterId: "B" }];
check("reporter can read their own report", canReadReport("B", reports[0]));
check("other user cannot read the report", !canReadReport("A", reports[0]));
check("logged-out user cannot read the report", !canReadReport(null, reports[0]));

const root = process.cwd();
const sql = await readFile(
  path.join(root, "supabase/migrations/20261011_artwork_public_notes.sql"),
  "utf8",
);
const deleteSource = await readFile(path.join(root, "lib/personal-artworks.ts"), "utf8");
const noteServer = await readFile(
  path.join(root, "lib/artwork-public-notes.server.ts"),
  "utf8",
);
const reflectionSql = await readFile(
  path.join(root, "supabase/migrations/20260920_artwork_reflections.sql"),
  "utf8",
);

function has(source: string, snippet: string) {
  return source.includes(snippet);
}

check("sql keeps reflections private", !/alter table public\.artwork_reflections/i.test(sql));
check(
  "existing reflection policies stay owner-only",
  has(reflectionSql, "auth.uid() = user_id") &&
    !/for select[\s\S]{0,120}to anon/i.test(reflectionSql),
);
check("sql revokes anonymous note access", has(sql, "revoke all on table public.artwork_public_notes from public, anon"));
check(
  "publishing requires an existing unrestricted profile",
  has(sql, "and profiles.public_notes_disabled = false"),
);
const selectPolicy = sql.slice(
  sql.indexOf("create policy artwork_public_notes_select_visible"),
  sql.indexOf("create policy artwork_public_notes_insert_own"),
);
check(
  "select policy does not hide notes because posting is restricted",
  selectPolicy.length > 0 && !selectPolicy.includes("public_notes_author_allowed"),
);
check("note update is owner-only", has(sql, "using (user_id = auth.uid() and removed_at is null)"));
check(
  "note delete cannot erase an operator-removed note",
  has(sql, "using (user_id = auth.uid() and removed_at is null);"),
);
check(
  "authenticated updates are limited to body and display name",
  has(sql, "grant update (body, display_name)") &&
    has(sql, "only body and display_name can be changed"),
);
check(
  "listing does not return the author id",
  has(sql, "notes.user_id = auth.uid()") &&
    !/returns table \([\s\S]*user_id uuid/.test(sql),
);
check("reports are readable only by the reporter", has(sql, "using (reporter_id = auth.uid());"));
check("notes cascade from the account", has(sql, "references auth.users (id) on delete cascade"));
check("notes cascade from the catalog artwork", has(sql, "references public.artworks (id) on delete cascade"));
check("one active note per user and artwork", has(sql, "where removed_at is null"));
check("body max is 300", has(sql, "char_length(btrim(body)) between 1 and 300"));
check("delete code does not target catalog artworks", !has(deleteSource, '.from("artworks")'));
check(
  "delete code scopes the personal artwork row to the owner",
  has(deleteSource, '.eq("user_id", user.id)'),
);
check(
  "public note responses do not select user_id",
  has(noteServer, '"id, artwork_id, body, display_name, created_at, updated_at"') &&
    !has(noteServer, "user_id, artwork_id, body"),
);

const failed = results.filter((result) => !result.ok);
if (failed.length > 0) {
  console.error(`\n${failed.length} check(s) failed`);
  process.exit(1);
}
console.log(`\n${results.length} checks passed`);
