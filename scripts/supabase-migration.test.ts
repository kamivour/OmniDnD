import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { PGlite } from '@electric-sql/pglite';
import { afterAll, beforeAll, expect, it } from 'vitest';
import seed from '../data/characters/the-fool.json';
import { ExportFileSchema, type Journal } from '../src/engine/schema';

const folder = join(import.meta.dirname, '..', 'supabase', 'migrations');
const migration = readFileSync(join(folder, '20261117110000_join_requests.sql'), 'utf8');
const partyStory = readFileSync(join(folder, '20261227120000_party_story.sql'), 'utf8');
const db = new PGlite();
const owner = '00000000-0000-4000-8000-000000000001';
const player = '00000000-0000-4000-8000-000000000002';
const declined = '00000000-0000-4000-8000-000000000003';

beforeAll(async () => {
  // Only Supabase's auth context is stubbed. PostgreSQL compiles every real migration,
  // and the authenticated role exercises the actual functions, grants and RLS policies.
  await db.exec(`
    create role anon;
    create role authenticated;
    create schema auth;
    create table auth.users (id uuid primary key, raw_user_meta_data jsonb);
    create function auth.uid() returns uuid language sql stable as $$
      select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid
    $$;
    grant usage on schema auth to authenticated;
  `);
  for (const file of readdirSync(folder)
    .filter((f) => f.endsWith('.sql'))
    .sort())
    await db.exec(readFileSync(join(folder, file), 'utf8'));
  await db.query('insert into auth.users(id) values ($1), ($2), ($3)', [owner, player, declined]);
}, 30_000);

afterAll(async () => {
  await db.close();
});

async function asUser(id: string) {
  await db.exec('set role authenticated');
  await db.query("select set_config('request.jwt.claim.sub', $1, false)", [id]);
}

it('applies the join-request migration twice without changing existing data', async () => {
  await db.query('insert into public.profiles(user_id, display_name) values ($1, $2)', [
    owner,
    'Preserved name',
  ]);
  await db.exec(migration);
  // Running the older file again brings back its journal trigger, so the newer one follows it.
  await db.exec(partyStory);
  expect(
    (await db.query("select to_regclass('public.campaign_join_requests') as name")).rows,
  ).toEqual([{ name: 'campaign_join_requests' }]);
  expect((await db.query('select display_name from public.profiles')).rows).toEqual([
    { display_name: 'Preserved name' },
  ]);
});

it('approves and declines idempotently while enforcing membership and owner-only writes', async () => {
  await asUser(owner);
  await db.query("select public.share_campaign('table', 'dm', 1, now(), $1::jsonb)", [
    JSON.stringify({ name: 'Table' }),
  ]);
  await db.query(
    `insert into public.party_entities(campaign_id, entity_id, changed_at, schema_version, payload)
    values ('table', 'hero', now(), 1, $1::jsonb)`,
    [
      JSON.stringify({
        build: { journal: { notes: 'Private notes' } },
        live: { hp: 10 },
        events: [{ inversePatches: [{ value: 'Old private notes' }] }],
      }),
    ],
  );

  await asUser(player);
  await db.query("select public.request_campaign_join('table', 'existing', 'My bard')");
  expect((await db.query('select * from public.party_entities')).rows).toEqual([]);
  await expect(
    db.query("select public.resolve_campaign_join('table', $1, true)", [player]),
  ).rejects.toThrow('Only the owner or DM');

  await asUser(declined);
  await db.query("select public.request_campaign_join('table', '', 'No character selected')");
  expect((await db.query('select user_id from public.campaign_join_requests')).rows).toEqual([
    { user_id: declined },
  ]);

  await asUser(owner);
  await db.query("select public.resolve_campaign_join('table', $1, true)", [player]);
  await db.query("select public.resolve_campaign_join('table', $1, true)", [player]);
  await expect(
    db.query("select public.resolve_campaign_join('table', $1, false)", [player]),
  ).rejects.toThrow('already been reviewed');
  await db.query("select public.resolve_campaign_join('table', $1, false)", [declined]);
  await db.query("select public.resolve_campaign_join('table', $1, false)", [declined]);

  await asUser(player);
  expect((await db.query('select payload from public.party_entities')).rows).toEqual([
    { payload: { build: { journal: {} }, live: { hp: 10 }, events: [] } },
  ]);
  expect(
    (
      await db.query(
        'update public.party_entities set deleted = true, payload = null returning entity_id',
      )
    ).rows,
  ).toEqual([]);
  await expect(
    db.query("update public.campaign_join_requests set status = 'approved'"),
  ).rejects.toThrow('permission denied');
  await asUser(declined);
  expect((await db.query('select * from public.party_entities')).rows).toEqual([]);
});

