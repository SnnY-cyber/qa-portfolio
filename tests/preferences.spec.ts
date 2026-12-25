import { test, expect } from './fixtures';

test.describe('Preferences', { tag: '@preferences' }, () => {
  test('a chosen theme survives a reload', async ({ portfolio }) => {
    const html = portfolio.page.locator('html');
    await expect(html).toHaveAttribute('data-theme', 'dark');
    await portfolio.page.getByRole('button', { name: 'Temayı değiştir' }).click();
    await expect(html).toHaveAttribute('data-theme', 'light');
    await portfolio.page.reload();
    await expect(html).toHaveAttribute('data-theme', 'light');
  });

  test('animations can be turned off and stay off', async ({ portfolio }) => {
    await portfolio.page.getByRole('button', { name: 'Animasyonları durdur' }).click();
    await portfolio.page.reload();
    await expect(portfolio.page.getByRole('button', { name: 'Animasyonları başlat' })).toBeVisible();
    await expect(portfolio.page.locator('html')).toHaveClass(/calm/);
  });

  test('the system setting for reduced motion is respected', async ({ portfolio }) => {
    await portfolio.page.emulateMedia({ reducedMotion: 'reduce' });
    await portfolio.page.reload();
    await expect(portfolio.page.locator('html')).toHaveClass(/calm/);
  });
});
