import { readFile } from 'node:fs/promises';
import seed from '../../data/characters/the-fool.json' with { type: 'json' };
import { ExportFileSchema, type ExportFile } from '../../src/engine/schema';
import { expect, test, type Page } from './fixtures';

const main = (page: Page) => page.getByRole('main');

async function saved(page: Page) {
  await expect(page.locator('[role="status"][aria-label="Save status"]')).toContainText(
    'Saved on this device',
  );
}

function fixture(): ExportFile {
  const file = ExportFileSchema.parse(seed);
  file.build.id = 'custom';
  file.build.name = 'custom';
  file.build.items = [{ instanceId: 'pack', itemId: 'item.backpack' }];
  file.live.characterId = 'custom';
  file.live.items = { pack: { qty: 1, equipped: false, attuned: false } };
  file.events = [];
  return file;
}

test('creates a custom weapon that attacks, edits it, and keeps it in the export', async ({
  page,
  isMobile,
}, info) => {
  await page.goto('/settings');
  await saved(page);
  await page.getByLabel('Import character JSON', { exact: true }).setInputFiles({
    name: 'custom.json',
    mimeType: 'application/json',
    buffer: Buffer.from(JSON.stringify(fixture())),
  });
  const importing = page.getByRole('dialog', { name: 'Import character', exact: true });
  await importing.getByRole('button', { name: 'Add character', exact: true }).click();
  await expect(importing).toBeHidden();
  await page.goto('/characters/custom/inventory');
  await saved(page);

  await main(page).getByRole('button', { name: 'Create item', exact: true }).click();
  const form = page.getByRole('form', { name: 'Create custom item' });
  await form.getByLabel('Name', { exact: true }).fill('Moon Blade');
  await form.getByLabel('Type', { exact: true }).selectOption('weapon');
  await form.getByRole('button', { name: 'Create item', exact: true }).click();
  await expect(form).toContainText('Choose which weapon it is based on.');
  await form.getByLabel('Based on', { exact: true }).selectOption({ label: 'Rapier' });
  await form.getByLabel('Rarity', { exact: true }).selectOption('rare');
  await form.getByLabel('Description', { exact: true }).fill('A test blade that glows.');
  await form.getByLabel('Maximum charges', { exact: true }).fill('3');
  await form.getByLabel('Dice', { exact: true }).fill('1d3');
  await expect
    .poll(() =>
      page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      ),
    )
    .toBeLessThanOrEqual(0);
  await page.screenshot({
    path: info.outputPath(`custom-item-form-${isMobile ? 375 : 1440}.png`),
    animations: 'disabled',
  });
  await form.getByRole('button', { name: 'Create item', exact: true }).click();
  await expect(form).toBeHidden();
  await saved(page);

  const blade = main(page).getByRole('article', { name: 'Moon Blade' });
  await expect(blade).toContainText('weapon');
  await blade.getByRole('checkbox', { name: 'Equipped: Moon Blade', exact: true }).check();
  await saved(page);

  await main(page)
    .getByRole('button', { name: 'Edit custom item: Moon Blade', exact: true })
    .click();
  const edit = page.getByRole('form', { name: 'Edit custom item' });
  await edit.getByLabel('Name', { exact: true }).fill('Star Blade');
  await edit.getByRole('button', { name: 'Save item', exact: true }).click();
  await expect(edit).toBeHidden();
  await saved(page);
  await expect(main(page).getByRole('article', { name: 'Star Blade' })).toBeVisible();

  await page.goto('/characters/custom/combat');
  await saved(page);
  await expect(main(page)).toContainText('Star Blade');

  await page.goto('/characters/custom/settings');
  await saved(page);
  const downloading = page.waitForEvent('download');
  await main(page).getByRole('button', { name: 'Export character', exact: true }).click();
  await page.getByRole('button', { name: /^With history/ }).click();
  const exported = ExportFileSchema.parse(
    JSON.parse(await readFile((await (await downloading).path())!, 'utf8')),
  );
  expect(exported.build.customItems).toEqual([
    expect.objectContaining({
      id: 'item.custom.moon-blade',
      name: 'Star Blade',
      baseItemId: 'item.rapier',
      charges: { max: 3, recharge: 'dawn', regain: { dice: '1d3' } },
    }),
  ]);
});

