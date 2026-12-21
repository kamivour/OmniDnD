import { expect, test, type Page } from './fixtures';

const ID = 'the-fool';
const main = (page: Page) => page.getByRole('main');

async function saved(page: Page) {
  await expect(page.getByRole('status', { name: 'Save status', exact: true })).toContainText(
    'Saved on this device',
  );
}

test('wishlist adds, tags, ticks, edits and removes notes, and Undo restores them', async ({
  page,
  isMobile,
}, info) => {
  await page.goto(`/characters/${ID}`);
  await saved(page);
  if (isMobile) {
    await page.getByRole('button', { name: 'More', exact: true }).click();
    await page
      .getByRole('dialog', { name: 'More', exact: true })
      .getByRole('link', { name: 'Wishlist', exact: true })
      .click();
  } else {
    await page.getByRole('link', { name: 'Wishlist', exact: true }).click();
  }
  await expect(page).toHaveURL(`/characters/${ID}/wishlist`);
  await expect(main(page).getByText(/Nothing here yet/)).toBeVisible();

  await main(page).getByLabel('New note', { exact: true }).fill('Ask the DM about a sea voyage');
  await main(page).getByLabel('Tag', { exact: true }).selectOption('dm');
  await main(page).getByRole('button', { name: 'Add', exact: true }).click();
  await saved(page);
  await main(page).getByLabel('New note', { exact: true }).fill('Cloak of elvenkind');
  await main(page).getByRole('button', { name: 'Add', exact: true }).click();
  await saved(page);

  const list = main(page).getByRole('list', { name: 'Wishlist', exact: true });
  await expect(list.getByRole('listitem')).toHaveCount(2);
  await expect(list).toContainText('For the DM');

  await list.getByRole('checkbox', { name: 'Done: Cloak of elvenkind' }).check();
  await saved(page);
  // Done lines move to the end.
  await expect(list.getByRole('listitem').last()).toContainText('Done');

  await list.getByRole('button', { name: 'Edit Ask the DM about a sea voyage' }).click();
  const sheet = page.getByRole('dialog', { name: 'Edit note', exact: true });
  await sheet.getByLabel('Note', { exact: true }).fill('Ask the DM about a pirate ship');
  await sheet.getByLabel('Tag', { exact: true }).selectOption('goal');
  await sheet.getByRole('button', { name: 'Save note', exact: true }).click();
  await expect(sheet).toBeHidden();
  await expect(list).toContainText('Ask the DM about a pirate ship');
  await expect(list).toContainText('Goal');

  await expect
    .poll(() => page.evaluate(() => document.documentElement.scrollWidth - innerWidth))
    .toBeLessThanOrEqual(0);
  await page.screenshot({ path: info.outputPath(`wishlist-${isMobile ? 375 : 1440}.png`) });

  await list.getByRole('button', { name: 'Remove Ask the DM about a pirate ship' }).click();
  await saved(page);
  await expect(list.getByRole('listitem')).toHaveCount(1);
  await page.getByRole('button', { name: 'Undo last command', exact: true }).click();
  await saved(page);
  await expect(list.getByRole('listitem')).toHaveCount(2);

  // Old Journal plan links arrive here.
  await page.goto(`/characters/${ID}/journal?tab=plans`);
  await expect(page).toHaveURL(`/characters/${ID}/wishlist`);
  await expect(list.getByRole('listitem')).toHaveCount(2);
});
