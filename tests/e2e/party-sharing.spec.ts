import seed from '../../data/characters/the-fool.json' with { type: 'json' };
import { ExportFileSchema, type ExportFile } from '../../src/engine/schema';
import { expect, test, type Page } from './fixtures';

// This file runs only with playwright.party.config.ts: all account HTTP is intercepted.
test.skip(!process.env.OMNI_PARTY_E2E, 'Requires the configured-account test build');
const me = '00000000-0000-4000-8000-000000000001';
const owner = '00000000-0000-4000-8000-000000000002';
const friend = '00000000-0000-4000-8000-000000000003';
const file = ExportFileSchema.parse(seed);
const campaign = { ...file.campaign, id: 'shared-test', name: 'Shared Table' };
const now = '2026-11-17T00:00:00.000Z';
const viewToken = '644dff6a-6f50-4e81-ba42-7d402348c5c0';

async function backend(
  page: Page,
  host = false,
  dmTaken = true,
  startName: string | null = 'Me Player',
) {
  let myName = startName;
  let myAvatar: string | null = null;
  let joined = host;
  let myRole = host ? 'dm' : 'player';
  let friendWand: number | undefined;
  let friendDeleted = false;
  let friendRevision = 1;
  let published: ExportFile | null = null;
  const partyWrites: unknown[] = [];
  const dmSends: Record<string, unknown>[] = [];
  const dmQueue: Record<string, unknown>[] = [];
  const dmResults: Record<string, unknown>[] = [];
  const undoRequests: Record<string, unknown>[] = [];
  const undoDecisions: Record<string, unknown>[] = [];
  const undoResults: Record<string, unknown>[] = [];
  const assetEvents: Record<string, unknown>[] = [];
  const clockEvents: Record<string, unknown>[] = [];
  // Without a host, the friend holds the seat unless the test leaves it empty.
  let friendRole = !host && dmTaken ? 'dm' : 'player';
  let dmCanEdit = true;
  const decisions: { user: string; approve: boolean }[] = [];
  const requests = host
    ? [owner, friend].map((user, index) => ({
        campaign_id: campaign.id,
        user_id: user,
        character_id: 'existing',
        character_name: `Hero ${index}`,
        requester_name: index ? 'Bob' : 'Alice',
        status: 'pending',
      }))
    : [];
  const user = {
    id: me,
    email: 'me@example.test',
    aud: 'authenticated',
    role: 'authenticated',
    app_metadata: { provider: 'email' },
    user_metadata: {},
    created_at: now,
  };
  const encode = (value: object) => Buffer.from(JSON.stringify(value)).toString('base64url');
  const exp = Math.floor(Date.now() / 1000) + 3600;
  const token = `${encode({ alg: 'HS256', typ: 'JWT' })}.${encode({ sub: me, aud: 'authenticated', exp })}.test-signature`;
  await page.addInitScript(
    ({ token, exp, user }) =>
      localStorage.setItem(
        'omnidnd-auth',
        JSON.stringify({
          access_token: token,
          refresh_token: 'test-refresh',
          expires_at: exp,
          expires_in: 3600,
          token_type: 'bearer',
          user,
        }),
      ),
    { token, exp, user },
  );
  await page.route('https://sync.test/**', async (route) => {
    const request = route.request();
    const path = new URL(request.url()).pathname;
    const body = request.postDataJSON() as Record<string, unknown> | null;
    let data: unknown = [];
    if (path.endsWith('/auth/v1/user')) data = user;
    else if (path.endsWith('/rpc/request_campaign_join')) {
      requests.splice(0, requests.length, {
        campaign_id: String(body?.p_campaign),
        user_id: me,
        character_id: String(body?.p_character),
        character_name: String(body?.p_name),
        requester_name: 'Me',
        status: 'pending',
      });
      data = null;
    } else if (path.endsWith('/rpc/resolve_campaign_join')) {
      const item = requests.find((r) => r.user_id === body?.p_user)!;
      item.status = body?.p_approve ? 'approved' : 'declined';
      decisions.push({ user: item.user_id, approve: body?.p_approve === true });
      data = null;
    } else if (path.endsWith('/rpc/publish_character_link')) {
      published = ExportFileSchema.parse(body?.p_snapshot);
      data = { token: viewToken, updatedAt: published.exportedAt };
    } else if (path.endsWith('/rpc/get_my_character_link'))
      data = published ? { token: viewToken, updatedAt: published.exportedAt } : null;
    else if (path.endsWith('/rpc/revoke_character_link')) {
      published = null;
      data = null;
    } else if (path.endsWith('/rpc/create_invite')) data = 'INVITE-TEST';
    else if (path.endsWith('/rpc/preview_invite'))
      data = {
        campaign_id: campaign.id,
        name: campaign.name,
        dm_name: friendRole === 'dm' ? 'Friend' : myRole === 'dm' ? myName : null,
        has_dm: friendRole === 'dm' || myRole === 'dm',
        member_count: 2,
        already_member: joined,
      };
    else if (path.endsWith('/rpc/join_campaign')) {
      joined = true;
      if (body?.p_role === 'dm') myRole = 'dm';
      data = campaign.id;
    } else if (path.endsWith('/rpc/claim_dm')) {
      myRole = 'dm';
      data = null;
    } else if (path.endsWith('/rpc/appoint_co_dm')) {
      friendRole = 'co_dm';
      data = null;
    } else if (path.endsWith('/rpc/remove_co_dm')) {
      friendRole = 'player';
      data = null;
    } else if (path.endsWith('/rpc/send_dm_edits')) {
      dmSends.push(body as Record<string, unknown>);
      data = null;
    } else if (path.endsWith('/rpc/request_dm_undo')) {
      undoRequests.push({
        id: body?.p_id,
        campaign_id: body?.p_campaign,
        owner_id: me,
        group_id: 'g1',
        edit_ids: body?.p_edits,
        reason: body?.p_reason,
        created_at: now,
      });
      data = null;
    } else if (path.endsWith('/rpc/decide_dm_undo')) {
      undoDecisions.push({
        request_id: body?.p_request,
        decided_by: me,
        accepted: body?.p_accept,
        reply: body?.p_reply,
        created_at: now,
      });
      data = null;
    } else if (path.endsWith('/dm_undo_requests')) data = undoRequests;
    else if (path.endsWith('/dm_undo_decisions')) data = undoDecisions;
    else if (path.endsWith('/dm_undo_results')) {
      if (request.method() === 'POST') undoResults.push(...(Array.isArray(body) ? body : [body]));
      data = request.method() === 'POST' ? null : undoResults;
    } else if (path.endsWith('/party_asset_events')) {
      if (request.method() === 'POST')
        for (const row of Array.isArray(body) ? body : [body])
          assetEvents.push({ ...row, seq: assetEvents.length + 1, created_at: now });
      data = request.method() === 'POST' ? null : assetEvents;
    } else if (path.endsWith('/campaign_day_events')) {
      if (request.method() === 'POST')
        for (const row of Array.isArray(body) ? body : [body])
          clockEvents.push({ ...row, seq: clockEvents.length + 1, created_at: now });
      const after = Number(new URL(request.url()).searchParams.get('seq')?.replace('gt.', '') ?? 0);
      data =
        request.method() === 'POST' ? null : clockEvents.filter((row) => Number(row.seq) > after);
    } else if (path.endsWith('/dm_edits')) data = dmQueue;
    else if (path.endsWith('/dm_edit_results')) {
      if (request.method() === 'POST') dmResults.push(...(Array.isArray(body) ? body : [body]));
      data = request.method() === 'POST' ? null : dmResults;
    } else if (path.endsWith('/rpc/set_dm_can_edit')) {
      dmCanEdit = body?.p_on === true;
      data = null;
    } else if (path.endsWith('/rpc/release_dm')) {
      myRole = 'player';
      data = null;
    } else if (path.endsWith('/shared_campaigns'))
      data = joined
        ? [
            {
              id: campaign.id,
              owner_id: host ? me : owner,
              revision: 1,
              changed_at: now,
              schema_version: 1,
              payload: campaign,
              dm_can_edit: dmCanEdit,
            },
          ]
        : [];
    else if (path.endsWith('/campaign_members'))
      data = joined
        ? [
            { campaign_id: campaign.id, user_id: me, role: myRole },
            { campaign_id: campaign.id, user_id: friend, role: friendRole },
          ]
        : [];
    else if (path.endsWith('/campaign_join_requests')) data = requests;
    else if (path.endsWith('/rpc/display_name_available'))
      data = !['friend', 'me player'].includes(String(body?.p_name).trim().toLowerCase());
    else if (path.endsWith('/profiles')) {
      if (request.method() === 'POST') {
        const row = (Array.isArray(body) ? body[0] : body) as { display_name?: string } | null;
        myName = row?.display_name ?? myName;
      }
      const patch = body as { avatar?: string | null } | null;
      if (request.method() === 'PATCH' && patch && 'avatar' in patch)
        myAvatar = patch.avatar ?? null;
      const only = new URL(request.url()).searchParams.get('user_id')?.replace('eq.', '');
      data = [
        ...(myName ? [{ user_id: me, display_name: myName, avatar: myAvatar }] : []),
        { user_id: friend, display_name: 'Friend', avatar: null },
      ].filter((row) => !only || row.user_id === only);
    } else if (path.endsWith('/party_entities')) {
      if (request.method() !== 'GET') partyWrites.push(body);
      data =
        request.method() === 'GET' && joined
          ? [
              {
                campaign_id: campaign.id,
                entity_id: 'friend-character',
                owner_id: friend,
                revision: friendRevision,
                deleted: friendDeleted,
                changed_at: now,
                schema_version: 1,
                payload: {
                  build: {
                    ...file.build,
                    id: 'friend-character',
                    campaignId: campaign.id,
                    name: 'Friend Hero',
                    journal: {},
                    items: [
                      ...file.build.items,
                      ...(friendWand === undefined
                        ? []
                        : [{ instanceId: 'friend-wand', itemId: 'item.wand-of-magic-missiles' }]),
                    ],
                  },
                  live: {
                    ...file.live,
                    characterId: 'friend-character',
                    items: {
                      ...file.live.items,
                      ...(friendWand === undefined
                        ? {}
                        : {
                            'friend-wand': {
                              qty: 1,
                              equipped: false,
                              attuned: false,
                              charges: friendWand,
                            },
                          }),
                    },
                  },
                  events: [],
                },
              },
            ]
          : [];
    } else if (path.endsWith('/sync_entities') && request.method() !== 'GET')
      data = [{ revision: 1 }];
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      headers: { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*' },
      body: JSON.stringify(data),
    });
  });
  return {
    getSharedCopy: () => published,
    requests,
    decisions,
    partyWrites,
    dmSends,
    dmQueue,
    dmResults,
    undoRequests,
    undoDecisions,
    undoResults,
    assetEvents,
    addDayEvent: (id: string, author: string, change: object) =>
      clockEvents.push({
        id,
        campaign_id: campaign.id,
        author_id: author,
        created_at: now,
        seq: clockEvents.length + 1,
        change,
      }),
    clockEvents,
    makeMeDm: () => {
      myRole = 'dm';
      friendRole = 'player';
    },
    updateWand: (charges?: number) => {
      friendWand = charges;
      friendRevision++;
    },
    removeFriendCharacter: () => {
      friendDeleted = true;
      friendRevision++;
    },
    approve: () => {
      joined = true;
      requests[0]!.status = 'approved';
    },
  };
}