it('shares the story and Wishlist with the party and keeps the rest of the journal private', async () => {
  const shared: Journal = {
    backstory: 'Left the circus',
    personality: 'Loud',
    ideals: 'Freedom',
    bonds: 'The troupe',
    flaws: 'Greedy',
    relationships: 'A lost sister',
    appearance: { eyes: 'Green' },
    wishlist: [{ id: 'w1', text: 'A cloak of elvenkind', tag: 'item' }],
  };
  // Older clients can still send the whole journal.
  const journal: Journal = { ...shared, notes: 'Private notes', quests: [], npcs: [], plans: [] };
  await asUser(owner);
  await db.query("select public.share_campaign('story', 'dm', 1, now(), $1::jsonb)", [
    JSON.stringify({ name: 'Story' }),
  ]);
  const { rows } = await db.query<{ payload: unknown }>(
    `insert into public.party_entities(campaign_id, entity_id, changed_at, schema_version, payload)
    values ('story', 'hero', now(), 1, $1::jsonb) returning payload`,
    [JSON.stringify({ build: { journal }, live: {}, events: [{ id: 'old' }] })],
  );
  expect(rows).toEqual([{ payload: { build: { journal: shared }, live: {}, events: [] } }]);
});

it('joins with a seat, locks a taken DM seat and lets the DM step down', async () => {
  const third = '00000000-0000-4000-8000-000000000004';
  await db.exec('reset role');
  await db.query('insert into auth.users(id) values ($1)', [third]);
  await db.query('insert into public.profiles(user_id, display_name) values ($1, $2)', [
    player,
    'Ana',
  ]);
  await asUser(owner);
  await db.query("select public.share_campaign('seat', 'player', 1, now(), $1::jsonb)", [
    JSON.stringify({ name: 'Seat' }),
  ]);
  const code = (await db.query<{ code: string }>("select public.create_invite('seat') as code"))
    .rows[0]!.code;
  const dms = async () =>
    (
      await db.query<{ user_id: string }>(
        "select user_id from public.campaign_members where campaign_id = 'seat' and role = 'dm'",
      )
    ).rows.map((row) => row.user_id);

  await asUser(player);
  await db.query('select public.join_campaign($1, $2)', [code, 'dm']);
  expect(await dms()).toEqual([player]);

  await asUser(third);
  const preview = await db.query<{ p: { has_dm: boolean; dm_name: string } }>(
    'select public.preview_invite($1) as p',
    [code],
  );
  expect(preview.rows[0]!.p).toMatchObject({ has_dm: true, dm_name: 'Ana' });
  await expect(db.query('select public.join_campaign($1, $2)', [code, 'dm'])).rejects.toThrow(
    'taken by Ana',
  );
  const inside = await db.query(
    "select 1 from public.campaign_members where campaign_id = 'seat' and user_id = $1",
    [third],
  );
  expect(inside.rows).toEqual([]);
  await db.query('select public.join_campaign($1, $2)', [code, 'player']);
  await expect(db.query("select public.claim_dm('seat')")).rejects.toThrow('taken by Ana');

  await asUser(player);
  await db.query("select public.release_dm('seat')");
  expect(await dms()).toEqual([]);
  await asUser(third);
  await db.query("select public.claim_dm('seat')");
  expect(await dms()).toEqual([third]);

  // Hand-over still works from the new DM.
  await db.query("select public.set_dm('seat', $1)", [player]);
  expect(await dms()).toEqual([player]);
  await expect(db.query("select public.claim_dm('other')")).rejects.toThrow('Join this campaign');
});

