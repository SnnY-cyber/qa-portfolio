import { test, expect } from './fixtures';

for (const language of ['tr', 'en'] as const) {
  test.describe(`Links, ${language}`, { tag: '@links' }, () => {
    test.use({ language });

    test('every in-page link leads to a section', async ({ portfolio }) => {
      const broken = await portfolio.page.locator('a[href^="#"]').evaluateAll((links) =>
        links.map((link) => link.getAttribute('href')!.slice(1)).filter((id) => !document.getElementById(id)));
      expect(broken).toEqual([]);
    });

    test('the CV button opens a PDF in the same language', async ({ portfolio }) => {
      const cv = portfolio.page.getByRole('banner').getByRole('link', { name: 'CV', exact: true });
      const file = `cv/Bugra_Coskuntuna_CV_${language.toUpperCase()}.pdf`;
      await expect(cv).toHaveAttribute('href', file);
      const response = await portfolio.page.request.get(file);
      expect(response.status()).toBe(200);
      expect((await response.body()).subarray(0, 5).toString()).toBe('%PDF-');
    });
  });
}

// LinkedIn answers robots with an error, so only the GitHub links are opened.
test('every GitHub link opens', { tag: '@links' }, async ({ portfolio }, testInfo) => {
  test.skip(!process.env.CI || testInfo.project.name !== 'desktop', 'Runs once, in CI');
  const urls = await portfolio.page.locator('a[href^="https://github.com"]').evaluateAll((links) => [...new Set(links.map((link) => (link as HTMLAnchorElement).href))]);
  expect(urls.length).toBeGreaterThan(5);
  for (const url of urls) {
    const { status } = await fetch(url);
    expect.soft(status, url).toBeLessThan(400);
  }
});
