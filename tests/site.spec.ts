import AxeBuilder from '@axe-core/playwright';
import { test, expect } from './fixtures';

test('sayfa içi linkler bir bölüme gidiyor', async ({ portfolio }) => {
  const broken = await portfolio.page.locator('a[href^="#"]').evaluateAll((links) =>
    links.map((link) => link.getAttribute('href')!.slice(1)).filter((id) => !document.getElementById(id)));
  expect(broken).toEqual([]);
});

test('her metnin Türkçesi ve İngilizcesi var', async ({ portfolio }) => {
  const texts = (language: string) => portfolio.page.locator(`[data-l="${language}"]`).allTextContents();
  const [turkish, english] = [await texts('tr'), await texts('en')];
  expect(turkish.length).toBeGreaterThan(50);
  expect(english).toHaveLength(turkish.length);
  expect([...turkish, ...english].filter((text) => !text.trim())).toEqual([]);
});

test('dil seçimi yenileyince hatırlanıyor', async ({ portfolio }) => {
  await portfolio.switchToEnglish();
  await portfolio.page.reload();
  await expect(portfolio.page.locator('html')).toHaveAttribute('lang', 'en');
  await expect(portfolio.page.getByRole('heading', { name: 'Bug hunt', exact: true })).toBeVisible();
});

for (const theme of ['dark', 'light']) {
  test(`erişilebilirlik, ${theme} tema`, async ({ portfolio }) => {
    await portfolio.page.evaluate((value) => {
      localStorage.setItem('portfolio-theme', value);
      localStorage.setItem('portfolio-motion', 'off');
    }, theme);
    await portfolio.page.reload();
    await expect(portfolio.page.locator('html')).toHaveAttribute('data-theme', theme);
    const { violations } = await new AxeBuilder({ page: portfolio.page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze();
    expect(violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`)).toEqual([]);
  });
}

test('sayfa yana taşmıyor', async ({ portfolio }) => {
  const overflow = await portfolio.page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  expect(overflow).toBeLessThanOrEqual(0);
});

test('CV linki her dilde kendi PDF dosyasını açıyor', async ({ portfolio }) => {
  const cv = portfolio.page.getByRole('banner').getByRole('link', { name: 'CV', exact: true });
  const expectPdf = async (file: string) => {
    await expect(cv).toHaveAttribute('href', `cv/${file}`);
    const response = await portfolio.page.request.get(`cv/${file}`);
    expect(response.status()).toBe(200);
    expect((await response.body()).subarray(0, 5).toString()).toBe('%PDF-');
  };
  await expectPdf('Bugra_Coskuntuna_CV_TR.pdf');
  await portfolio.switchToEnglish();
  await expectPdf('Bugra_Coskuntuna_CV_EN.pdf');
});

test('paylaşım görseli yerinde ve doğru boyutta', async ({ portfolio }) => {
  const { page } = portfolio;
  await expect(page.locator('meta[property="og:image"]')).toHaveAttribute('content', /\/qa-portfolio\/og\.png$/);
  const response = await page.request.get('og.png');
  expect(response.status()).toBe(200);
  const png = await response.body();
  expect([png.readUInt32BE(16), png.readUInt32BE(20)]).toEqual([1200, 627]);
});
