import { test, expect } from './fixtures';

test('phone rack: the bug can be caught and comes back on a visible phone', { tag: '@lab' }, async ({ portfolio }) => {
  const { page } = portfolio;
  const bug = page.getByRole('button', { name: 'Telefondaki böceği yakala' });
  await page.locator('.rack').scrollIntoViewIfNeeded();
  for (let caught = 1; caught <= 3; caught++) {
    await expect(bug).toBeVisible();
    const box = (await bug.boundingBox())!;
    expect(box.x, 'The bug should not move to a phone outside the screen').toBeGreaterThanOrEqual(-4);
    expect(box.x + box.width).toBeLessThanOrEqual(page.viewportSize()!.width + 4);
    await bug.click();
    await expect(page.locator('#rkN')).toContainText(`${caught} böcek yakaladın`);
  }
});
