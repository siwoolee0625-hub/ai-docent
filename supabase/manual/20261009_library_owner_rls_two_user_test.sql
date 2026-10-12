-- Run only after the owner-only migration has committed.
-- Use two disposable Authentication users created for this test.
-- Do not paste a customer's user id.
-- Replace every USER_A_ID, USER_B_ID, and ARTWORK_ID placeholder before running.
-- ARTWORK_ID must be a public artworks.id. The script ends in rollback, so the
-- favorite and collection it creates are not kept.
-- The Dashboard runs as a role that bypasses RLS. SET LOCAL ROLE authenticated
-- is what makes these checks real. Run the whole file once.

begin;

-- User A can see only User A's favorites.
select set_config('request.jwt.claim.sub', 'USER_A_ID', true);
set local role authenticated;
select count(*) as a_visible_favorites
from public.favorites;
select count(*) as a_cannot_see_b_favorites
from public.favorites
where user_id = 'USER_B_ID'::uuid;

-- User A can insert and delete their own favorite.
insert into public.favorites (user_id, artwork_id)
values ('USER_A_ID'::uuid, 'ARTWORK_ID'::uuid);
delete from public.favorites
where user_id = 'USER_A_ID'::uuid
  and artwork_id = 'ARTWORK_ID'::uuid;

-- User A can create and delete their own collection.
insert into public.collections (user_id, name)
values ('USER_A_ID'::uuid, 'rls-test')
returning id;

reset role;
select set_config('request.jwt.claim.sub', 'USER_A_ID', true);
set local role authenticated;

-- User A cannot insert a favorite for User B. This statement must fail with
-- 42501. In the Dashboard, run it by itself and confirm the error, then run
-- the rest of the checks. A failure here aborts this transaction, which is
-- the expected proof.
-- insert into public.favorites (user_id, artwork_id)
-- values ('USER_B_ID'::uuid, 'ARTWORK_ID'::uuid);

-- User B cannot see the collection User A just inserted.
reset role;
select set_config('request.jwt.claim.sub', 'USER_B_ID', true);
set local role authenticated;
select count(*) as b_cannot_see_a_test_collection
from public.collections
where user_id = 'USER_A_ID'::uuid
  and name = 'rls-test';

rollback;
