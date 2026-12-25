import { test, expect } from './fixtures';

test.describe('Visual regression game', { tag: '@lab' }, () => {
  test('all 4 differences can be found and the fixed build matches', async ({ portfolio }) => {
    const { page } = portfolio;
    const game = page.locator('#visual-game');
    await expect(game.locator('#vrP')).not.toHaveText(/^0 px/);

    // The differences are random, so press each of the 8 areas until all 4 are found.
    const areas = game.locator('#vrH button');
    await expect(areas).toHaveCount(8);
    for (let i = 0; i < 8 && (await game.locator('#vrN').textContent()) !== '4 / 4'; i++) await areas.nth(i).press('Enter');
    await expect(game.locator('#vrN')).toHaveText('4 / 4');
    expect(Number(await game.locator('#vrW').textContent())).toBeLessThanOrEqual(4);

    await game.getByRole('button', { name: 'Düzeltip tekrar test et' }).click();
    await expect(game.getByRole('status').last()).toContainText('Tekrar test geçti');
    await expect(game.locator('#vrP')).toHaveText(/^0 px/);
  });

  test('every round changes some pixels', async ({ portfolio }) => {
    const { page } = portfolio;
    for (let round = 0; round < 6; round++) {
      await page.locator('#vrX').click();
      const pixels = Number((await page.locator('#vrP').textContent())!.split(' px')[0].replace(/\D/g, ''));
      expect(pixels).toBeGreaterThan(500);
    }
  });

  test('dragging the divider does not count as a click', async ({ portfolio }) => {
    const { page } = portfolio;
    const screen = page.locator('#vrS');
    await screen.scrollIntoViewIfNeeded();
    const box = (await screen.boundingBox())!;
    await page.mouse.move(box.x + box.width / 2, box.y + box.height * 0.45);
    await page.mouse.down();
    await page.mouse.move(box.x + box.width * 0.2, box.y + box.height * 0.45, { steps: 6 });
    await page.mouse.up();
    expect(Number(await page.locator('#vrR').inputValue())).toBeLessThan(30);
    await expect(page.locator('#vrN')).toHaveText('0 / 4');
    await expect(page.locator('#vrW')).toHaveText('0');
  });
});