it('reserves unique display names at signup and checks them before sign-in', async () => {
  const [first, second] = [
    '00000000-0000-4000-8000-000000000005',
    '00000000-0000-4000-8000-000000000006',
  ];
  await db.exec('reset role');
  await db.query('insert into auth.users(id, raw_user_meta_data) values ($1, $2)', [
    first,
    JSON.stringify({ display_name: '  Rook  ' }),
  ]);
  expect(
    (await db.query('select display_name from public.profiles where user_id = $1', [first])).rows,
  ).toEqual([{ display_name: 'Rook' }]);
  // A taken name cancels the whole signup.
  await expect(
    db.query('insert into auth.users(id, raw_user_meta_data) values ($1, $2)', [
      second,
      JSON.stringify({ display_name: 'ROOK' }),
    ]),
  ).rejects.toThrow('profiles_display_name_unique');
  expect((await db.query('select 1 from auth.users where id = $1', [second])).rows).toEqual([]);
  // Older clients send no name and get no profile.
  await db.query('insert into auth.users(id) values ($1)', [second]);

  await db.exec('set role anon');
  await db.query("select set_config('request.jwt.claim.sub', '', false)");
  const free = async (name: string) =>
    (await db.query<{ ok: boolean }>('select public.display_name_available($1) as ok', [name]))
      .rows[0]!.ok;
  expect(await free(' rook ')).toBe(false);
  expect(await free('Rookie')).toBe(true);
  expect(await free('ab')).toBe(false);
  expect(await free('x'.repeat(25))).toBe(false);

  await asUser(first);
  expect(await free('ROOK')).toBe(true);
  await asUser(second);
  await expect(
    db.query("insert into public.profiles(user_id, display_name) values ($1, 'rook')", [second]),
  ).rejects.toThrow('profiles_display_name_unique');
  await expect(
    db.query("insert into public.profiles(user_id, display_name) values ($1, 'ab')", [second]),
  ).rejects.toThrow('profiles_display_name_shape');
  await db.query("insert into public.profiles(user_id, display_name) values ($1, 'Rookie')", [
    second,
  ]);
});

it('stops the name migration while two accounts share a name, renaming nobody', async () => {
  const fresh = new PGlite();
  try {
    await fresh.exec(`
      create role anon; create role authenticated; create schema auth;
      create table auth.users (id uuid primary key, raw_user_meta_data jsonb);
      create function auth.uid() returns uuid language sql stable as $$ select null::uuid $$;
    `);
    const files = readdirSync(folder)
      .filter((f) => f.endsWith('.sql'))
      .sort();
    const names = files.indexOf('20261119130000_display_names.sql');
    for (const file of files.slice(0, names))
      await fresh.exec(readFileSync(join(folder, file), 'utf8'));
    await fresh.query('insert into auth.users(id) values ($1), ($2)', [owner, player]);
    await fresh.query(
      "insert into public.profiles(user_id, display_name) values ($1, 'Kit'), ($2, 'kit ')",
      [owner, player],
    );
    await expect(fresh.exec(readFileSync(join(folder, files[names]!), 'utf8'))).rejects.toThrow(
      'used by more than one account: kit',
    );
    expect(
      (await fresh.query('select display_name from public.profiles order by display_name')).rows,
    ).toEqual([{ display_name: 'Kit' }, { display_name: 'kit ' }]);
  } finally {
    await fresh.close();
  }
}, 30_000);

it('keeps a small JPEG avatar that party members can see and nobody else can change', async () => {
  const picture = `data:image/jpeg;base64,${'A'.repeat(200)}`;
  await asUser(owner);
  await db.query('update public.profiles set avatar = $1 where user_id = $2', [picture, owner]);
  await expect(
    db.query(
      "update public.profiles set avatar = 'https://example.test/me.png' where user_id = $1",
      [owner],
    ),
  ).rejects.toThrow('profiles_avatar_shape');
  await expect(
    db.query('update public.profiles set avatar = $1 where user_id = $2', [
      `data:image/jpeg;base64,${'A'.repeat(140_000)}`,
      owner,
    ]),
  ).rejects.toThrow('profiles_avatar_shape');

  // A party member reads it but cannot overwrite it; an outsider sees nothing.
  await asUser(player);
  const seen = await db.query('select avatar from public.profiles where user_id = $1', [owner]);
  expect(seen.rows).toEqual([{ avatar: picture }]);
  const changed = await db.query(
    'update public.profiles set avatar = null where user_id = $1 returning user_id',
    [owner],
  );
  expect(changed.rows).toEqual([]);
  await asUser(declined);
  expect(
    (await db.query('select avatar from public.profiles where user_id = $1', [owner])).rows,
  ).toEqual([]);
});

