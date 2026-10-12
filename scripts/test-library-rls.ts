/**
 * Checks the proposed library RLS migration without connecting to Supabase.
 * Run: node --experimental-strip-types scripts/test-library-rls.ts
 *
 * The predicate model below is the behavior the SQL is required to implement.
 * It uses synthetic ids only.
 */
import { readFile } from "node:fs/promises";
import path from "node:path";

type Actor = "A" | "B" | null;

type Favorite = { userId: "A" | "B"; artworkId: string };
type Collection = { id: string; userId: "A" | "B" };
type Item = {
  id: string;
  collectionId: string;
  artworkId: string | null;
  personalArtworkId: string | null;
};
type Personal = { id: string; userId: "A" | "B" };

type World = {
  favorites: Favorite[];
  collections: Collection[];
  items: Item[];
  personals: Personal[];
};

type Result = { name: string; ok: boolean; detail?: string };

const results: Result[] = [];

function check(name: string, ok: boolean, detail?: string) {
  results.push({ name, ok, detail });
  console.log(`${ok ? "ok" : "FAIL"}  ${name}${detail ? ` — ${detail}` : ""}`);
}

function ownsCollection(world: World, actor: Actor, collectionId: string) {
  if (!actor) {
    return false;
  }
  return world.collections.some(
    (collection) => collection.id === collectionId && collection.userId === actor,
  );
}

function ownsPersonal(world: World, actor: Actor, personalId: string | null) {
  if (!personalId) {
    return true;
  }
  if (!actor) {
    return false;
  }
  return world.personals.some(
    (personal) => personal.id === personalId && personal.userId === actor,
  );
}

function visibleFavorites(world: World, actor: Actor) {
  if (!actor) {
    return [];
  }
  return world.favorites.filter((row) => row.userId === actor);
}

function visibleCollections(world: World, actor: Actor) {
  if (!actor) {
    return [];
  }
  return world.collections.filter((row) => row.userId === actor);
}

function visibleItems(world: World, actor: Actor) {
  return world.items.filter((row) => ownsCollection(world, actor, row.collectionId));
}

function canInsertFavorite(actor: Actor, rowUser: "A" | "B") {
  return actor !== null && actor === rowUser;
}

function canChangeFavorite(actor: Actor, row: Favorite) {
  return actor !== null && actor === row.userId;
}

function canInsertCollection(actor: Actor, rowUser: "A" | "B") {
  return actor !== null && actor === rowUser;
}

function canChangeCollection(actor: Actor, row: Collection) {
  return actor !== null && actor === row.userId;
}

function canInsertItem(world: World, actor: Actor, row: Omit<Item, "id">) {
  return ownsCollection(world, actor, row.collectionId) && ownsPersonal(world, actor, row.personalArtworkId);
}

function canChangeItem(world: World, actor: Actor, current: Item, next: Omit<Item, "id">) {
  return ownsCollection(world, actor, current.collectionId) && canInsertItem(world, actor, next);
}

const migrationPath = path.join(
  process.cwd(),
  "supabase",
  "migrations",
  "20261009_library_owner_rls.sql",
);

const sql = await readFile(migrationPath, "utf8");

const requiredSnippets = [
  "alter table public.favorites enable row level security",
  "alter table public.collections enable row level security",
  "alter table public.collection_items enable row level security",
  "revoke all on table public.favorites from public, anon",
  "revoke all on table public.collections from public, anon",
  "revoke all on table public.collection_items from public, anon",
  "grant select, insert, update, delete on table public.favorites to authenticated, service_role",
  "grant select, insert, update, delete on table public.collections to authenticated, service_role",
  "grant select, insert, update, delete on table public.collection_items to authenticated, service_role",
  "favorite_user_missing",
  "raise exception",
  "create policy favorites_select_own",
  "create policy favorites_insert_own",
  "create policy favorites_update_own",
  "create policy favorites_delete_own",
  "create policy collections_select_own",
  "create policy collections_insert_own",
  "create policy collections_update_own",
  "create policy collections_delete_own",
  "create policy collection_items_select_own",
  "create policy collection_items_insert_own",
  "create policy collection_items_update_own",
  "create policy collection_items_delete_own",
  "auth.uid() = user_id",
  "collections.user_id = auth.uid()",
  "personal_artworks.user_id = auth.uid()",
  "personal_artwork_id is null",
];

