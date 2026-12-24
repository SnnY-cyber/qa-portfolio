import { test, expect } from './fixtures';

test.describe('Pixel karakter', () => {
  test('sürüklenince tutulduğu yere gidiyor, bırakınca yere düşüyor', async ({ portfolio }) => {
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

    await page.waitForTimeout(150); // fırlatmadan, durup bırak
    await page.mouse.up();
    await expect(character).not.toHaveClass(/held|fall/);
    const landed = (await character.boundingBox())!;
    expect(Math.abs(landed.y - start.y)).toBeLessThan(3);
    expect(landed.x).toBeLessThan(start.x - 150);
    await expect(page.getByRole('dialog', { name: 'QA rehberi' }), 'Sürüklemek rehberi açmamalı').toBeHidden();

    await page.reload();
    await expect.poll(async () => Math.abs((await character.boundingBox())!.x - landed.x), { message: 'Yeri hatırlanmalı' }).toBeLessThan(3);
  });

  test('klavyeyle yürüyor', async ({ portfolio }) => {
    const character = portfolio.page.getByRole('button', { name: 'QA rehberini aç' });
    const start = (await character.boundingBox())!;
    await character.focus();
    await portfolio.page.keyboard.press('ArrowLeft');
    await portfolio.page.keyboard.press('ArrowLeft');
    await expect.poll(async () => Math.round(start.x - (await character.boundingBox())!.x)).toBe(48);
  });

  test('sola taşınınca rehber ekranın içinde açılıyor', async ({ portfolio }) => {
    const { page } = portfolio;
    await page.evaluate(() => localStorage.setItem('portfolio-guide-x', '1'));
    await page.reload();
    await page.getByRole('button', { name: 'QA rehberini aç' }).click();
    await expect(page.getByRole('dialog', { name: 'QA rehberi' })).toBeInViewport({ ratio: 1 });
  });
});
