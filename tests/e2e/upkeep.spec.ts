import { expect, test, type Page } from './fixtures';

const main = (page: Page) => page.getByRole('main');

async function saved(page: Page) {
  await expect(page.getByRole('status', { name: 'Save status', exact: true })).toContainText(
    'Saved on this device',
  );
}

async function noOverflow(page: Page) {
  await expect
    .poll(() =>
      page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      ),
    )
    .toBeLessThanOrEqual(0);
}

test('a recurring cost is due on Home and To do; Pay and Skip are logged and undoable', async ({
  page,
}, info) => {
  await page.goto('/characters/the-fool/inventory');
  await saved(page);
  const costs = main(page).getByRole('region', { name: 'Recurring costs', exact: true });
  await costs.getByRole('button', { name: 'Add cost', exact: true }).click();
  await costs.getByLabel('Name', { exact: true }).fill('Guild dues');
  await costs.getByLabel('Cost', { exact: true }).fill('5');
  await costs.getByLabel('Every', { exact: true }).selectOption('month');
  await costs.getByRole('button', { name: 'Add cost', exact: true }).click();
  await saved(page);
  await expect(costs).toContainText('5 gp a month · due now');
  await noOverflow(page);
  await costs.screenshot({ path: info.outputPath('recurring-costs.png') });

  await page.goto('/characters/the-fool');
  await saved(page);
  const due = main(page).getByRole('region', { name: 'Costs due', exact: true });
  await expect(due).toContainText('Guild dues');
  await expect(due).toContainText('Due: 5 gp');
  await due.getByRole('button', { name: 'Pay Guild dues', exact: true }).click();
  await saved(page);
  await expect(due).toHaveCount(0);
  await expect(main(page)).toContainText('Paid Guild dues: 5 gp (49 → 44)');

  await page.getByRole('button', { name: 'Undo last command', exact: true }).click();
  await saved(page);
  await expect(due).toBeVisible();

  await page.goto('/characters/the-fool/todo');
  await saved(page);
  const todoDue = main(page).getByRole('region', { name: 'Costs due', exact: true });
  await todoDue.getByRole('button', { name: 'Skip Guild dues', exact: true }).click();
  await saved(page);
  await expect(todoDue).toHaveCount(0);

  await page.goto('/characters/the-fool/inventory');
  await saved(page);
  await expect(costs).toContainText('next due Day 31');
  await expect(main(page).getByRole('region', { name: 'Currency', exact: true })).toContainText(
    '49',
  );
  await noOverflow(page);
});

test('a custom item named like a feature gets a duplicate note', async ({ page }) => {
  await page.goto('/characters/the-fool/inventory');
  await saved(page);
  await main(page).getByRole('button', { name: 'Create item', exact: true }).click();
  const form = page.getByRole('form', { name: 'Create custom item' });
  await form.getByLabel('Name', { exact: true }).fill('Guild Membership');
  await form.getByRole('button', { name: 'Create item', exact: true }).click();
  await expect(form).toBeHidden();
  await saved(page);
  const custom = main(page).getByRole('region', { name: 'Custom items', exact: true });
  await expect(custom).toContainText(
    'Guild Membership shares its name with the Guild Membership feature from the books.',
  );
  await expect(custom).toContainText('Track its 5 gp monthly dues under Recurring costs.');
  await noOverflow(page);
});