it('publishes detached character links and restricts lookup, updates and revocation to their intended roles', async () => {
  const snapshot = ExportFileSchema.parse(seed);
  const characterId = 'benched-hero';
  snapshot.campaign = { ...snapshot.campaign, name: 'Private campaign name', bench: true };
  snapshot.build.journal.notes = 'Private journal note';
  snapshot.build.items[0]!.notes = 'Private inventory note';
  snapshot.build.choices = { private: 'private choice' };
  snapshot.live.currency.gp = 400;
  const get = async () =>
    (
      await db.query<{ link: { token: string } | null }>(
        'select public.get_my_character_link($1) as link',
        [characterId],
      )
    ).rows[0]!.link;
  const publish = async () =>
    (
      await db.query<{ link: { token: string } }>(
        'select public.publish_character_link($1,$2::jsonb) as link',
        [characterId, JSON.stringify(snapshot)],
      )
    ).rows[0]!.link;
  const read = async (token: string) =>
    (await db.query<{ file: unknown }>('select public.read_character_link($1) as file', [token]))
      .rows[0]!.file;
  const revoke = () => db.query('select public.revoke_character_link($1)', [characterId]);

  await asUser(owner);
  await expect(get()).resolves.toBeNull();
  const initial = await publish();
  await expect(get()).resolves.toEqual(initial);
  await expect(db.query('select * from public.character_links')).rejects.toThrow(
    'permission denied',
  );
  const rejected = { ...snapshot, build: { ...snapshot.build, partyOwner: { userId: player } } };
  await expect(
    db.query('select public.publish_character_link($1,$2::jsonb)', [
      characterId,
      JSON.stringify(rejected),
    ]),
  ).rejects.toThrow('Invalid character snapshot');

  await asUser(player);
  await expect(get()).resolves.toBeNull();
  await revoke();
  const playersOwnLink = await publish();
  expect(playersOwnLink.token).not.toBe(initial.token);
  await revoke();

  await db.exec('set role anon');
  await expect(get()).rejects.toThrow('permission denied');
  await expect(publish()).rejects.toThrow('permission denied');
  await expect(revoke()).rejects.toThrow('permission denied');
  await expect(db.query('select * from public.character_links')).rejects.toThrow(
    'permission denied',
  );
  await expect(read('00000000-0000-4000-8000-000000000099')).resolves.toBeNull();
  const publicCopy = ExportFileSchema.parse(await read(initial.token));
  expect(publicCopy.build.journal).toEqual({});
  expect(publicCopy.build.items[0]!.notes).toBeUndefined();
  expect(publicCopy.build.choices).toEqual({});
  expect(publicCopy.events).toEqual([]);
  expect(publicCopy.campaign).toMatchObject({ id: 'shared-character', name: 'Shared character' });
  expect(publicCopy.campaign.bench).toBeUndefined();
  expect(publicCopy.live.currency.gp).toBe(0);

  await asUser(owner);
  snapshot.live.hp = 8;
  expect((await publish()).token).toBe(initial.token);
  expect(ExportFileSchema.parse(await read(initial.token)).live.hp).toBe(8);
  await revoke();
  await expect(read(initial.token)).resolves.toBeNull();
  expect((await publish()).token).not.toBe(initial.token);
});