test('a custom item with bonuses changes the sheet while equipped', async ({ page }) => {
  await page.goto('/settings');
  await saved(page);
  await page.getByLabel('Import character JSON', { exact: true }).setInputFiles({
    name: 'custom.json',
    mimeType: 'application/json',
    buffer: Buffer.from(JSON.stringify(fixture())),
  });
  const importing = page.getByRole('dialog', { name: 'Import character', exact: true });
  await importing.getByRole('button', { name: 'Add character', exact: true }).click();
  await expect(importing).toBeHidden();
  await page.goto('/characters/custom/inventory');
  await saved(page);
  const ac = page.getByRole('button', { name: /^AC \d+$/ }).first();
  const before = Number((await ac.innerText()).match(/\d+/)![0]);

  await main(page).getByRole('button', { name: 'Create item', exact: true }).click();
  const form = page.getByRole('form', { name: 'Create custom item' });
  await form.getByLabel('Name', { exact: true }).fill('Ward Ring');
  await form.getByRole('button', { name: 'Add bonus', exact: true }).click();
  await form.getByRole('button', { name: 'Create item', exact: true }).click();
  await expect(form).toContainText('AC: enter a whole number from -10 to 10, not 0.');
  await form.getByLabel('Bonus 1 value', { exact: true }).fill('+2');
  await form.getByRole('button', { name: 'Add bonus', exact: true }).click();
  await form.getByLabel('Bonus 2 type', { exact: true }).selectOption('Resistance');
  await form.getByLabel('Bonus 2 damage type', { exact: true }).selectOption('cold');
  await form.getByRole('button', { name: 'Create item', exact: true }).click();
  await expect(form).toBeHidden();
  await saved(page);

  await expect(ac).toContainText(String(before));
  await main(page).getByRole('checkbox', { name: 'Equipped: Ward Ring', exact: true }).check();
  await expect(ac).toContainText(String(before + 2));
});

test('a magic weapon asks for its base, then attacks while equipped', async ({ page }) => {
  const file = fixture();
  file.build.items.push(
    { instanceId: 'blade', itemId: 'item.weapon-1' },
    { instanceId: 'cloak', itemId: 'item.cloak-of-protection' },
  );
  file.live.items.blade = { qty: 1, equipped: true, attuned: false };
  file.live.items.cloak = { qty: 1, equipped: false, attuned: false };
  await page.goto('/settings');
  await saved(page);
  await page.getByLabel('Import character JSON', { exact: true }).setInputFiles({
    name: 'custom.json',
    mimeType: 'application/json',
    buffer: Buffer.from(JSON.stringify(file)),
  });
  const importing = page.getByRole('dialog', { name: 'Import character', exact: true });
  await importing.getByRole('button', { name: 'Add character', exact: true }).click();
  await expect(importing).toBeHidden();
  await page.goto('/characters/custom/inventory');
  await saved(page);

  const cloak = main(page).getByRole('article').filter({ hasText: 'Cloak of Protection' });
  await expect(cloak).toContainText('+1 AC · +1 saving throws (Needs equip)');
  await cloak.getByRole('checkbox', { name: /^Equipped/ }).check();
  await expect(cloak).toContainText('(Needs attunement)');

  await main(page)
    .getByRole('combobox', { name: /^Base item: / })
    .selectOption('Longsword');
  const blade = main(page).getByRole('article').filter({ hasText: '(Longsword)' });
  await expect(blade).toContainText('+1 attack and damage (Active)');
  await saved(page);
  await page.goto('/characters/custom/combat');
  await expect(main(page)).toContainText('(Longsword)');
});
