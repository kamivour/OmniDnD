import { identityChoice } from './creation-helpers';
import { expect, test } from './fixtures';

test('step by step builds a level 1 Fighter and keeps entries when switching mode', async ({
  page,
}) => {
  await page.goto('/');
  await page
    .getByRole('article', { name: 'Campaign #273', exact: true })
    .getByRole('link', { name: 'New character', exact: true })
    .click();
  await page.getByRole('button', { name: 'Step by step', exact: true }).click();

  // Each step checks its own choices.
  await page.getByRole('button', { name: 'Next', exact: true }).click();
  await expect(page.getByRole('alert')).toContainText('Enter a name.');
  await page.getByLabel('Name', { exact: true }).fill('Step Hero');
  await page.getByRole('button', { name: 'Next', exact: true }).click();
  await expect(page.getByRole('heading', { name: /^Step 2 of .*Race$/ })).toBeFocused();

  await expect(page.getByRole('group', { name: 'Race', exact: true })).toBeVisible();
  await expect(page.getByLabel('Name', { exact: true })).toHaveCount(0);
  await identityChoice(page, 'race.human').check();
  await page.getByRole('button', { name: 'Next', exact: true }).click();
  await identityChoice(page, 'class.fighter').check();
  await page.getByRole('button', { name: 'Next', exact: true }).click();
  await identityChoice(page, 'background.acolyte').check();
  await page.getByRole('button', { name: 'Next', exact: true }).click();
  await page.getByRole('button', { name: 'Next', exact: true }).click();

  await page.getByRole('button', { name: 'Next', exact: true }).click();
  await expect(page.getByRole('alert')).toContainText('Enter a base score');

  // Switching to One page keeps what was typed.
  await page.getByRole('button', { name: 'One page', exact: true }).click();
  await expect(page.getByLabel('Name', { exact: true })).toHaveValue('Step Hero');
  await page.getByRole('button', { name: 'Step by step', exact: true }).click();

  for (const [ability, score] of Object.entries({
    STR: 15,
    DEX: 13,
    CON: 14,
    INT: 8,
    WIS: 12,
    CHA: 10,
  })) {
    await page.getByLabel(`${ability} base`, { exact: true }).fill(String(score));
  }
  await page.getByRole('button', { name: 'Next', exact: true }).click();
  await expect(page.getByRole('heading', { name: /^Step \d+ of .*Hit points$/ })).toBeFocused();
  await page.getByRole('button', { name: 'Next', exact: true }).click();
  await page.getByRole('button', { name: 'Next', exact: true }).click();

  // The Story step is optional: Skip moves on, typed text is kept for the character.
  await expect(page.getByRole('heading', { name: /^Step \d+ of .*Story$/ })).toBeFocused();
  await page.getByLabel('Backstory', { exact: true }).fill('Left the temple to find **answers**.');
  await expect(page.getByRole('button', { name: 'Skip for now', exact: true })).toHaveCount(0);
  await page.getByRole('button', { name: 'Next', exact: true }).click();

  await expect(page.getByText('Step Hero: Human Fighter, level 1')).toBeVisible();
  await expect(page.getByText('Max HP', { exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Create character', exact: true }).click();
  await expect(page).toHaveURL(/^[^?#]*\/characters\/(?!new$)[^/]+$/);
  const characterPath = new URL(page.url()).pathname;
  await page.goto(`${characterPath}/backstory`);
  await expect(
    page.getByRole('region', { name: 'Story', exact: true }).locator('strong'),
  ).toHaveText('answers');
});

test('choice cards show strengths and weaknesses, and can be switched off', async ({ page }) => {
  await page.goto('/');
  await page
    .getByRole('article', { name: 'Campaign #273', exact: true })
    .getByRole('link', { name: 'New character', exact: true })
    .click();
  await identityChoice(page, 'class.fighter').check();
  const card = page.getByRole('article', { name: 'Fighter guide' });
  await expect(card.getByRole('region', { name: 'Strengths' })).toBeVisible();
  await expect(card.getByRole('region', { name: 'Weaknesses' })).toBeVisible();

  // Navigate the native radio group with the keyboard.
  const fighter = page.getByRole('radio', { name: 'Fighter', exact: true });
  await fighter.focus();
  await fighter.press('ArrowRight');
  await expect(page.getByRole('radio', { name: 'Monk', exact: true })).toBeChecked();
  await page.getByRole('radio', { name: 'Wizard', exact: true }).check();
  await expect(identityChoice(page, 'class.wizard')).toBeChecked();
  await expect(page.getByRole('article', { name: 'Wizard guide' })).toBeVisible();

  // The Settings switch hides the cards.
  await page.goto('/settings');
  await page.getByLabel('Show beginner hints').uncheck();
  await page.goBack();
  await expect(page.getByRole('article', { name: /guide$/ })).toHaveCount(0);
});

test('guided build tags recommended skills and spells with a reason', async ({ page }) => {
  await page.goto('/');
  await page
    .getByRole('article', { name: 'Campaign #273', exact: true })
    .getByRole('link', { name: 'New character', exact: true })
    .click();
  await page.getByLabel('Name', { exact: true }).fill('Tagged');
  await identityChoice(page, 'race.half-elf').check();
  await identityChoice(page, 'class.bard').check();
  await identityChoice(page, 'background.charlatan').check();
  for (const ability of ['STR', 'DEX', 'CON', 'INT', 'WIS', 'CHA']) {
    await page.getByLabel(`${ability} base`, { exact: true }).fill('12');
  }
  await page.getByLabel(/^Guided build/).check();
  await expect(page.getByText(/Recommended:/).first()).toBeVisible();
  // The tag describes the box without changing its name.
  await expect(page.getByRole('checkbox', { name: 'Persuasion', exact: true })).toBeVisible();
  await expect(
    page.getByRole('checkbox', { name: 'Persuasion', exact: true }),
  ).toHaveAccessibleDescription(/Recommended/);
});

test('a level 4 Fighter picks a subclass and an ability increase during creation', async ({
  page,
}) => {
  await page.goto('/');
  await page
    .getByRole('article', { name: 'Campaign #273', exact: true })
    .getByRole('link', { name: 'New character', exact: true })
    .click();
  await page.getByRole('button', { name: 'Step by step', exact: true }).click();
  const next = page.getByRole('button', { name: 'Next', exact: true });
  await page.getByLabel('Name', { exact: true }).fill('Leveled Hero');
  await next.click();
  await identityChoice(page, 'race.human').check();
  await next.click();
  await identityChoice(page, 'class.fighter').check();
  await next.click();
  await identityChoice(page, 'background.acolyte').check();
  await next.click();
  await page.getByLabel('Level', { exact: true }).fill('4');
  await next.click();
  for (const [ability, score] of Object.entries({
    STR: 15,
    DEX: 13,
    CON: 14,
    INT: 8,
    WIS: 12,
    CHA: 10,
  })) {
    await page.getByLabel(`${ability} base`, { exact: true }).fill(String(score));
  }
  await next.click();
  for (const at of [2, 3, 4]) {
    await page.getByLabel(`Level ${at} roll (d10)`).fill('6');
  }
  await next.click();
  await next.click();

  // Level choices: subclass at 3, ability increase at 4.
  await expect(page.getByRole('group', { name: 'Level 3' })).toBeVisible();
  await page.locator('input[type="radio"][value="subclass.fighter.champion"]').check();
  await expect(page.getByRole('article', { name: 'Champion guide' })).toBeVisible();
  await page.getByRole('radio', { name: 'Raise ability scores' }).check();
  await next.click();
  await page.getByRole('button', { name: 'Skip for now', exact: true }).click();

  await expect(page.getByText('Leveled Hero: Human Fighter, level 4')).toBeVisible();
  await expect(page.getByText('18 (+4)')).toBeVisible();
  await page.getByRole('button', { name: 'Create character', exact: true }).click();
  await expect(page).toHaveURL(/\/characters\/[^/]+$/);
});
