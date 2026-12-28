import { expect, test, type Page } from './fixtures';

const region = (page: Page, name: string) =>
  page.getByRole('main').getByRole('region', { name, exact: true });

test('record a scar, see its skill rolls, then heal it', async ({ page }) => {
  await page.goto('/characters/the-fool/explore');
  const injuries = region(page, 'Injuries');
  await injuries.getByRole('button', { name: 'Add injury', exact: true }).click();
  const picker = page.getByRole('dialog');
  await expect(picker).toContainText('11–13');
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    ),
  ).toBeLessThanOrEqual(0);
  await page.screenshot({ path: test.info().outputPath('picker.png') });
  await picker.getByRole('button', { name: /Horrible scar/ }).click();
  await expect(picker).toHaveCount(0);

  await expect(injuries).toContainText('Persuasion checks: disadvantage');
  await expect(injuries).toContainText('Intimidation checks: advantage');
  await expect(region(page, 'Effects on you')).not.toContainText('Horrible scar');
  await injuries.scrollIntoViewIfNeeded();
  await page.screenshot({ path: test.info().outputPath('recorded.png') });
  const skill = (name: string) =>
    page.getByRole('main').getByRole('listitem').filter({ hasText: name });
  await expect(skill('Persuasion ·')).toContainText('Dis.');
  await expect(skill('Intimidation ·')).toContainText('Adv.');

  await injuries.getByRole('button', { name: 'Healed: Horrible scar', exact: true }).click();
  await expect(injuries).toContainText('None');
  await expect(skill('Persuasion ·')).not.toContainText('Dis.');
});
