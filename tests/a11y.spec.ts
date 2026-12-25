import AxeBuilder from '@axe-core/playwright';
import { test, expect } from './fixtures';

const standards = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];

for (const language of ['tr', 'en'] as const) {
  test.describe(`Accessibility, ${language}`, { tag: '@a11y' }, () => {
    test.use({ language });
    for (const theme of ['dark', 'light']) {
      test(`${theme} theme has no WCAG 2.2 AA violations`, async ({ portfolio }) => {
        await portfolio.reloadWith({ theme, motion: 'off' });
        await expect(portfolio.page.locator('html')).toHaveAttribute('data-theme', theme);
        const { violations } = await new AxeBuilder({ page: portfolio.page }).withTags(standards).analyze();
        expect(violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`)).toEqual([]);
      });
    }
  });
}

test('the 404 page has no WCAG 2.2 AA violations', { tag: '@a11y' }, async ({ page }) => {
  await page.goto('./404.html');
  const { violations } = await new AxeBuilder({ page }).withTags(standards).analyze();
  expect(violations.map((v) => v.id)).toEqual([]);
});
