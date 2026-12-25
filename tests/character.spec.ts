import { test, expect } from './fixtures';

test.describe('Pixel character', { tag: '@guide' }, () => {
  test('can be dragged, falls when dropped and stays there after a reload', async ({ portfolio }) => {
    const { page } = portfolio;
    const character = page.getByRole('button', { name: 'QA rehberini aç' });
    const start = (await character.boundingBox())!;
    const [x, y] = [start.x + start.width / 2, start.y + 20];

    await page.mouse.move(x, y);
    await page.mouse.down();
    await page.mouse.move(x - 180, y - 250, { steps: 12 });
    await expect(character).toHaveClass(/held/);
    const held = (await character.boundingBox())!;
    expect(held.x).toBeLessThan(start.x - 150);
    expect(held.y).toBeLessThan(start.y - 200);

    await page.waitForTimeout(150); // stop before letting go, so it is not thrown
    await page.mouse.up();
    await expect(character).not.toHaveClass(/held|fall/);
    const landed = (await character.boundingBox())!;
    expect(Math.abs(landed.y - start.y)).toBeLessThan(3);
    expect(landed.x).toBeLessThan(start.x - 150);
    await expect(page.getByRole('dialog', { name: 'QA rehberi' }), 'Dragging should not open the guide').toBeHidden();

    await page.reload();
    await expect.poll(async () => Math.abs((await character.boundingBox())!.x - landed.x), { message: 'Its place should be remembered' }).toBeLessThan(3);
  });

  test('walks with the arrow keys', async ({ portfolio }) => {
    const character = portfolio.page.getByRole('button', { name: 'QA rehberini aç' });
    const start = (await character.boundingBox())!;
    await character.focus();
    await portfolio.page.keyboard.press('ArrowLeft');
    await portfolio.page.keyboard.press('ArrowLeft');
    await expect.poll(async () => Math.round(start.x - (await character.boundingBox())!.x)).toBe(48);
  });

  test('opens its panel inside the screen from the far left', async ({ portfolio }) => {
    const { page } = portfolio;
    await page.evaluate(() => localStorage.setItem('portfolio-guide-x', '1'));
    await page.reload();
    await page.getByRole('button', { name: 'QA rehberini aç' }).click();
    await expect(page.getByRole('dialog', { name: 'QA rehberi' })).toBeInViewport({ ratio: 1 });
  });
});