it('lets the DM appoint co-DMs who edit characters but never manage the campaign', async () => {
  await asUser(owner);
  await db.query("select public.share_campaign('codm', 'dm', 1, now(), $1::jsonb)", [
    JSON.stringify({ name: 'Co-DM table' }),
  ]);
  const code = (await db.query<{ code: string }>("select public.create_invite('codm') as code"))
    .rows[0]!.code;
  await asUser(player);
  await db.query('select public.join_campaign($1, $2)', [code, 'player']);
  const role = async (user: string) =>
    (
      await db.query<{ role: string }>(
        "select role from public.campaign_members where campaign_id = 'codm' and user_id = $1",
        [user],
      )
    ).rows[0]?.role;
  const flag = async (fn: string) =>
    (await db.query<{ v: boolean }>(`select public.${fn}('codm') as v`)).rows[0]!.v;

  await expect(db.query("select public.appoint_co_dm('codm', $1)", [player])).rejects.toThrow(
    'Only the DM can appoint co-DMs',
  );
  expect(await flag('is_campaign_dm')).toBe(false);

  await asUser(owner);
  await expect(db.query("select public.appoint_co_dm('codm', $1)", [declined])).rejects.toThrow(
    'not a player in this campaign',
  );
  await db.query("select public.appoint_co_dm('codm', $1)", [player]);
  expect(await role(player)).toBe('co_dm');

  await asUser(player);
  expect(await flag('is_campaign_dm')).toBe(true);
  expect(await flag('can_edit_campaign')).toBe(false);
  await expect(db.query("select public.remove_member('codm', $1)", [owner])).rejects.toThrow(
    'Only the owner or the DM',
  );
  await expect(db.query("select public.set_dm('codm', $1)", [player])).rejects.toThrow(
    'Only the owner or the DM',
  );
  await expect(db.query("select public.create_invite('codm')")).rejects.toThrow();
  // A co-DM steps down on their own.
  await db.query("select public.remove_co_dm('codm', $1)", [player]);
  expect(await role(player)).toBe('player');

  await asUser(owner);
  await db.query("select public.appoint_co_dm('codm', $1)", [player]);
  await db.query("select public.remove_co_dm('codm', $1)", [player]);
  expect(await role(player)).toBe('player');
  await asUser(player);
  await expect(db.query("select public.remove_co_dm('codm', $1)", [owner])).rejects.toThrow(
    'Only the DM can remove a co-DM',
  );
});

it('starts with DM edits on, and only the DM turns them off', async () => {
  const value = async () =>
    (
      await db.query<{ v: boolean }>(
        "select dm_can_edit as v from public.shared_campaigns where id = 'codm'",
      )
    ).rows[0]!.v;
  await asUser(owner);
  expect(await value()).toBe(true);
  await asUser(player);
  await expect(db.query("select public.set_dm_can_edit('codm', false)")).rejects.toThrow(
    'Only the DM',
  );
  await asUser(owner);
  await db.query("select public.set_dm_can_edit('codm', false)");
  expect(await value()).toBe(false);
  await db.query("select public.set_dm_can_edit('codm', true)");
  expect(await value()).toBe(true);
});

