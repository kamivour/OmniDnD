import { identityChoice } from './creation-helpers';
import { expect, test } from './fixtures';

test('print view shows the sheet on light paper and offers Print / Save as PDF', async ({
  page,
}) => {
  await page.goto('/');
  await page
    .getByRole('article', { name: 'Campaign #273', exact: true })
    .getByRole('link', { name: 'New character', exact: true })
    .click();
  await page.getByLabel('Name', { exact: true }).fill('Paper Wizard');
  await identityChoice(page, 'race.human').check();
  await identityChoice(page, 'class.wizard').check();
  await identityChoice(page, 'background.acolyte').check();
  for (const ability of ['STR', 'DEX', 'CON', 'INT', 'WIS', 'CHA']) {
    await page.getByLabel(`${ability} base`, { exact: true }).fill('13');
  }
  await page.getByRole('button', { name: 'Create character', exact: true }).click();
  await expect(page).toHaveURL(/\/characters\/(?!new$)[^/]+$/);

  await page.goto(page.url() + '/sheet');
  await page.getByRole('link', { name: 'Print', exact: true }).click();
  await expect(page).toHaveURL(/\/print$/);
  await expect(page.getByRole('heading', { name: 'Paper Wizard', level: 1 })).toBeVisible();
  await expect(page.getByRole('region', { name: 'Skills' })).toBeVisible();
  await expect(page.getByRole('region', { name: 'Spellcasting' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Print / Save as PDF' })).toBeVisible();
  await expect(page.getByRole('region', { name: 'Skills' })).toContainText('Sleight of Hand');
  await expect(page).toHaveTitle('Paper Wizard - character sheet');

  // Feature and spell pages are optional.
  await expect(page.getByRole('region', { name: 'Features' })).toBeVisible();
  await page.getByLabel('Features page').uncheck();
  await expect(page.getByRole('region', { name: 'Features' })).toHaveCount(0);

  // Dark app theme, but the paper stays light, and the buttons vanish in print.
  await page.emulateMedia({ media: 'print' });
  const background = await page
    .locator('.print-sheet')
    .evaluate((node) => getComputedStyle(node).backgroundColor);
  expect(background).toBe('rgb(255, 255, 255)');
  await expect(page.getByRole('button', { name: 'Print / Save as PDF' })).toBeHidden();
});

test('print view of a missing character says so instead of crashing', async ({ page }) => {
  await page.goto('/characters/no-such-character/print');
  await expect(page.getByRole('heading', { name: 'Character not found' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'All campaigns' })).toBeVisible();
});

test('the Sheet previews the backstory, links to it, and print adds a backstory page', async ({
  page,
}) => {
  await page.goto('/characters/the-fool/sheet');
  const identity = page.getByRole('main');
  await expect(identity.getByText(/False Identity: Veyne Lobien/).first()).toBeVisible();
  await identity.getByRole('link', { name: 'Read more', exact: true }).click();
  await expect(page).toHaveURL(/\/characters\/the-fool\/backstory$/);
  await expect(page.getByRole('heading', { name: 'Backstory', level: 1 })).toBeVisible();

  await page.goto('/characters/the-fool/print');
  const story = page.getByRole('region', { name: 'Backstory', exact: true });
  await expect(story).toContainText('Veyne Lobien');
  await expect(story).toContainText('Ideals');
  await page.getByLabel('Backstory page').uncheck();
  await expect(story).toHaveCount(0);
});