test('publish a Bench character, open its sheet signed out, and revoke the link', async ({
  page,
  browser,
}) => {
  const server = await backend(page);
  await page.goto('/');
  await page.getByRole('button', { name: 'Move The Fool', exact: true }).click();
  const move = page.getByRole('dialog', { name: 'Move character', exact: true });
  await move.getByLabel('Move to campaign').selectOption({ label: 'Bench · not in a campaign' });
  await move.getByRole('button', { name: 'Move', exact: true }).click();
  await expect(move).toBeHidden();
  const bench = page.getByRole('article', { name: 'Bench', exact: true });
  await bench.getByRole('button', { name: 'Share The Fool character link' }).click();
  const sharing = page.getByRole('dialog', { name: 'Share character', exact: true });
  await sharing.getByRole('button', { name: 'Publish view-only link' }).click();
  const input = sharing.getByRole('textbox', { name: 'View-only link' });
  await expect(input).toHaveValue(new RegExp(`/share/character#${viewToken}$`));
  const link = await input.inputValue();
  expect(server.getSharedCopy()!.campaign.bench).toBeUndefined();
  expect(server.getSharedCopy()!.build.journal).toEqual({});
  expect(server.getSharedCopy()!.events).toEqual([]);

  const guest = await browser.newContext({ viewport: page.viewportSize()! });
  try {
    await guest.route('https://sync.test/**', async (route) => {
      expect(new URL(route.request().url()).pathname).toBe('/rest/v1/rpc/read_character_link');
      expect(route.request().postDataJSON()).toEqual({ p_token: viewToken });
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify(server.getSharedCopy()),
      });
    });
    const visitor = await guest.newPage();
    await visitor.goto(link);
    await expect(visitor.getByRole('heading', { name: 'The Fool', exact: true })).toBeVisible();
    await expect(visitor.getByRole('note', { name: 'View only' })).toBeVisible();
    await expect(
      visitor.getByRole('button', { name: /Edit character|Duplicate to play|Undo/ }),
    ).toHaveCount(0);
    const sections = visitor.getByRole('navigation', { name: 'Character viewing sections' });
    await sections.getByRole('link', { name: 'Spells', exact: true }).click();
    await expect(visitor).toHaveURL(new RegExp(`view=spells#${viewToken}$`));
    await visitor.getByRole('button', { name: 'Vicious Mockery', exact: true }).click();
    await expect(visitor.getByText('WIS save DC 15', { exact: true })).toBeVisible();
    await visitor.keyboard.press('Escape');
    await sections.getByRole('link', { name: 'Inventory', exact: true }).click();
    await visitor.getByRole('button', { name: 'Rapier', exact: true }).click();
    await expect(visitor.getByText('Piercing', { exact: false }).first()).toBeVisible();
    await expect(visitor.getByText('False Identity: Veyne', { exact: false })).toHaveCount(0);
    expect(await visitor.evaluate(async () => (await indexedDB.databases()).length)).toBe(0);
    await visitor.screenshot({
      path: test.info().outputPath('shared-character.png'),
      animations: 'disabled',
    });

    await page.keyboard.press('Escape');
    await page.goto('/characters/the-fool/sheet');
    await page.getByRole('button', { name: 'Share character', exact: true }).click();
    await expect(sharing.getByRole('textbox', { name: 'View-only link' })).toHaveValue(link);
    await sharing.getByRole('button', { name: 'Update shared copy' }).click();
    await expect(sharing.getByRole('status')).toContainText('Current copy published.');
    await expect(sharing.getByRole('textbox', { name: 'View-only link' })).toHaveValue(link);
    await sharing.getByRole('button', { name: 'Revoke link' }).click();
    await expect(sharing.getByRole('status')).toContainText('Link revoked.');
    await visitor.reload();
    await expect(
      visitor.getByRole('heading', { name: 'Shared character unavailable' }),
    ).toBeVisible();
  } finally {
    await guest.close();
  }
});

