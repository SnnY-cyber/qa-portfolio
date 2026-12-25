import { test, expect } from './fixtures';

test.describe('Language', { tag: '@language' }, () => {
  test('every text exists in Turkish and in English', async ({ portfolio }) => {
    const texts = (language: string) => portfolio.page.locator(`[data-l="${language}"]`).allTextContents();
    const [turkish, english] = [await texts('tr'), await texts('en')];
    expect(turkish.length).toBeGreaterThan(50);
    expect(english).toHaveLength(turkish.length);
    expect([...turkish, ...english].filter((text) => !text.trim())).toEqual([]);
  });

  test('the choice is remembered after a reload', async ({ portfolio }) => {
    await portfolio.switchToEnglish();
    await portfolio.page.reload();
    await expect(portfolio.page.locator('html')).toHaveAttribute('lang', 'en');
    await expect(portfolio.page.getByRole('heading', { name: 'Bug hunt', exact: true })).toBeVisible();
  });
});
