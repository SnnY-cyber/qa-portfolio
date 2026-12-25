import { test, expect } from './fixtures';

const sections = ['experience', 'cases', 'skills', 'projects', 'lab', 'contact'];

for (const language of ['tr', 'en'] as const) {
  test.describe(`Page, ${language}`, { tag: '@smoke' }, () => {
    test.use({ language });

    test('opens in its own language', async ({ portfolio }) => {
      await expect(portfolio.page.locator('html')).toHaveAttribute('lang', language);
      await expect(portfolio.page.getByRole('heading', { level: 2 }).first()).toHaveText(language === 'tr' ? /Deneyim/ : /Experience/);
    });

    test('does not scroll sideways', async ({ portfolio }) => {
      const overflow = await portfolio.page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      expect(overflow).toBeLessThanOrEqual(0);
    });
  });
}

test('sections and menu are in the same order', { tag: '@smoke' }, async ({ portfolio }) => {
  const { page } = portfolio;
  const tops = await page.evaluate((ids) => ids.map((id) => document.getElementById(id)!.getBoundingClientRect().top), sections);
  expect(tops).toEqual([...tops].sort((a, b) => a - b));
  const menu = await page.locator('.top nav a').evaluateAll((links) => links.map((link) => link.getAttribute('href')!.slice(1)));
  expect(menu).toEqual(sections);
});

test('the test results are shown under projects', { tag: '@smoke' }, async ({ portfolio }) => {
  for (const id of ['#wBdd', '#wSite']) await expect(portfolio.page.locator(id)).toContainText(/\d+ test geçti|testin \d+ tanesi kaldı/);
  await expect(portfolio.page.locator('#wRuns li').first()).toBeVisible();
});

test('the link preview image has the right size', { tag: '@smoke' }, async ({ portfolio }) => {
  const { page } = portfolio;
  await expect(page.locator('meta[property="og:image"]')).toHaveAttribute('content', /\/qa-portfolio\/og\.png$/);
  const png = await (await page.request.get('og.png')).body();
  expect([png.readUInt32BE(16), png.readUInt32BE(20)]).toEqual([1200, 627]);
});

test('a missing page answers 404 and links home', { tag: '@smoke' }, async ({ page }) => {
  // The local server has no custom 404, so the page itself is opened there.
  const response = await page.goto(process.env.SITE_URL ? './no-such-page' : './404.html');
  if (process.env.SITE_URL) expect(response!.status()).toBe(404);
  await expect(page.getByRole('heading', { name: '404' })).toBeVisible();
  await expect(page.getByRole('link')).toHaveAttribute('href', '/qa-portfolio/');
});
