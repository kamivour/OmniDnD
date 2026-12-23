import seed from '../../data/characters/the-fool.json' with { type: 'json' };
import {
  ExportFileSchema,
  type CharacterBuild,
  type ExportFile,
  type LiveState,
  type LogEvent,
} from '../../src/engine/schema';
import { expect, test, type Page } from './fixtures';

interface SavedCharacter {
  build: CharacterBuild;
  live: LiveState;
  events: LogEvent[];
}

const clock = (page: Page) => page.getByRole('region', { name: 'Game clock', exact: true });
const opener = (page: Page) => clock(page).getByRole('button', { name: 'Choose day', exact: true });
const dialog = (page: Page) => page.getByRole('dialog', { name: 'Choose the day', exact: true });
const day = (page: Page) => dialog(page).getByRole('textbox', { name: 'Day', exact: true });
const submit = (page: Page) => dialog(page).locator('button[type=submit]');
const morning = (value: number) => (value - 1) * 86400 + 8 * 3600;
const warning = (page: Page) =>
  page.getByRole('dialog', { name: 'Check this action', exact: true });
const preview = (page: Page) =>
  dialog(page).getByRole('region', { name: 'Day preview', exact: true });

async function saved(page: Page) {
  await expect(page.getByRole('status', { name: 'Save status', exact: true })).toContainText(
    'Saved on this device',
  );
}

async function readSaved(page: Page, characterId: string): Promise<SavedCharacter> {
  return page.evaluate(async (id) => {
    const value = <T>(request: IDBRequest<T>) =>
      new Promise<T>((resolve, reject) => {
        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error);
      });
    const db = await value(indexedDB.open('omnidnd'));
    try {
      const transaction = db.transaction(['builds', 'live', 'events'], 'readonly');
      const [build, live, events] = await Promise.all([
        value(transaction.objectStore('builds').get(id)) as Promise<{ data: CharacterBuild }>,
        value(transaction.objectStore('live').get(id)) as Promise<{ data: LiveState }>,
        value(transaction.objectStore('events').getAll()) as Promise<
          { characterId: string; order: number; data: LogEvent }[]
        >,
      ]);
      return {
        build: build.data,
        live: live.data,
        events: events
          .filter((event) => event.characterId === id)
          .sort((left, right) => left.order - right.order)
          .map(({ data }) => data),
      };
    } finally {
      db.close();
    }
  }, characterId);
}

function clockFile(id: string): ExportFile {
  const file = ExportFileSchema.parse(seed);
  file.build.id = id;
  file.live.characterId = id;
  file.events = [];
  return file;
}

async function importCharacter(page: Page, file: ExportFile) {
  await page.goto('/settings');
  await saved(page);
  await page.getByLabel('Import character JSON', { exact: true }).setInputFiles({
    name: `${file.build.id}.json`,
    mimeType: 'application/json',
    buffer: Buffer.from(JSON.stringify(ExportFileSchema.parse(file))),
  });
  await page
    .getByRole('dialog', { name: 'Import character', exact: true })
    .getByRole('button', { name: 'Add character', exact: true })
    .click();
  await saved(page);
  await page.goto(`/characters/${file.build.id}`);
  await saved(page);
}

async function openClock(page: Page) {
  await opener(page).focus();
  await page.keyboard.press('Enter');
  await expect(dialog(page)).toBeVisible();
}

async function undo(page: Page) {
  await page
    .getByRole('region', { name: 'Character log', exact: true })
    .getByRole('button', { name: 'Undo last command', exact: true })
    .click();
  await saved(page);
}

async function noOverflow(page: Page) {
  await expect(page.locator('body')).toHaveCSS('background-color', 'rgb(16, 21, 33)');
  await page.evaluate(() => document.fonts.ready);
  await expect
    .poll(() =>
      page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      ),
    )
    .toBeLessThanOrEqual(0);
  const bounds = await dialog(page).boundingBox();
  expect(bounds).not.toBeNull();
  expect(bounds!.x).toBeGreaterThanOrEqual(0);
  expect(bounds!.x + bounds!.width).toBeLessThanOrEqual(page.viewportSize()!.width);
}