test('a DM inspecting another character sees synced changes and returns to the party when it is removed', async ({
  page,
}) => {
  const server = await backend(page, true);
  server.updateWand(2);
  await page.goto('/join');
  await page.getByRole('button', { name: 'Refresh membership', exact: true }).click();
  await page.goto('/');
  const campaignCard = page.getByRole('article', { name: 'Shared Table Shared', exact: true });
  await expect(campaignCard.getByText('DM: Me Player', { exact: true })).toBeVisible();
  await page.goto('/characters/friend-character/inventory');
  await expect(page.getByRole('note', { name: 'View only' })).toContainText('Friend');
  await page.getByRole('button', { name: 'Wand of Magic Missiles', exact: true }).click();
  const preview =
    page.viewportSize()!.width < 1024
      ? page.getByRole('dialog')
      : page.getByRole('complementary', { name: 'Pinned detail' });
  await expect(preview.getByText('×1 · 2/7 charges', { exact: true })).toBeVisible();
  server.updateWand(5);
  await page.evaluate(() => window.dispatchEvent(new Event('online')));
  await expect(preview.getByText('×1 · 5/7 charges', { exact: true })).toBeVisible();
  server.updateWand(undefined);
  await page.evaluate(() => window.dispatchEvent(new Event('online')));
  await expect(preview.getByText('This entry is no longer on the shared character.')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('heading', { name: 'Inventory', exact: true })).toBeFocused();
  expect(server.partyWrites).toEqual([]);
  server.removeFriendCharacter();
  await page.evaluate(() => window.dispatchEvent(new Event('online')));
  await expect(page).toHaveURL(/\/campaigns\/shared-test\/party$/);
  await expect(page.getByText('Friend Hero', { exact: true })).toHaveCount(0);
});

test('request by ID, approve externally, bring an existing copy and view a friend', async ({
  page,
}) => {
  const server = await backend(page);
  await page.goto('/join');
  await expect(page.getByLabel('Campaign ID', { exact: true })).toBeVisible();
  await page.getByLabel('Campaign ID', { exact: true }).fill(campaign.id);
  await page.getByRole('button', { name: 'Request to join', exact: true }).click();
  await expect(page.getByRole('region', { name: 'Your join requests' })).toContainText('pending');
  // No character is attached to the request; the player chooses after approval.
  expect(server.requests[0]?.character_id).toBe('');
  await expect(page.getByRole('heading', { name: 'Bring a character' })).toHaveCount(0);
  server.approve();
  await page.getByRole('button', { name: 'Refresh membership', exact: true }).click();
  const bring = page.getByRole('region', { name: 'Bring a character' });
  await expect(bring.getByRole('link', { name: 'Create a new character here' })).toBeVisible();
  await bring.getByRole('button', { name: 'Copy The Fool', exact: true }).click();
  await page
    .getByRole('dialog', { name: 'Confirm change', exact: true })
    .getByRole('button', { name: 'Do anyway', exact: true })
    .click();
  await expect(page).toHaveURL(/\/campaigns\/shared-test\/party$/);
  await expect(page.getByRole('article', { name: 'The Fool', exact: true })).toBeVisible();
  await page.getByRole('article', { name: 'Friend Hero', exact: true }).getByRole('link').click();
  await expect(page.getByRole('note', { name: 'View only' })).toBeVisible();
  await page.screenshot({ path: test.info().outputPath('shared-reader.png') });
});

