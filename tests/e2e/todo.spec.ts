import { identityChoice } from './creation-helpers';
import { expect, test, type Page } from './fixtures';

async function chooseHumanLanguage(page: Page) {
  const language = page
    .getByRole('listitem')
    .filter({ hasText: 'Extra Language: choose proficiencies' });
  await language.getByRole('button', { name: 'Choose', exact: true }).click();
  await language.getByRole('checkbox', { name: 'Giant', exact: true }).check();
  await language.getByRole('button', { name: 'Save choice', exact: true }).click();
}

test('skipped level choices wait on the To do list and clear when chosen', async ({ page }) => {
  await page.goto('/');
  await page
    .getByRole('article', { name: 'Campaign #273', exact: true })
    .getByRole('link', { name: 'New character', exact: true })
    .click();
  await page.getByLabel('Name', { exact: true }).fill('Todo Hero');
  await identityChoice(page, 'race.human').check();
  await identityChoice(page, 'class.fighter').check();
  await identityChoice(page, 'background.acolyte').check();
  await page.getByLabel('Level', { exact: true }).fill('3');
  for (const ability of ['STR', 'DEX', 'CON', 'INT', 'WIS', 'CHA']) {
    await page.getByLabel(`${ability} base`, { exact: true }).fill('12');
  }
  for (const at of [2, 3]) await page.getByLabel(`Level ${at} roll (d10)`).fill('6');
  await page.getByRole('button', { name: 'Create character', exact: true }).click();
  await expect(page).toHaveURL(/\/characters\/[^/]+$/);

  // Home names what is waiting, and the list opens.
  await expect(page.getByRole('region', { name: 'To do' })).toContainText('choices are waiting');
  await page.getByRole('link', { name: 'Open list' }).click();
  await expect(page.getByRole('heading', { name: 'To do' })).toBeVisible();
  await expect(page.getByText('Choose a Fighter subclass')).toBeVisible();

  // Choose the subclass; the item clears.
  const subclass = page.getByRole('listitem').filter({ hasText: 'Choose a Fighter subclass' });
  await subclass.getByRole('button', { name: 'Choose', exact: true }).click();
  await subclass.locator('input[type="radio"][value="subclass.fighter.champion"]').check();
  await subclass.getByRole('button', { name: 'Save choice' }).click();
  await expect(page.getByText('Choose a Fighter subclass')).toHaveCount(0);

  // Fighting Style: pick one.
  const style = page.getByRole('listitem').filter({ hasText: 'Fighting Style' });
  await style.getByRole('button', { name: 'Choose', exact: true }).click();
  // Tasha's styles are off here, so the list says so and links to the campaign settings.
  await expect(style).toContainText("Tasha's also offers Blind Fighting, Interception");
  await expect(style.getByRole('link', { name: 'open Campaign settings' })).toHaveAttribute(
    'href',
    /\/campaigns\/[^/]+\/settings$/,
  );
  await style.getByRole('checkbox', { name: 'Defense' }).check();
  await style.getByRole('button', { name: 'Save choice' }).click();
  await chooseHumanLanguage(page);
  await expect(page.getByText('Nothing left to decide.')).toBeVisible();
});

test("Tasha's fighting styles join the list when the campaign uses them", async ({ page }) => {
  await page.goto('/');
  const campaign = page.getByRole('article', { name: 'Campaign #273', exact: true });
  await campaign.getByRole('link', { name: 'Campaign settings', exact: true }).click();
  await page
    .getByRole('group', { name: 'Optional rules', exact: true })
    .getByRole('checkbox', { name: /^Tasha's optional class features/ })
    .check();
  await page.getByRole('button', { name: 'Save', exact: true }).click();
  await expect(page).toHaveURL('/');

  await campaign.getByRole('link', { name: 'New character', exact: true }).click();
  await page.getByLabel('Name', { exact: true }).fill('Style Hero');
  await identityChoice(page, 'race.human').check();
  await identityChoice(page, 'class.fighter').check();
  await identityChoice(page, 'background.acolyte').check();
  for (const ability of ['STR', 'DEX', 'CON', 'INT', 'WIS', 'CHA']) {
    await page.getByLabel(`${ability} base`, { exact: true }).fill('12');
  }
  await page.getByRole('button', { name: 'Create character', exact: true }).click();
  await expect(page).toHaveURL(/\/characters\/[^/]+$/);
  await page.getByRole('link', { name: 'Open list' }).click();

  const style = page.getByRole('listitem').filter({ hasText: 'Fighting Style' });
  await style.getByRole('button', { name: 'Choose', exact: true }).click();
  await expect(style.getByRole('checkbox', { name: /Blessed Warrior/ })).toHaveCount(0);
  await expect(style).not.toContainText('This campaign hides them');
  await style.getByRole('checkbox', { name: /Superior Technique/ }).check();
  await style.getByRole('button', { name: 'Save choice' }).click();
  await chooseHumanLanguage(page);
  await expect(page.getByText('Nothing left to decide.')).toBeVisible();
});