for (const snippet of requiredSnippets) {
  check(`migration contains ${snippet}`, sql.includes(snippet));
}

check(
  "migration does not delete library rows",
  !/\b(delete\s+from|truncate|drop\s+table)\b/i.test(sql),
);

check("migration is one transaction", sql.includes("begin;") && sql.includes("commit;"));

const world: World = {
  favorites: [
    { userId: "A", artworkId: "art-1" },
    { userId: "B", artworkId: "art-2" },
  ],
  collections: [
    { id: "col-a", userId: "A" },
    { id: "col-b", userId: "B" },
  ],
  items: [
    { id: "item-a", collectionId: "col-a", artworkId: "art-1", personalArtworkId: null },
    { id: "item-b", collectionId: "col-b", artworkId: "art-2", personalArtworkId: null },
  ],
  personals: [
    { id: "photo-a", userId: "A" },
    { id: "photo-b", userId: "B" },
  ],
};

check(
  "user A reads only their favorites",
  visibleFavorites(world, "A").every((row) => row.userId === "A") &&
    visibleFavorites(world, "A").length === 1,
);

check(
  "user A reads only their collections",
  visibleCollections(world, "A").map((row) => row.id).join() === "col-a",
);

check(
  "user A can create and delete their own favorite",
  canInsertFavorite("A", "A") && canChangeFavorite("A", world.favorites[0]),
);

check(
  "user A cannot read user B favorites or collections",
  !visibleFavorites(world, "A").some((row) => row.userId === "B") &&
    !visibleCollections(world, "A").some((row) => row.userId === "B"),
);

check(
  "user A cannot modify user B favorites or collections",
  !canChangeFavorite("A", world.favorites[1]) &&
    !canInsertFavorite("A", "B") &&
    !canChangeCollection("A", world.collections[1]) &&
    !canInsertCollection("A", "B"),
);

check(
  "anonymous access is denied",
  visibleFavorites(world, null).length === 0 &&
    visibleCollections(world, null).length === 0 &&
    visibleItems(world, null).length === 0 &&
    !canInsertFavorite(null, "A") &&
    !canInsertCollection(null, "A") &&
    !canInsertItem(world, null, {
      collectionId: "col-a",
      artworkId: "art-1",
      personalArtworkId: null,
    }),
);

check(
  "user A reads items only through their own collection",
  visibleItems(world, "A").map((row) => row.id).join() === "item-a",
);

check(
  "user A can add a catalog work to their own collection",
  canInsertItem(world, "A", {
    collectionId: "col-a",
    artworkId: "art-9",
    personalArtworkId: null,
  }),
);

check(
  "user A cannot add an item to user B's collection",
  !canInsertItem(world, "A", {
    collectionId: "col-b",
    artworkId: "art-9",
    personalArtworkId: null,
  }) &&
    !canChangeItem(
      world,
      "A",
      world.items[1],
      { collectionId: "col-b", artworkId: "art-2", personalArtworkId: null },
    ),
);

check(
  "user A cannot attach user B's personal artwork",
  !canInsertItem(world, "A", {
    collectionId: "col-a",
    artworkId: null,
    personalArtworkId: "photo-b",
  }),
);

check(
  "user A can attach their own personal artwork",
  canInsertItem(world, "A", {
    collectionId: "col-a",
    artworkId: null,
    personalArtworkId: "photo-a",
  }),
);

check(
  "user A cannot move their item into user B's collection",
  !canChangeItem(world, "A", world.items[0], {
    collectionId: "col-b",
    artworkId: "art-1",
    personalArtworkId: null,
  }),
);

const appOperations = [
  "from(\"favorites\")",
  "user_id: user.id",
  "from(\"collections\")",
  "from(\"collection_items\")",
  "collection_id: collectionId",
  "personal_artwork_id: personalArtworkId",
];
const library = await readFile(path.join(process.cwd(), "lib", "user-library.ts"), "utf8");
for (const snippet of appOperations) {
  check(`app still uses ${snippet}`, library.includes(snippet));
}

check(
  "account deletion keeps filtering by the session user before service-role writes",
  (await readFile(path.join(process.cwd(), "lib", "account-deletion.server.ts"), "utf8")).includes(
    '.eq("user_id", userId)',
  ),
);

const failed = results.filter((result) => !result.ok);
console.log("");
console.log(`${results.length - failed.length}/${results.length} passed`);
if (failed.length > 0) {
  process.exitCode = 1;
}
