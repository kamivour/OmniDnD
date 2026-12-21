import { expect, test, type Page } from './fixtures';

const main = (page: Page) => page.getByRole('main');
const hitSheet = (page: Page) => page.getByRole('dialog', { name: 'Took a hit', exact: true });
const editor = (page: Page) => page.getByRole('dialog', { name: 'Add effect', exact: true });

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

test('a typed hit applies recorded resistance and undoes as one entry', async ({ page }, info) => {
  await page.goto('/characters/the-fool');
  await saved(page);
  const effects = main(page).getByRole('region', { name: 'Effects on you', exact: true });
  await effects.getByRole('button', { name: 'Add effect', exact: true }).click();
  await editor(page).getByLabel('Name', { exact: true }).fill('Fire ward');
  await editor(page).getByLabel('Lasts', { exact: true }).selectOption('none');
  await editor(page).locator('summary', { hasText: 'Damage resistance' }).click();
  await editor(page).getByLabel('Fire', { exact: true }).selectOption('resistances');
  await editor(page).getByRole('button', { name: 'Add effect', exact: true }).click();
  await saved(page);

  const opener = main(page).getByRole('button', { name: 'Took a hit', exact: true });
  await opener.click();
  const sheet = hitSheet(page);
  await sheet.getByLabel('Damage 1 amount').fill('9');
  await sheet.getByLabel('Damage 1 type').selectOption('fire');
  await sheet.getByRole('button', { name: 'Add damage type', exact: true }).click();
  await sheet.getByLabel('Damage 2 amount').fill('2');
  await sheet.getByLabel('Damage 2 type').selectOption('slashing');
  await sheet.getByLabel('Source or note').fill('Fire beetle');
  const preview = sheet.getByRole('region', { name: 'Before logging', exact: true });
  await expect(preview).toContainText('9 fire → 4 (halved)');
  await expect(preview).toContainText('HP11 → 5');
  const applies = preview.getByRole('checkbox', {
    name: /^Applies: fire resistance \(Fire ward\)/,
  });
  await expect(applies).toBeChecked();
  await noOverflow(page);
  await page.screenshot({ path: info.outputPath('took-hit.png') });

  // The table rules the ward out for this hit, then back in.
  await applies.uncheck();
  await expect(preview).toContainText('HP11 → 0');
  await applies.check();
  await sheet.getByRole('button', { name: 'Log hit', exact: true }).click();
  await saved(page);
  await expect(sheet).toBeHidden();
  // A sourced hit hands focus to its follow-up.
  await expect(page.getByRole('region', { name: 'Hit follow-ups', exact: true })).toBeFocused();
  await expect(main(page)).toContainText(
    'Took 6 damage (HP 11 → 5); 9 fire → 4 (halved: Fire ward); 2 slashing; from Fire beetle',
  );

  await page.getByRole('button', { name: 'Undo last command', exact: true }).click();
  await saved(page);
  await expect(main(page)).toContainText('Undo: Took 6 damage (HP 11 → 5)');
  await expect(page.getByRole('region', { name: 'Hit follow-ups', exact: true })).toBeHidden();
  await opener.click();
  await hitSheet(page).getByLabel('Damage 1 amount').fill('1');
  await hitSheet(page).getByRole('button', { name: 'Log hit', exact: true }).click();
  await saved(page);
  await expect(opener).toBeFocused();
  await expect(main(page)).toContainText('Took 1 damage (HP 11 → 10); combat started');
  await page.goto('/characters/the-fool/combat');
  await saved(page);
  await expect(
    main(page).getByRole('button', { name: 'Took a hit', exact: true }).filter({ visible: true }),
  ).toHaveCount(1);
  // The hit opened the fight: the usual turn controls are ready.
  await expect(page.getByRole('status', { name: 'Combat status' })).toContainText(
    'Before your first turn',
  );
  await expect(main(page).getByRole('button', { name: 'Start Turn', exact: true })).toBeVisible();
});

test('entering an initiative roll starts combat with the total', async ({ page }) => {
  await page.goto('/characters/the-fool/combat');
  await saved(page);
  const start = main(page).getByRole('form', { name: 'Start combat' });
  await expect(start).toContainText('(+3 added)');
  await start.getByLabel(/^Initiative d20/).fill('25');
  await start.getByRole('button', { name: 'Start combat', exact: true }).click();
  await expect(start.getByRole('alert')).toContainText('Initiative roll is 1–20');
  await start.getByLabel(/^Initiative d20/).fill('14');
  await start.getByRole('button', { name: 'Start combat', exact: true }).click();
  await saved(page);
  const status = page.getByRole('status', { name: 'Combat status' });
  await expect(status).toContainText('Initiative 17 this fight');
  await expect(status).toBeFocused();
  await expect(main(page).getByRole('button', { name: 'Start Turn', exact: true })).toBeVisible();
  await noOverflow(page);
  await page.getByRole('button', { name: 'Undo last command', exact: true }).click();
  await saved(page);
  await expect(status).toContainText('No active combat');
});

test('a hit with a source asks for its condition, even after reload', async ({ page }, info) => {
  await page.goto('/characters/the-fool');
  await saved(page);
  await main(page).getByRole('button', { name: 'Took a hit', exact: true }).click();
  const sheet = hitSheet(page);
  await sheet.getByLabel('Damage 1 amount').fill('4');
  await sheet.getByLabel('Damage 1 type').selectOption('piercing');
  await sheet.getByLabel('Source or note').fill('Giant spider');
  await sheet.getByRole('button', { name: 'Log hit', exact: true }).click();
  await saved(page);
  const followUps = page.getByRole('region', { name: 'Hit follow-ups', exact: true });
  await expect(followUps).toBeFocused();
  await expect(followUps).toContainText('After the hit from Giant spider');

  await page.reload();
  await saved(page);
  await expect(followUps).toContainText('After the hit from Giant spider');
  await expect(followUps.getByRole('button', { name: 'Record condition' })).toBeDisabled();
  await followUps.getByLabel('Condition').selectOption('poisoned');
  await noOverflow(page);
  await page.screenshot({ path: info.outputPath('hit-follow-up.png') });
  await followUps.getByRole('button', { name: 'Record condition' }).click();
  await saved(page);
  await expect(followUps).toBeHidden();
  const conditions = main(page).getByRole('region', { name: 'Conditions', exact: true });
  await expect(conditions).toContainText('poisoned');
  await expect(conditions).toContainText('Effect: Giant spider');
  const effects = main(page).getByRole('region', { name: 'Effects on you', exact: true });
  await expect(effects.getByRole('list', { name: 'What Giant spider changes' })).toContainText(
    'Poisoned:',
  );
  await expect(effects).toContainText('Until removed');
  await effects.getByRole('button', { name: 'End effect: Giant spider' }).click();
  await saved(page);
  await expect(conditions).not.toContainText('poisoned');
  await page.getByRole('button', { name: 'Undo last command', exact: true }).click();
  await saved(page);
  await expect(conditions).toContainText('poisoned');
  await page.goto('/characters/the-fool/combat');
  await saved(page);
  await expect(
    main(page).getByRole('list', { name: 'What Giant spider changes' }).filter({ visible: true }),
  ).toContainText('Poisoned:');
  await page.goto('/characters/the-fool');
  await saved(page);

  await page.getByRole('button', { name: 'Undo last command', exact: true }).click();
  await saved(page);
  await expect(followUps).toBeVisible();
  await followUps.getByRole('button', { name: 'Dismiss', exact: true }).click();
  await saved(page);
  await expect(followUps).toBeHidden();
  await expect(conditions).not.toContainText('poisoned');
});