test('owner copies an invite link, approves one request and declines another', async ({ page }) => {
  const server = await backend(page, true);
  await page.goto('/join');
  await page.getByRole('button', { name: 'Refresh membership', exact: true }).click();
  await page.goto('/');
  await page.getByRole('button', { name: 'Share campaign Shared Table', exact: true }).click();
  const sheet = page.getByRole('dialog', { name: 'Share Shared Table', exact: true });
  await sheet.getByRole('button', { name: 'Copy invite link', exact: true }).click();
  await expect(sheet.getByTestId('invite-link')).toContainText('/join/INVITE-TEST');
  await expect(sheet.getByRole('button', { name: /invite link$/ })).toHaveCount(0);
  await page.screenshot({ path: test.info().outputPath('share-sheet.png') });
  await page.goto('/campaigns/shared-test/settings');
  await expect(page.getByRole('heading', { name: 'Party', exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Approve Alice', exact: true }).click();
  await page.getByRole('button', { name: 'Decline Bob', exact: true }).click();
  await expect(page.getByText('No pending requests.', { exact: true })).toBeVisible();
  expect(server.decisions).toEqual([
    { user: owner, approve: true },
    { user: friend, approve: false },
  ]);
  await page.screenshot({ path: test.info().outputPath('share-requests.png'), fullPage: true });
});

test('an invite link grants direct membership without sending a request', async ({ page }) => {
  const server = await backend(page);
  await page.goto('/join/INVITE-TEST');
  await expect(page.getByRole('heading', { name: 'Shared Table', exact: true })).toBeVisible();
  await expect(page.getByRole('radio', { name: /^DM/ })).toBeDisabled();
  await expect(page.getByText('· Taken by Friend', { exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Join campaign', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Bring a character', exact: true })).toBeVisible();
  expect(server.requests).toEqual([]);
  await expect(page.getByRole('article', { name: 'The Fool', exact: true })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page.screenshot({ path: test.info().outputPath('bring-character.png'), fullPage: true });
  await page.getByRole('link', { name: 'Open party', exact: true }).click();
  await expect(page.getByRole('article', { name: 'Friend Hero', exact: true })).toBeVisible();
});

test('sharing lists the characters members will see and keeps unticked ones private', async ({
  page,
}) => {
  await backend(page);
  await page.goto('/');
  await page
    .getByRole('button', { name: `Share campaign ${file.campaign.name}`, exact: true })
    .click();
  await page.getByRole('button', { name: 'Share campaign', exact: true }).click();
  const list = page.getByRole('group', { name: 'Characters members will see' });
  await expect(list.getByRole('checkbox', { name: 'The Fool' })).toBeChecked();
  await list.getByRole('checkbox', { name: 'The Fool' }).uncheck();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page.screenshot({ path: test.info().outputPath('share-characters.png'), fullPage: true });
  await list.getByRole('button', { name: 'Share now', exact: true }).click();
  await expect(page.getByLabel('Recent management change')).toContainText(
    'Keep 1 character private when sharing',
  );
  await page.goto('/');
  await expect(page.getByText(`${file.campaign.name} (private)`).first()).toBeVisible();
});

test('a member adds a character from the Party screen and moves another from its card', async ({
  page,
}) => {
  await backend(page);
  await page.goto('/join/INVITE-TEST');
  await page.getByRole('button', { name: 'Join campaign', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Bring a character', exact: true })).toBeVisible();
  await page.goto('/campaigns/shared-test/party');
  await page.getByRole('button', { name: 'Add my character', exact: true }).click();
  const sheet = page.getByRole('dialog', { name: 'Add my character', exact: true });
  await sheet.getByRole('button', { name: 'Copy The Fool', exact: true }).click();
  await page
    .getByRole('dialog', { name: 'Confirm change', exact: true })
    .getByRole('button', { name: 'Do anyway', exact: true })
    .click();
  await expect(sheet).toHaveCount(0);
  await expect(page.getByRole('article', { name: 'The Fool', exact: true })).toBeVisible();

  await page.goto('/');
  const home = page.getByRole('article', { name: file.campaign.name, exact: true });
  await home.getByRole('button', { name: 'Move The Fool', exact: true }).click();
  const move = page.getByRole('dialog', { name: 'Move character', exact: true });
  await expect(move.getByLabel('Move to campaign')).toHaveValue(campaign.id);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page.screenshot({ path: test.info().outputPath('move-character.png'), fullPage: true });
  await move.getByRole('button', { name: 'Move', exact: true }).click();
  const confirm = page.getByRole('dialog', { name: 'Confirm change', exact: true });
  await expect(confirm).toContainText('Members of Shared Table will see this character.');
  await confirm.getByRole('button', { name: 'Do anyway', exact: true }).click();
  const shared = page.getByRole('article', { name: /^Shared Table/ });
  await expect(shared.getByRole('article', { name: 'The Fool', exact: true })).toHaveCount(2);
  await expect(home.getByRole('article', { name: 'The Fool', exact: true })).toHaveCount(0);
});

test('a member joins into an empty DM seat, steps down and takes it back', async ({ page }) => {
  await backend(page, false, false);
  await page.goto('/join/INVITE-TEST');
  await expect(page.getByText(/DM seat: empty/)).toBeVisible();
  await page.getByRole('radio', { name: 'DM', exact: true }).check();
  await page.getByRole('button', { name: 'Join campaign', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Bring a character', exact: true })).toBeVisible();
  await page.goto('/');
  await expect(page.getByRole('article', { name: /^Shared Table/ })).toContainText('DM: Me Player');
  await page.goto('/campaigns/shared-test/party');
  const seat = page.getByRole('group', { name: 'DM seat' });
  await expect(seat).toContainText('DM: Me Player (you)');
  await seat.getByRole('button', { name: 'Step down as DM', exact: true }).click();
  await seat.getByRole('button', { name: 'Confirm step down', exact: true }).click();
  await expect(seat).toContainText('DM seat: empty');
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page.screenshot({ path: test.info().outputPath('dm-seat.png'), fullPage: true });
  await seat.getByRole('button', { name: 'Take DM seat', exact: true }).click();
  await expect(seat).toContainText('DM: Me Player (you)');
});

test('the DM appoints a co-DM and turns DM changes off', async ({ page }) => {
  await backend(page, true);
  await page.goto('/join');
  await page.getByRole('button', { name: 'Refresh membership', exact: true }).click();
  await page.goto('/campaigns/shared-test/settings');
  const members = page.getByRole('list', { name: 'Members', exact: true });
  await members.getByRole('button', { name: 'Make Friend a co-DM', exact: true }).click();
  await expect(
    members.getByRole('button', { name: 'Remove Friend as co-DM', exact: true }),
  ).toBeVisible();
  const toggle = page.getByRole('checkbox', {
    name: "DM and co-DMs can change members' characters",
  });
  await expect(toggle).toBeChecked();
  await toggle.uncheck();
  await expect(toggle).not.toBeChecked();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page.screenshot({ path: test.info().outputPath('co-dm.png'), fullPage: true });
});

test('the DM turns on Feats and gives a member character a feat', async ({ page }) => {
  const server = await backend(page, true);
  await page.goto('/join');
  await page.getByRole('button', { name: 'Refresh membership', exact: true }).click();
  await page.goto('/characters/friend-character');
  await page.getByRole('button', { name: 'Edit as DM', exact: true }).click();
  const banner = page.getByRole('region', { name: 'Editing as DM' });
  await expect(banner.getByTestId('dm-unsent')).toHaveText('0 unsent changes');
  await page.goto('/characters/friend-character/features');
  const panel = page.getByRole('region', { name: 'Manage feats', exact: true });
  await expect(panel).toContainText('Feats are off for this campaign');
  await panel.getByRole('link', { name: 'Campaign settings', exact: true }).click();
  await expect(page).toHaveURL(/\/campaigns\/shared-test\/settings/);
  await page.getByRole('checkbox', { name: /^Feats A feat can replace/ }).check();
  await page.getByRole('button', { name: 'Save', exact: true }).click();
  await expect(page).not.toHaveURL(/\/settings/);
  await page.goto('/characters/friend-character/features');
  await panel.getByRole('button', { name: 'Add feat', exact: true }).click();
  await panel.getByLabel('Feat', { exact: true }).selectOption({ label: 'Alert' });
  await panel.getByRole('radio', { name: 'Extra feat (race or DM)' }).check();
  await panel.getByRole('button', { name: 'Save feat', exact: true }).click();
  await expect(panel.getByRole('button', { name: 'Remove Alert', exact: true })).toBeVisible();
  await expect(banner.getByTestId('dm-unsent')).toHaveText('1 unsent change');
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page.screenshot({ path: test.info().outputPath('dm-feat.png'), fullPage: true });
  await banner.getByRole('button', { name: 'Send changes', exact: true }).click();
  await page
    .getByRole('dialog', { name: 'Send changes' })
    .getByRole('button', { name: 'Send to Friend', exact: true })
    .click();
  await expect(page.getByRole('note', { name: 'View only' })).toBeVisible();
  expect(server.dmSends).toHaveLength(1);
  expect(server.dmSends[0]).toMatchObject({
    p_character: 'friend-character',
    p_edits: [
      { command: 'changeFeat', payload: { add: { featId: 'feature.feat.alert', bonus: true } } },
    ],
  });
});

test('the DM edits a member character, undoes, keeps unsent changes and sends them', async ({
  page,
}) => {
  const server = await backend(page, true);
  await page.goto('/join');
  await page.getByRole('button', { name: 'Refresh membership', exact: true }).click();
  await page.goto('/characters/friend-character');
  await page.getByRole('button', { name: 'Edit as DM', exact: true }).click();
  const banner = page.getByRole('region', { name: 'Editing as DM' });
  await expect(banner).toContainText("Editing Friend's character");
  await expect(banner.getByTestId('dm-unsent')).toHaveText('0 unsent changes');
  await page.goto('/characters/friend-character/sheet');
  const inspiration = page.getByRole('checkbox', { name: 'Inspiration', exact: true });
  await inspiration.check();
  await expect(banner.getByTestId('dm-unsent')).toHaveText('1 unsent change');
  await page.getByRole('button', { name: 'Undo last command', exact: true }).first().click();
  await expect(banner.getByTestId('dm-unsent')).toHaveText('0 unsent changes');
  await expect(inspiration).not.toBeChecked();
  await inspiration.check();
  await page.reload();
  await expect(banner.getByTestId('dm-unsent')).toHaveText('1 unsent change');
  await expect(page.getByRole('checkbox', { name: 'Inspiration', exact: true })).toBeChecked();
  // Rest previews run on the copy while the DM edits it, not the view-only block.
  if (page.viewportSize()!.width < 640) {
    await page.getByRole('button', { name: 'More', exact: true }).click();
    await page
      .getByRole('dialog', { name: 'More', exact: true })
      .getByRole('button', { name: 'Long Rest', exact: true })
      .click();
  } else {
    await page
      .getByRole('button', { name: 'Long Rest', exact: true })
      .filter({ visible: true })
      .click();
  }
  const longRest = page.getByRole('dialog', { name: 'Long Rest', exact: true });
  await expect(longRest).not.toContainText('view only');
  await expect(
    longRest.getByRole('button', { name: 'Apply Long Rest', exact: true }),
  ).toBeEnabled();
  await longRest.getByRole('button', { name: 'Cancel', exact: true }).click();
  await page.goto('/characters/friend-character/backstory');
  await expect(page.getByRole('note')).toContainText('The DM can read it but not change it.');
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page.screenshot({ path: test.info().outputPath('dm-edit.png'), fullPage: true });
  expect(server.dmSends).toEqual([]);
  await banner.getByRole('button', { name: 'Send changes', exact: true }).click();
  const send = page.getByRole('dialog', { name: 'Send changes' });
  await send.getByLabel('Note (optional)').fill('Found a lucky coin');
  await send.getByRole('button', { name: 'Send to Friend', exact: true }).click();
  await expect(page.getByRole('note', { name: 'View only' })).toBeVisible();
  expect(server.dmSends).toHaveLength(1);
  expect(server.dmSends[0]).toMatchObject({
    p_campaign: 'shared-test',
    p_character: 'friend-character',
    p_note: 'Found a lucky coin',
    p_edits: [{ command: 'setInspiration', payload: { inspired: true }, force: false }],
  });
  // The owner's app reports back; the DM history shows the result and its reason.
  const sent = server.dmSends[0] as {
    p_group: string;
    p_note: string;
    p_edits: { id: string; command: string; payload: unknown; force: boolean; text: string }[];
  };
  server.dmQueue.push(
    ...sent.p_edits.map((edit, index) => ({
      ...edit,
      seq: index + 1,
      campaign_id: campaign.id,
      character_id: 'friend-character',
      owner_id: friend,
      author_id: me,
      group_id: sent.p_group,
      note: sent.p_note,
      created_at: now,
    })),
  );
  server.dmResults.push({
    edit_id: sent.p_edits[0]!.id,
    status: 'failed',
    reason: 'Inspiration does not stack in this campaign',
  });
  await page.goto('/characters/friend-character?view=dm-history');
  const history = page.locator('#party-reader-dm-history');
  await expect(history).toContainText('Found a lucky coin');
  await expect(history).toContainText('Failed');
  await expect(history).toContainText('Inspiration does not stack in this campaign');
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page.screenshot({ path: test.info().outputPath('dm-history.png'), fullPage: true });

  // The player asks to undo; the DM rejects with a reply on the Party screen.
  server.undoRequests.push({
    id: 'u1',
    campaign_id: campaign.id,
    owner_id: friend,
    group_id: sent.p_group,
    edit_ids: [sent.p_edits[0]!.id],
    reason: 'I never found a coin',
    created_at: now,
  });
  await page.goto('/campaigns/shared-test/party');
  const review = page.getByRole('region', { name: '1 undo request waiting' });
  await expect(review).toContainText('I never found a coin');
  await expect(review).toContainText('Inspiration on');
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page.screenshot({ path: test.info().outputPath('undo-review.png'), fullPage: true });
  await review.getByLabel('Reply (optional)').fill('You did, in the crypt');
  await review.getByRole('button', { name: 'Reject', exact: true }).click();
  await expect(review).toHaveCount(0);
  expect(server.undoDecisions).toMatchObject([
    { request_id: 'u1', accepted: false, reply: 'You did, in the crypt' },
  ]);
});

test('a player gets DM changes, sees who made them and cannot undo them', async ({ page }) => {
  const server = await backend(page);
  await page.goto('/join/INVITE-TEST');
  await page.getByRole('button', { name: 'Join campaign', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Bring a character', exact: true })).toBeVisible();
  await page.goto('/');
  const home = page.getByRole('article', { name: file.campaign.name, exact: true });
  await home.getByRole('button', { name: 'Move The Fool', exact: true }).click();
  await page
    .getByRole('dialog', { name: 'Move character', exact: true })
    .getByRole('button', { name: 'Move', exact: true })
    .click();
  await page
    .getByRole('dialog', { name: 'Confirm change', exact: true })
    .getByRole('button', { name: 'Do anyway', exact: true })
    .click();
  server.dmQueue.push({
    id: 'dm-1',
    seq: 1,
    campaign_id: campaign.id,
    character_id: file.build.id,
    owner_id: me,
    author_id: friend,
    group_id: 'g1',
    command: 'setInspiration',
    payload: { inspired: true },
    force: false,
    text: 'Inspiration on',
    note: 'Great roleplay',
    created_at: now,
  });
  await page.goto(`/characters/${file.build.id}`);
  await page.evaluate(() => window.dispatchEvent(new Event('online')));
  const notice = page.getByRole('region', { name: 'Changes from the DM' });
  await expect(notice).toContainText('The DM changed 1 thing');
  await expect(notice).toContainText('By Friend · Great roleplay');
  await expect(notice).toContainText(/Inspiration: (none|0) → 1/);
  expect(server.dmResults).toEqual([{ edit_id: 'dm-1', status: 'applied', reason: '' }]);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page.screenshot({ path: test.info().outputPath('dm-changes.png'), fullPage: true });
  await page.getByRole('button', { name: 'Undo last command', exact: true }).first().click();
  await expect(page.getByText('The latest change was made by the DM').first()).toBeVisible();
  await page.getByRole('button', { name: 'View full log', exact: true }).click();
  const log = page.getByRole('dialog', { name: 'Character log', exact: true });
  await log.getByRole('button', { name: 'From DM (1)', exact: true }).click();
  await expect(log.getByRole('list', { name: 'Changes from the DM' })).toContainText('By Friend');
  await log.getByRole('checkbox', { name: 'Pick Inspiration on', exact: true }).check();
  await log.getByLabel('Reason for the DM').fill('I already used it last session');
  await log.getByRole('button', { name: 'Ask to undo (1)', exact: true }).click();
  await expect(log).toContainText('Undo requested');
  expect(server.undoRequests).toMatchObject([
    { edit_ids: ['dm-1'], reason: 'I already used it last session' },
  ]);
  await expect(
    log.getByRole('checkbox', { name: 'Pick Inspiration on', exact: true }),
  ).toBeDisabled();
  // The DM accepts; the player's app undoes the change on its next sync.
  server.undoDecisions.push({
    request_id: server.undoRequests[0]!.id,
    decided_by: friend,
    accepted: true,
    reply: 'Fair enough',
    created_at: now,
  });
  await page.evaluate(() => window.dispatchEvent(new Event('online')));
  await expect(log).toContainText('Undone after a request');
  expect(server.undoResults).toMatchObject([{ status: 'undone', reason: '' }]);
  await page.keyboard.press('Escape');
  await notice.getByRole('button', { name: 'Seen', exact: true }).click();
  await expect(notice).toHaveCount(0);
});

const noOverflow = (page: Page) =>
  page.evaluate(() => document.documentElement.scrollWidth <= innerWidth);
const syncNow = (page: Page) => page.evaluate(() => window.dispatchEvent(new Event('online')));

test('the DM starts, moves and undoes the campaign day and answers suggestions', async ({
  page,
}) => {
  const server = await backend(page, true);
  await page.goto('/join');
  await page.getByRole('button', { name: 'Refresh membership', exact: true }).click();
  await page.goto('/campaigns/shared-test/party');
  const day = page.getByRole('region', { name: 'Campaign day', exact: true });
  const kinds = () => server.clockEvents.map((row) => row.change);
  await expect(day).toContainText('Not set');
  await day.getByRole('textbox', { name: 'Day', exact: true }).fill('14');
  await day.getByRole('button', { name: 'Start on Day 14', exact: true }).click();
  await expect(day.getByRole('button', { name: '+1 day', exact: true })).toBeVisible();
  await expect.poll(kinds).toEqual([{ kind: 'start', day: 14 }]);
  // The rest of this test needs suggestions from others.
  server.addDayEvent('p1', friend, { kind: 'propose', day: 16 });
  server.addDayEvent('p2', owner, { kind: 'propose', day: 15 });
  await syncNow(page);
  const list = day.getByRole('list', { name: 'Suggested days', exact: true });
  await expect(list.getByRole('listitem')).toHaveCount(2);
  await expect(list.getByRole('listitem').last()).toContainText('Day 16: Friend');
  expect(await noOverflow(page)).toBe(true);
  await page.screenshot({ path: test.info().outputPath('campaign-day-dm.png'), fullPage: true });

  await page.goto('/');
  await page.getByRole('link', { name: '2 day suggestions for Shared Table', exact: true }).click();
  await list.getByRole('button', { name: 'Go to Day 15', exact: true }).click();
  // Day 15 is settled; Day 16 keeps waiting until the DM turns it down.
  await expect(list.getByRole('listitem')).toHaveCount(1);
  await list.getByRole('button', { name: 'Reject Day 16', exact: true }).click();
  await expect(list).toHaveCount(0);
  await day.getByRole('button', { name: '+1 day', exact: true }).click();
  await expect(day.getByText('Day 16', { exact: true })).toBeVisible();
  await day.getByRole('button', { name: 'Undo: back to Day 15', exact: true }).click();
  await expect(day.getByText('Day 15', { exact: true })).toBeVisible();
  await expect(day.getByRole('button', { name: 'Undo: back to Day 14' })).toBeVisible();
  await expect
    .poll(() => kinds().slice(3))
    .toMatchObject([
      { kind: 'set', day: 15 },
      { kind: 'reject', day: 16 },
      { kind: 'set', day: 16 },
      { kind: 'undo' },
    ]);
  await day.getByText('Day history', { exact: true }).click();
  await expect(day).toContainText('You: undid Day 16, back to Day 15');
});

test('a player suggests a day, agrees with another and follows the DM', async ({ page }) => {
  const server = await backend(page);
  await page.goto('/join/INVITE-TEST');
  await page.getByRole('button', { name: 'Join campaign', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Bring a character', exact: true })).toBeVisible();
  await page.goto('/');
  const home = page.getByRole('article', { name: file.campaign.name, exact: true });
  await home.getByRole('button', { name: 'Move The Fool', exact: true }).click();
  await page
    .getByRole('dialog', { name: 'Move character', exact: true })
    .getByRole('button', { name: 'Move', exact: true })
    .click();
  await page
    .getByRole('dialog', { name: 'Confirm change', exact: true })
    .getByRole('button', { name: 'Do anyway', exact: true })
    .click();
  await page.goto('/campaigns/shared-test/party');
  const day = page.getByRole('region', { name: 'Campaign day', exact: true });
  await expect(day).toContainText('The DM has not set a shared day yet');
  server.addDayEvent('s1', friend, { kind: 'start', day: 20 });
  server.addDayEvent('p1', owner, { kind: 'propose', day: 23 });
  await syncNow(page);
  await expect(day.getByText('Day 20', { exact: true })).toBeVisible();
  await day.getByRole('button', { name: 'Suggest Day 21', exact: true }).click();
  const list = day.getByRole('list', { name: 'Suggested days', exact: true });
  await expect(list.getByRole('listitem').first()).toContainText('Day 21: You');
  // One suggestion per player: agreeing with Day 23 replaces Day 21.
  await list.getByRole('button', { name: 'Agree with Day 23', exact: true }).click();
  await expect(list.getByRole('listitem')).toHaveCount(1);
  await expect(list).toContainText('You');
  await expect(day.getByRole('button', { name: 'Undo', exact: false })).toHaveCount(0);
  expect(await noOverflow(page)).toBe(true);
  await page.screenshot({
    path: test.info().outputPath('campaign-day-player.png'),
    fullPage: true,
  });
  await list.getByRole('button', { name: 'Cancel my suggestion', exact: true }).click();
  await expect(list).not.toContainText('You');
  await day.getByRole('button', { name: 'Suggest Day 21', exact: true }).click();
  await expect
    .poll(() => server.clockEvents.filter((row) => row.author_id === me).map((row) => row.change))
    .toEqual([
      { kind: 'propose', day: 21 },
      { kind: 'propose', day: 23 },
      { kind: 'cancel' },
      { kind: 'propose', day: 21 },
    ]);
  server.addDayEvent('r1', friend, { kind: 'reject', day: 21 });
  await syncNow(page);
  await expect(day).toContainText('The DM turned down Day 21.');

  // The character follows without the player doing anything, and its log says who did it.
  server.addDayEvent('s2', friend, { kind: 'set', day: 22 });
  await page.goto(`/characters/${file.build.id}`);
  await syncNow(page);
  await expect(page.getByRole('region', { name: 'Changes from the DM' })).toContainText(
    'Day 20 → Day 22 (campaign day)',
  );
  await page.getByRole('button', { name: 'View full log', exact: true }).click();
  const log = page.getByRole('dialog', { name: 'Character log', exact: true });
  await log.getByRole('button', { name: /^From DM/ }).click();
  await expect(log.getByRole('checkbox', { name: /^Pick Day 20 → Day 22/ })).toBeDisabled();
  await expect(log).toContainText('The DM changes the campaign day on the Party screen');
  await page.keyboard.press('Escape');

  // The Game clock card suggests too; it never moves one character alone.
  const card = page.getByRole('region', { name: 'Game clock', exact: true });
  await card.getByRole('button', { name: 'Suggest Day 23', exact: true }).click();
  await expect(card).toContainText('You suggested Day 23. The DM decides.');
  await expect(card.getByText('Day 22', { exact: true })).toBeVisible();
  expect(await noOverflow(page)).toBe(true);
  await page.screenshot({ path: test.info().outputPath('game-clock-shared.png') });
});

test('an open character follows a new campaign day, and its HUD shows the DM suggestions', async ({
  page,
}) => {
  const server = await backend(page);
  await page.goto('/join/INVITE-TEST');
  await page.getByRole('button', { name: 'Join campaign', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Bring a character', exact: true })).toBeVisible();
  await page.goto('/');
  const home = page.getByRole('article', { name: file.campaign.name, exact: true });
  await home.getByRole('button', { name: 'Move The Fool', exact: true }).click();
  await page
    .getByRole('dialog', { name: 'Move character', exact: true })
    .getByRole('button', { name: 'Move', exact: true })
    .click();
  await page
    .getByRole('dialog', { name: 'Confirm change', exact: true })
    .getByRole('button', { name: 'Do anyway', exact: true })
    .click();
  await page.goto(`/characters/${file.build.id}`);
  await expect(page.getByRole('region', { name: 'Game clock', exact: true })).toBeVisible();
  server.addDayEvent('s1', friend, { kind: 'start', day: 20 });
  await syncNow(page);
  await expect(page.getByRole('region', { name: 'Changes from the DM' })).toContainText(
    'Day 1 → Day 20 to match the campaign; no time passed',
  );
  // Only a DM is asked to answer suggestions.
  const badge = page
    .getByRole('banner', { name: 'Character HUD' })
    .getByRole('link', { name: '1 day suggestion for Shared Table', exact: true });
  server.addDayEvent('p1', owner, { kind: 'propose', day: 21 });
  await syncNow(page);
  await expect(page.getByRole('region', { name: 'Game clock', exact: true })).toContainText(
    'Day 20',
  );
  await expect(badge).toHaveCount(0);
  server.makeMeDm();
  await page.reload();
  await expect(badge).toBeVisible();
  expect(await noOverflow(page)).toBe(true);
  await page.screenshot({ path: test.info().outputPath('hud-badge.png') });
});

test('an account without a display name must choose a free one', async ({ page }) => {
  await backend(page, false, true, null);
  await page.goto('/');
  const prompt = page.getByRole('dialog', { name: 'Choose your display name', exact: true });
  await expect(prompt).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(prompt).toBeVisible();
  const field = prompt.getByLabel('Display name', { exact: true });
  await expect(field).toHaveAttribute('autocomplete', 'off');
  await field.fill('Me');
  await expect(prompt).toContainText('Use 3 to 24 characters.');
  await field.fill(' FRIEND ');
  await expect(prompt).toContainText('That name is taken');
  await expect(prompt.getByRole('button', { name: 'Save name', exact: true })).toBeDisabled();
  await field.fill('Wanderer');
  await expect(prompt).toContainText('Available');
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page.screenshot({ path: test.info().outputPath('name-prompt.png'), fullPage: true });
  await prompt.getByRole('button', { name: 'Save name', exact: true }).click();
  await expect(prompt).toHaveCount(0);
  await page.goto('/settings');
  await page.getByRole('link', { name: 'Open Profile' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Profile' })).toBeVisible();
  await expect(page.getByLabel('Display name', { exact: true })).toHaveValue('Wanderer');
  const topBar = page.getByRole('navigation', { name: 'Main' }).getByRole('link', {
    name: 'Profile',
  });
  await expect(topBar.locator('[data-avatar="mask"]')).toBeVisible();
  // A tiny PNG; the app crops and re-encodes it as a JPEG before saving.
  await page.getByLabel('Profile picture file').setInputFiles({
    name: 'me.png',
    mimeType: 'image/png',
    buffer: Buffer.from(
      'iVBORw0KGgoAAAANSUhEUgAAAAIAAAACCAIAAAD91JpzAAAAFklEQVR4nGP8z8DAwMDAxMDAwMDAAAANHQEDasKb6QAAAABJRU5ErkJggg==',
      'base64',
    ),
  });
  await expect(page.getByRole('status').filter({ hasText: 'Picture saved.' })).toBeVisible();
  await expect(topBar.locator('img')).toHaveAttribute('src', /^data:image\/jpeg;base64,/);
  await expect(page.getByRole('img', { name: 'Your profile picture' })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page.screenshot({ path: test.info().outputPath('profile.png'), fullPage: true });
  await page.getByRole('button', { name: 'Remove' }).click();
  await expect(topBar.locator('[data-avatar="mask"]')).toBeVisible();
});

test('members share a boat: damage below the threshold, a hit from another member, history and undo', async ({
  page,
}) => {
  const server = await backend(page, true);
  await page.goto('/join');
  await page.getByRole('button', { name: 'Refresh membership', exact: true }).click();
  await page.goto('/campaigns/shared-test/party');
  const assets = page.getByRole('region', { name: 'Party assets', exact: true });
  await expect(assets).toContainText('Open to all');
  await assets.getByRole('button', { name: 'Add vehicle', exact: true }).click();
  const form = page.getByRole('dialog', { name: 'Add vehicle', exact: true });
  await form.getByLabel('Name', { exact: true }).fill("Mermaid's Kiss");
  await form.getByLabel('Type (keelboat, wagon…)', { exact: true }).fill('keelboat');
  await form.getByLabel('AC', { exact: true }).fill('15');
  await form.getByLabel('Max HP', { exact: true }).fill('100');
  await form.getByLabel('Damage threshold', { exact: true }).fill('10');
  await form.getByRole('button', { name: 'Add vehicle', exact: true }).click();
  const boat = assets.getByRole('article', { name: "Mermaid's Kiss", exact: true });
  await expect(boat).toContainText('HP 100 / 100');

  await boat.getByRole('button', { name: 'Damage', exact: true }).click();
  const hit = page.getByRole('dialog', { name: "Damage Mermaid's Kiss", exact: true });
  await hit.getByLabel('Damage', { exact: true }).fill('8');
  await expect(hit.getByRole('status', { name: 'Before logging' })).toContainText(
    '8 damage is below the threshold of 10: no damage',
  );
  await hit.getByRole('button', { name: 'Log anyway', exact: true }).click();
  await boat.getByRole('button', { name: 'Damage', exact: true }).click();
  await hit.getByLabel('Damage', { exact: true }).fill('14');
  await hit.getByRole('button', { name: 'Log damage', exact: true }).click();
  await expect(boat).toContainText('HP 86 / 100');
  await expect.poll(() => server.assetEvents.length).toBe(3);

  // Friend hits the boat from another device; this app replays it on the next sync.
  server.assetEvents.push({
    id: 'dm-hit',
    seq: 4,
    campaign_id: 'shared-test',
    author_id: friend,
    change: {
      kind: 'damageVehicle',
      vehicleId: (server.assetEvents[0]!.change as { vehicleId: string }).vehicleId,
      amount: 20,
    },
    created_at: now,
  });
  await page.evaluate(() => window.dispatchEvent(new Event('online')));
  await expect(boat).toContainText('HP 66 / 100');
  const history = assets.getByRole('region', { name: 'Asset history', exact: true });
  await expect(history).toContainText("Friend: Mermaid's Kiss: took 20 damage (HP 86 → 66)");
  // Mine all have a later hit on the same boat; as DM I can undo only that last hit.
  const undo = history.getByRole('button', { name: /^Undo/ });
  await expect(undo).toHaveCount(1);
  await undo.click();
  await expect(boat).toContainText('HP 86 / 100');
  await expect(history).toContainText('You: Undid: Mermaid');
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page.screenshot({ path: test.info().outputPath('party-assets.png'), fullPage: true });
});

test('treasury and loot move coins and items through the character', async ({ page }) => {
  const server = await backend(page);
  await page.goto('/join/INVITE-TEST');
  await page.getByRole('button', { name: 'Join campaign', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Bring a character', exact: true })).toBeVisible();
  await page.goto('/campaigns/shared-test/party');
  await page.getByRole('button', { name: 'Add my character', exact: true }).click();
  const bring = page.getByRole('dialog', { name: 'Add my character', exact: true });
  await bring.getByRole('button', { name: 'Copy The Fool', exact: true }).click();
  await page
    .getByRole('dialog', { name: 'Confirm change', exact: true })
    .getByRole('button', { name: 'Do anyway', exact: true })
    .click();
  await expect(bring).toHaveCount(0);

  const treasury = page.getByRole('region', { name: 'Treasury', exact: true });
  const coins = page.getByRole('dialog', { name: /the treasury$/ });
  const moveCoins = async (label: 'Put in' | 'Take out', amount: string) => {
    await treasury.getByRole('button', { name: label, exact: true }).click();
    await coins.getByLabel('Amount', { exact: true }).fill(amount);
    await coins.getByRole('button', { name: label, exact: true }).click();
    await expect(coins).toHaveCount(0);
  };
  const purse = async (expected: string) => {
    await treasury.getByRole('button', { name: 'Put in', exact: true }).click();
    await coins.getByLabel('Amount', { exact: true }).fill('1000');
    await expect(coins.getByRole('status', { name: 'Before moving' })).toContainText(expected);
    await coins.getByRole('button', { name: 'Cancel', exact: true }).click();
  };
  await moveCoins('Put in', '10');
  await expect(treasury).toContainText('Total 10 gp');
  await purse('The Fool has only 39 gp');
  await moveCoins('Take out', '4');
  await expect(treasury).toContainText('Total 6 gp');
  await purse('The Fool has only 43 gp');

  // Undoing my last move gives the coins back on both sides.
  const history = page.getByRole('region', { name: 'Asset history', exact: true });
  await history
    .getByRole('button', { name: 'Undo: Took 4 gp from the treasury by The Fool', exact: true })
    .click();
  await expect(treasury).toContainText('Total 10 gp');
  await purse('The Fool has only 39 gp');

  const loot = page.getByRole('region', { name: 'Loot', exact: true });
  await loot.getByRole('button', { name: 'Add loot', exact: true }).click();
  const add = page.getByRole('dialog', { name: 'Add loot', exact: true });
  await add.getByLabel('Item', { exact: true }).fill('Potion of Healing');
  await expect(add).toContainText('Catalogue item');
  await add.getByLabel('Quantity', { exact: true }).fill('2');
  await add.getByRole('button', { name: 'Add loot', exact: true }).click();
  await loot.getByRole('button', { name: 'Claim Potion of Healing', exact: true }).click();
  const claim = page.getByRole('dialog', { name: 'Claim Potion of Healing', exact: true });
  await expect(claim).toContainText('Potion of Healing ×2 goes into the inventory.');
  await claim.getByRole('button', { name: 'Claim', exact: true }).click();
  await expect(loot).toContainText('Potion of Healing ×2 · claimed by The Fool');
  await expect(history).toContainText('You: The Fool claimed Potion of Healing');
  await expect.poll(() => server.assetEvents.length).toBe(5);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page.screenshot({ path: test.info().outputPath('treasury-loot.png'), fullPage: true });
});

test('the DM locks party assets, a player change is refused, and a removal can be undone', async ({
  page,
}) => {
  const server = await backend(page, true);
  await page.goto('/join');
  await page.getByRole('button', { name: 'Refresh membership', exact: true }).click();
  await page.goto('/campaigns/shared-test/party');
  const assets = page.getByRole('region', { name: 'Party assets', exact: true });
  await assets.getByRole('button', { name: 'Add vehicle', exact: true }).click();
  const form = page.getByRole('dialog', { name: 'Add vehicle', exact: true });
  await form.getByLabel('Name', { exact: true }).fill('Wagon');
  await form.getByLabel('AC', { exact: true }).fill('11');
  await form.getByLabel('Max HP', { exact: true }).fill('30');
  await form.getByRole('button', { name: 'Add vehicle', exact: true }).click();
  await assets.getByRole('button', { name: 'Lock: only the DM changes', exact: true }).click();
  await expect(assets).toContainText('Locked: only the DM changes them');
  await expect.poll(() => server.assetEvents.length).toBe(2);

  // Friend, a player, was offline and still sends a hit; every app refuses it.
  const wagonId = (server.assetEvents[0]!.change as { vehicleId: string }).vehicleId;
  server.assetEvents.push({
    id: 'late-hit',
    seq: 3,
    campaign_id: 'shared-test',
    author_id: friend,
    change: { kind: 'damageVehicle', vehicleId: wagonId, amount: 5 },
    created_at: now,
  });
  await page.evaluate(() => window.dispatchEvent(new Event('online')));
  const history = assets.getByRole('region', { name: 'Asset history', exact: true });
  await expect(history).toContainText('not applied: Assets are locked');
  const wagon = assets.getByRole('article', { name: 'Wagon', exact: true });
  await expect(wagon).toContainText('HP 30 / 30');

  await wagon.getByRole('button', { name: 'Remove', exact: true }).click();
  await expect(wagon).toHaveCount(0);
  await history.getByRole('button', { name: 'Undo: Removed Wagon', exact: true }).click();
  await expect(wagon).toContainText('HP 30 / 30');
  await assets.getByRole('button', { name: 'Unlock for everyone', exact: true }).click();
  await expect(assets).toContainText('Open to all');
});
