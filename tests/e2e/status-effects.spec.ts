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

test('spell card: tap an underlined effect, read it, close back to the spell', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('omnidnd.sample', '1'));
  await page.goto('/characters/the-fool/spells');
  await page
    .getByRole('main')
    .getByRole('button', { name: /^Faerie Fire/ })
    .click();
  const link = page.locator('button[data-status="status.invisible"]');
  await expect(link).toBeVisible();
  await expect(link).toHaveCSS('text-decoration-line', 'underline');
  await link.click();
  const sheet = page.getByRole('dialog', { name: 'Invisible', exact: true });
  await expect(sheet.getByText('How it ends')).toBeVisible();
  await expect(sheet.getByRole('link', { name: 'Open in Compendium' })).toBeVisible();
  await noOverflow(page);
  await sheet.getByRole('button', { name: 'Close', exact: true }).click();
  await expect(sheet).toHaveCount(0);
  await expect(link).toBeVisible();
});

test('home: a listed condition opens its page', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('omnidnd.sample', '1'));
  await page.goto('/characters/the-fool');
  await page
    .getByRole('main')
    .getByRole('button', { name: 'Edit conditions', exact: true })
    .click();
  await page.getByRole('checkbox', { name: 'stunned', exact: true }).check();
  await page.keyboard.press('Escape');
  await page
    .getByRole('region', { name: 'Conditions', exact: true })
    .locator('button[data-status="status.stunned"]')
    .click();
  const sheet = page.getByRole('dialog', { name: 'Stunned', exact: true });
  await expect(sheet.getByText('How it ends')).toBeVisible();
  await sheet.getByRole('link', { name: 'Open in Compendium' }).click();
  await expect(page).toHaveURL(/compendium\?kind=conditions&entry=status\.stunned/);
});