const combat = (round: number): LiveState['combat'] => ({
  round,
  turnActive: false,
  economy: {
    actionUsed: true,
    bonusUsed: false,
    reactionUsed: true,
    movementUsed: 10,
    objectInteractionUsed: false,
    bonusActionSpellCast: false,
    otherSpellCast: false,
  },
});

test('+1 day moves to the next morning, survives reload and undoes exactly', async ({ page }) => {
  await page.goto('/characters/the-fool');
  await saved(page);
  const before = await readSaved(page, 'the-fool');
  await expect(clock(page).getByText('Day 1', { exact: true })).toBeVisible();
  await clock(page).getByRole('button', { name: '+1 day', exact: true }).click();
  await expect(clock(page).getByText('Day 2', { exact: true })).toBeVisible();
  await saved(page);
  const after = await readSaved(page, 'the-fool');
  expect(after.build).toEqual(before.build);
  expect(after.live.clock).toEqual({ seconds: morning(2) });
  expect(after.events).toHaveLength(before.events.length + 1);
  expect(after.events.at(-1)).toMatchObject({
    command: 'advanceDay',
    gameSeconds: before.live.clock.seconds,
  });
  expect(after.events.at(-1)?.override).toBeUndefined();
  await page.reload();
  await saved(page);
  expect(await readSaved(page, 'the-fool')).toEqual(after);
  await undo(page);
  expect((await readSaved(page, 'the-fool')).live).toEqual(before.live);
  await expect(clock(page).getByText('Day 1', { exact: true })).toBeVisible();
});

test('the chosen day is checked, changes nothing on its own, and Cancel or Escape restores focus', async ({
  page,
  isMobile,
}, info) => {
  await page.goto('/characters/the-fool');
  await saved(page);
  const before = await readSaved(page, 'the-fool');
  await openClock(page);
  await expect(day(page)).toHaveValue('2');
  for (const [text, message] of [
    ['1', 'Choose a day after Day 1.'],
    ['-3', 'Use a whole number.'],
    ['2.5', 'Use a whole number.'],
    ['', 'Use a whole number.'],
    ['999999', 'The last day is Day 100000.'],
  ] as const) {
    await day(page).fill(text);
    await expect(dialog(page).getByRole('alert')).toHaveText(message);
    await expect(submit(page)).toBeDisabled();
  }
  await day(page).fill('5');
  await expect(preview(page)).toContainText('Day 1 → Day 5');
  await expect(submit(page)).toHaveText('Go to Day 5');
  expect(await readSaved(page, 'the-fool')).toEqual(before);
  await noOverflow(page);
  for (const name of ['Go to Day 5', 'Cancel', 'Close']) {
    const bounds = await dialog(page).getByRole('button', { name, exact: true }).boundingBox();
    expect(bounds?.height).toBeGreaterThanOrEqual(44);
    expect(bounds?.width).toBeGreaterThanOrEqual(44);
  }
  await page.screenshot({
    path: info.outputPath(`game-clock-draft-${isMobile ? 375 : 1440}.png`),
    animations: 'disabled',
  });
  await dialog(page).getByRole('button', { name: 'Cancel', exact: true }).click();
  await expect(dialog(page)).toBeHidden();
  await expect(opener(page)).toBeFocused();
  await openClock(page);
  await expect(day(page)).toHaveValue('2');
  await page.keyboard.press('Escape');
  await expect(dialog(page)).toBeHidden();
  await expect(opener(page)).toBeFocused();
  expect(await readSaved(page, 'the-fool')).toEqual(before);
});

