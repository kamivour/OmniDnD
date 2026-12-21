import { expect, test, type Page } from './fixtures';

async function saved(page: Page) {
  await expect(page.getByRole('status', { name: 'Save status', exact: true })).toContainText(
    'Saved on this device',
  );
}

test('a campaign house rule lets Inspiration stack up to a cap', async ({ page }, info) => {
  await page.goto('/campaigns/campaign-273/settings');
  await saved(page);
  const rules = page.getByRole('group', { name: 'Optional rules', exact: true });
  await expect(page.getByLabel('Inspiration cap')).toHaveCount(0);
  await rules.getByRole('checkbox', { name: /^Inspiration stacks/ }).check();
  await page.getByLabel('Inspiration cap').fill('3');
  await page.getByRole('button', { name: 'Save', exact: true }).click();
  await expect(page).toHaveURL('/');
  await saved(page);

  await page.goto('/characters/the-fool/sheet');
  await saved(page);
  const counter = page.getByRole('group', { name: 'Inspiration', exact: true });
  const gain = counter.getByRole('button', { name: 'Gain Inspiration' });
  await expect(counter.getByRole('status')).toHaveText('0/3');
  for (let i = 0; i < 3; i++) {
    await gain.click();
    await saved(page);
  }
  await expect(counter.getByRole('status')).toHaveText('3/3');
  await expect(gain).toBeDisabled();
  await page.screenshot({ path: info.outputPath('inspiration-counter.png') });
  await counter.getByRole('button', { name: 'Spend Inspiration' }).click();
  await saved(page);
  await expect(counter.getByRole('status')).toHaveText('2/3');
  await page.getByRole('button', { name: 'Undo last command', exact: true }).click();
  await saved(page);
  await expect(counter.getByRole('status')).toHaveText('3/3');
});
