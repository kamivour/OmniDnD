import seed from '../../data/characters/the-fool.json' with { type: 'json' };
import { ExportFileSchema, type CharacterBuild } from '../../src/engine/schema';
import { expect, test, type Page } from './fixtures';

const ID = 'feat-edit-fool';

async function saved(page: Page) {
  await expect(page.locator('[role="status"][aria-label="Save status"]')).toContainText(
    'Saved on this device',
  );
}

async function readBuild(page: Page): Promise<CharacterBuild> {
  return page.evaluate(async (id) => {
    const value = <T>(request: IDBRequest<T>) =>
      new Promise<T>((resolve, reject) => {
        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error);
      });
    const db = await value(indexedDB.open('omnidnd'));
    try {
      const builds = db.transaction('builds', 'readonly').objectStore('builds').get(id);
      return ((await value(builds)) as { data: CharacterBuild }).data;
    } finally {
      db.close();
    }
  }, ID);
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

test('a feat can be added, changed and removed after level-up', async ({ page }) => {
  const file = ExportFileSchema.parse(seed);
  file.build.id = ID;
  file.build.name = 'Feat Fool';
  file.live.characterId = ID;
  file.events = [];
  file.campaign.optionalRules = { ...file.campaign.optionalRules, feats: true };
  await page.goto('/settings');
  await saved(page);
  await page.getByLabel('Import character JSON', { exact: true }).setInputFiles({
    name: `${ID}.json`,
    mimeType: 'application/json',
    buffer: Buffer.from(JSON.stringify(file)),
  });
  await page
    .getByRole('dialog', { name: 'Import character', exact: true })
    .getByRole('button', { name: 'Add character', exact: true })
    .click();
  await saved(page);

  await page.goto(`/characters/${ID}/features`);
  const panel = page.getByRole('region', { name: 'Manage feats', exact: true });
  await panel.getByRole('button', { name: 'Add feat', exact: true }).click();
  await panel.getByLabel('Feat', { exact: true }).selectOption({ label: 'Resilient' });
  await panel.getByLabel('Ability Resilient raises by 1').selectOption('WIS');
  await panel.getByRole('radio', { name: 'Extra feat (race or DM)' }).check();
  await noOverflow(page);
  await page.screenshot({ path: test.info().outputPath('add-feat.png'), fullPage: true });
  await panel.getByRole('button', { name: 'Save feat', exact: true }).click();
  await expect(panel.getByRole('button', { name: 'Remove Resilient', exact: true })).toBeVisible();
  await saved(page);
  const added = await readBuild(page);
  expect(added.featureIds).toContain('feature.feat.resilient');
  expect(added.proficiencies.saves).toContain('WIS');

  await panel.getByRole('button', { name: 'Change Resilient', exact: true }).click();
  await panel.getByLabel('Feat', { exact: true }).selectOption({ label: 'Alert' });
  await panel.getByRole('button', { name: 'Save feat', exact: true }).click();
  await expect(panel.getByRole('button', { name: 'Remove Alert', exact: true })).toBeVisible();
  await saved(page);
  const changed = await readBuild(page);
  expect(changed.featureIds).toContain('feature.feat.alert');
  expect(changed.featureIds).not.toContain('feature.feat.resilient');
  expect(changed.proficiencies.saves).toEqual(file.build.proficiencies.saves);
  expect(changed.abilityScores).toEqual(file.build.abilityScores);

  // The same panel sits in the character editor on the Sheet.
  await page.goto(`/characters/${ID}/sheet`);
  await page.getByRole('button', { name: 'Edit character', exact: true }).first().click();
  await page.locator('summary', { hasText: /^Feats$/ }).click();
  await noOverflow(page);
  await page.screenshot({ path: test.info().outputPath('sheet-feats.png') });
  await page
    .getByRole('region', { name: 'Manage feats', exact: true })
    .getByRole('button', { name: 'Remove Alert', exact: true })
    .click();
  await saved(page);
  await expect.poll(async () => (await readBuild(page)).featureIds).toEqual(file.build.featureIds);
});