it('keeps DM changes in order, readable by the owner and DMs only, and never editable', async () => {
  await asUser(player);
  await db.query(
    `insert into public.party_entities(campaign_id, entity_id, changed_at, schema_version, payload)
     values ('codm', 'hero', now(), 1, '{}'::jsonb)`,
  );
  const edits = (ids: string[]) =>
    JSON.stringify(
      ids.map((id) => ({ id, command: 'heal', payload: { amount: 3 }, text: 'Heal 3' })),
    );
  const send = (ids: string[], character = 'hero') =>
    db.query("select public.send_dm_edits('codm', $1, 'g1', 'Potion', $2::jsonb)", [
      character,
      edits(ids),
    ]);
  await expect(send(['p1'])).rejects.toThrow('Only the DM and co-DMs can change characters');

  await asUser(declined);
  await expect(send(['x1'])).rejects.toThrow('Only the DM and co-DMs can change characters');

  await asUser(owner);
  await expect(send(['m1'], 'nobody')).rejects.toThrow('That character is not in this campaign');
  await expect(send([])).rejects.toThrow('Send between 1 and 200 changes');
  await send(['e1', 'e2']);
  await expect(send(['e1'])).rejects.toThrow();
  const rows = async () =>
    (
      await db.query<{ id: string; owner_id: string; note: string }>(
        'select id, owner_id, note from public.dm_edits order by seq',
      )
    ).rows;
  expect(await rows()).toEqual([
    { id: 'e1', owner_id: player, note: 'Potion' },
    { id: 'e2', owner_id: player, note: 'Potion' },
  ]);
  await expect(db.query("update public.dm_edits set note = 'x'")).rejects.toThrow();
  await expect(db.query('delete from public.dm_edits')).rejects.toThrow();
  await expect(
    db.query("insert into public.dm_edit_results(edit_id, status) values ('e1', 'applied')"),
  ).rejects.toThrow();

  await asUser(declined);
  expect(await rows()).toEqual([]);

  await asUser(player);
  expect((await rows()).map((row) => row.id)).toEqual(['e1', 'e2']);
  await db.query("insert into public.dm_edit_results(edit_id, status) values ('e1', 'applied')");
  // A second device loses the race and must not apply the change again.
  await expect(
    db.query("insert into public.dm_edit_results(edit_id, status) values ('e1', 'applied')"),
  ).rejects.toThrow();
  await db.query(
    "insert into public.dm_edit_results(edit_id, status, reason) values ('e2', 'failed', 'No slot')",
  );
  await expect(db.query("update public.dm_edit_results set status = 'applied'")).rejects.toThrow();
  await expect(db.query('delete from public.dm_edit_results')).rejects.toThrow();
  await expect(
    db.query(
      "insert into public.dm_edits(id, campaign_id, character_id, owner_id, author_id, group_id, command, payload, text) values ('f1', 'codm', 'hero', $1, $1, 'g', 'heal', '{}', 'x')",
      [player],
    ),
  ).rejects.toThrow();

  await asUser(owner);
  expect(
    (await db.query('select edit_id, status, reason from public.dm_edit_results order by edit_id'))
      .rows,
  ).toEqual([
    { edit_id: 'e1', status: 'applied', reason: '' },
    { edit_id: 'e2', status: 'failed', reason: 'No slot' },
  ]);
  await db.query("select public.set_dm_can_edit('codm', false)");
  await expect(send(['e3'])).rejects.toThrow('The DM has turned off DM changes');
  await db.query("select public.set_dm_can_edit('codm', true)");
});

it('lets only the owner ask to undo, only DMs decide once, and keeps every record locked', async () => {
  const ask = (id: string, edits: string[], reason = 'Wrong target') =>
    db.query("select public.request_dm_undo($1, 'codm', $2::text[], $3)", [id, edits, reason]);
  const decide = (id: string, accept: boolean, reply = '') =>
    db.query('select public.decide_dm_undo($1, $2, $3)', [id, accept, reply]);

  await asUser(owner);
  await expect(ask('x', ['e1'])).rejects.toThrow("Only the character's owner");

  await asUser(player);
  await expect(ask('x', ['e1'], '  ')).rejects.toThrow('Write a reason');
  await expect(ask('x', ['e2'])).rejects.toThrow('Only applied changes can be undone');
  await ask('r1', ['e1']);
  await expect(ask('r1b', ['e1'])).rejects.toThrow('already open');
  await expect(decide('r1', true)).rejects.toThrow('Only the DM and co-DMs');
  await expect(
    db.query(
      "insert into public.dm_undo_requests(id, campaign_id, owner_id, group_id, edit_ids, reason) values ('f', 'codm', $1, 'g1', '{e1}', 'x')",
      [player],
    ),
  ).rejects.toThrow();

  await asUser(declined);
  expect((await db.query('select id from public.dm_undo_requests')).rows).toEqual([]);

  await asUser(owner);
  await decide('r1', false, 'It stands');
  await expect(decide('r1', true)).rejects.toThrow('already decided');

  await asUser(player);
  await expect(
    db.query("insert into public.dm_undo_results(request_id, status) values ('r1', 'undone')"),
  ).rejects.toThrow();
  // After a rejection the player may ask again.
  await ask('r2', ['e1']);

  await asUser(owner);
  await decide('r2', true, 'Fair');

  await asUser(player);
  await expect(ask('r3', ['e1'])).rejects.toThrow('already open');
  await db.query("insert into public.dm_undo_results(request_id, status) values ('r2', 'undone')");
  await expect(
    db.query("insert into public.dm_undo_results(request_id, status) values ('r2', 'blocked')"),
  ).rejects.toThrow();
  await expect(db.query('update public.dm_undo_decisions set accepted = false')).rejects.toThrow();
  await expect(db.query('delete from public.dm_undo_requests')).rejects.toThrow();
  await expect(db.query('delete from public.dm_undo_results')).rejects.toThrow();
  expect(
    (
      await db.query(
        'select r.id, d.accepted, d.reply from public.dm_undo_requests r join public.dm_undo_decisions d on d.request_id = r.id order by r.id',
      )
    ).rows,
  ).toEqual([
    { id: 'r1', accepted: false, reply: 'It stands' },
    { id: 'r2', accepted: true, reply: 'Fair' },
  ]);

  await asUser(owner);
  expect((await db.query('select request_id, status from public.dm_undo_results')).rows).toEqual([
    { request_id: 'r2', status: 'undone' },
  ]);
});

