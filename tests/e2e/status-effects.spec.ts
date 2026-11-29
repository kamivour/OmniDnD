import { expect, test, type Page } from './fixtures';

async function noOverflow(page: Page) {
  await expect
    .poll(() => page.evaluate(() => document.documentElement.scrollWidth - innerWidth))
    .toBeLessThanOrEqual(0);
}

function entryPanel(page: Page, isMobile: boolean) {
  return isMobile
    ? page.getByRole('dialog')
    : page.getByRole('complementary', { name: 'Compendium entry', exact: true });
}

test('conditions tab: filter, read Poisoned, follow a spell', async ({ page, isMobile }) => {
  await page.goto('/compendium?kind=conditions');
  await expect(page.getByRole('heading', { name: 'Compendium', exact: true })).toBeVisible();
  await expect(page.getByRole('button', { name: /^Poisoned/ })).toBeVisible();
  await noOverflow(page);

  await page.getByRole('button', { name: 'Helpful', exact: true }).click();
  await expect(page).toHaveURL(/tone=helpful/);
  await expect(page.getByRole('button', { name: /^Poisoned/ })).toHaveCount(0);
  await expect(page.getByRole('button', { name: /^Blessed/ })).toBeVisible();
  await page.getByRole('button', { name: 'Helpful', exact: true }).click();

  await page.getByRole('button', { name: /^Poisoned/ }).click();
  const panel = entryPanel(page, isMobile);
  await expect(panel.getByText('How it ends')).toBeVisible();
  await expect(panel.getByText('Removed or countered by')).toBeVisible();
  await expect(panel.getByText('Caused by')).toBeVisible();
  await panel.getByRole('button', { name: 'Lesser Restoration' }).click();
  await expect(page).toHaveURL(/entry=spell\.lesser-restoration/);
  await noOverflow(page);
});