test('a chosen day ends only what ran out, and longer effects keep the time they have left', async ({
  page,
}) => {
  const file = clockFile('clock-day-expiry');
  const now = 23 * 3600;
  file.live.clock.seconds = now;
  file.live.concentration = {
    spellId: 'spell.invisibility',
    slotLevel: 2,
    endsAt: now + 2 * 86400,
  };
  file.live.effects = [
    {
      id: 'effect.later',
      name: 'Later ward',
      endsAt: now + 2 * 86400 + 60,
      concentration: false,
      conditions: [],
      modifiers: [],
    },
  ];
  await importCharacter(page, file);
  const before = await readSaved(page, file.build.id);
  await openClock(page);
  await day(page).fill('3');
  await expect(preview(page)).toContainText('Invisibility ended');
  await submit(page).click();
  await expect(dialog(page)).toBeHidden();
  await expect(opener(page)).toBeFocused();
  await saved(page);
  const after = await readSaved(page, file.build.id);
  expect(after.live.concentration).toBeUndefined();
  expect(after.live.clock.seconds).toBe(morning(3));
  expect(after.live.effects).toEqual([{ ...before.live.effects[0], endsAt: morning(3) + 60 }]);
  expect(after.events[0]?.text).not.toContain('Later ward ended');
  await undo(page);
  expect((await readSaved(page, file.build.id)).live).toEqual(before.live);
});

test('a new day in combat asks first; Cancel keeps the draft and Do anyway keeps the combat', async ({
  page,
}) => {
  const file = clockFile('clock-combat-warning');
  file.live.combat = combat(2);
  await importCharacter(page, file);
  const before = await readSaved(page, file.build.id);
  await openClock(page);
  await day(page).fill('4');
  await submit(page).focus();
  await page.keyboard.press('Enter');
  await expect(warning(page)).toContainText('In combat: end combat before a new day');
  await warning(page).getByRole('button', { name: 'Cancel', exact: true }).click();
  await expect(submit(page)).toBeFocused();
  await expect(day(page)).toHaveValue('4');
  expect(await readSaved(page, file.build.id)).toEqual(before);
  await submit(page).click();
  await warning(page).getByRole('button', { name: 'Do anyway', exact: true }).click();
  await expect(dialog(page)).toBeHidden();
  await saved(page);
  const after = await readSaved(page, file.build.id);
  expect(after.live.combat).toEqual(before.live.combat);
  expect(after.live.clock.seconds).toBe(morning(4));
  expect(after.events.at(-1)).toMatchObject({ command: 'advanceDay', override: true });
});

test('Manual mode skips the combat warning', async ({ page }) => {
  const file = clockFile('clock-manual');
  file.live.combat = combat(0);
  await importCharacter(page, file);
  await page.goto(`/characters/${file.build.id}/settings`);
  await saved(page);
  await page.getByRole('radio', { name: /^Manual/ }).check();
  await saved(page);
  await page.goto(`/characters/${file.build.id}`);
  await saved(page);
  await clock(page).getByRole('button', { name: '+1 day', exact: true }).click();
  await expect(clock(page).getByText('Day 2', { exact: true })).toBeVisible();
  await expect(warning(page)).toHaveCount(0);
  await saved(page);
  expect((await readSaved(page, file.build.id)).events.at(-1)?.override).toBeUndefined();
});

test('an imported clock past the last day cannot go further', async ({ page }) => {
  const file = clockFile('clock-limit');
  file.live.clock.seconds = Number.MAX_SAFE_INTEGER - 30;
  await importCharacter(page, file);
  await expect(clock(page).getByRole('button', { name: '+1 day', exact: true })).toBeDisabled();
  await expect(opener(page)).toBeDisabled();
});

test.describe('new device', () => {
  test.use({ showGameClock: false });

  test('hides the Game Clock card until Settings turns it on', async ({ page }) => {
    await page.goto('/characters/the-fool');
    await expect(page.getByRole('region', { name: 'Resources', exact: true })).toBeVisible();
    await expect(clock(page)).toHaveCount(0);
    await page.goto('/characters/the-fool/explore');
    await expect(page.getByRole('heading', { name: 'Explore', exact: true })).toBeVisible();
    await expect(clock(page)).toHaveCount(0);

    await page.goto('/characters/the-fool/settings');
    await page.getByRole('checkbox', { name: 'Show game clock', exact: true }).check();
    await page.goto('/characters/the-fool');
    await expect(clock(page)).toContainText('Day 1');
  });
});