it('keeps party asset changes append-only, in order, for members and DMs only', async () => {
  const add = (id: string, author: string, campaign = 'codm') =>
    db.query(
      `insert into public.party_asset_events(id, campaign_id, author_id, change)
       values ($1, $2, $3, '{"kind":"repairVehicle","vehicleId":"boat","amount":2}'::jsonb)`,
      [id, campaign, author],
    );
  const rows = async () =>
    (
      await db.query<{ id: string; author_id: string }>(
        'select id, author_id from public.party_asset_events order by seq',
      )
    ).rows.map((row) => `${row.id}:${row.author_id === owner ? 'dm' : 'player'}`);

  await asUser(owner);
  await add('a1', owner);
  await asUser(player);
  await add('a2', player);
  // Nobody writes as someone else, outside their campaign, or twice with one id.
  await expect(add('a3', owner)).rejects.toThrow();
  await expect(add('a2', player)).rejects.toThrow();
  await expect(
    db.query(
      `insert into public.party_asset_events(id, campaign_id, author_id, change)
       values ('a4', 'codm', $1, '[]'::jsonb)`,
      [player],
    ),
  ).rejects.toThrow();
  expect(await rows()).toEqual(['a1:dm', 'a2:player']);
  await expect(db.query("update public.party_asset_events set change = '{}'")).rejects.toThrow();
  await expect(db.query('delete from public.party_asset_events')).rejects.toThrow();

  await asUser(declined);
  expect(await rows()).toEqual([]);
  await expect(add('a5', declined)).rejects.toThrow();

  await asUser(owner);
  expect(await rows()).toEqual(['a1:dm', 'a2:player']);
});

it('lets members suggest a campaign day and only DMs change it', async () => {
  const add = (id: string, author: string, change: unknown, campaign = 'codm') =>
    db.query(
      `insert into public.campaign_day_events(id, campaign_id, author_id, change)
       values ($1, $2, $3, $4::jsonb)`,
      [id, campaign, author, JSON.stringify(change)],
    );
  const ids = async () =>
    (
      await db.query<{ id: string }>('select id from public.campaign_day_events order by seq')
    ).rows.map((row) => row.id);

  await asUser(owner);
  await add('d1', owner, { kind: 'start', day: 14 });
  await asUser(player);
  await add('d2', player, { kind: 'propose', day: 15 });
  await add('d3', player, { kind: 'cancel' });
  for (const change of [
    { kind: 'start', day: 1 },
    { kind: 'set', day: 15 },
    { kind: 'undo', eventId: 'd1' },
    { kind: 'reject', day: 15 },
    {},
    [],
  ])
    await expect(add('d4', player, change)).rejects.toThrow();
  // Nobody writes as someone else, twice with one id, or a large change.
  await expect(add('d4', owner, { kind: 'propose', day: 15 })).rejects.toThrow();
  await expect(add('d2', player, { kind: 'cancel' })).rejects.toThrow();
  await expect(add('d4', player, { kind: 'cancel', x: 'x'.repeat(600) })).rejects.toThrow();
  await expect(db.query("update public.campaign_day_events set change = '{}'")).rejects.toThrow();
  await expect(db.query('delete from public.campaign_day_events')).rejects.toThrow();

  await asUser(declined);
  expect(await ids()).toEqual([]);
  await expect(add('d5', declined, { kind: 'propose', day: 15 })).rejects.toThrow();

  await asUser(owner);
  await add('d6', owner, { kind: 'set', day: 15 });
  expect(await ids()).toEqual(['d1', 'd2', 'd3', 'd6']);
});
