import AxeBuilder from '@axe-core/playwright';
import { test, expect } from './fixtures';

const projects = ['bdd', 'actual-budget', 'order-api', 'site-tests', 'mobile', 'selenium', 'jmeter', 'web-api'];

test.describe('Projects', { tag: '@smoke' }, () => {
  test('one project is open at a time and every window tab has content', async ({ portfolio }) => {
    const { page } = portfolio;
    for (const id of projects) {
      await page.locator(`#pjL [data-k="${id}"]`).click();
      await expect(page.locator('.pj:visible')).toHaveCount(1);
      const tabs = page.locator(`#${id} .win .seg button`);
      for (let i = 0; i < (await tabs.count()); i++) {
        await tabs.nth(i).click();
        await expect(page.locator(`#${id} .wp:visible`)).toHaveCount(1);
        await expect(page.locator(`#${id} .wp:visible`)).not.toBeEmpty();
      }
    }
  });

  test('test results and run history come from the last reports', async ({ portfolio }) => {
    for (const [id, results, history] of [['bdd', '#wBdd', '#rBdd'], ['site-tests', '#wSite', '#rSite']]) {
      await expect(portfolio.page.locator(results)).toContainText(/\d+ test geçti|testin \d+ tanesi kaldı/);
      await portfolio.page.locator(`#pjL [data-k="${id}"]`).click();
      await portfolio.page.locator(`#${id} .win .seg button`).last().click();
      await expect(portfolio.page.locator(`${history} li`).first()).toBeVisible();
    }
  });

  test('a link to a project opens it', async ({ portfolio }) => {
    const { page } = portfolio;
    await page.evaluate(() => { location.hash = '#site-tests'; });
    await expect(page.locator('#site-tests')).toBeInViewport();
    await expect(page.locator('#bdd')).toBeHidden();
  });

  for (const theme of ['dark', 'light'] as const) {
    test(`windows follow the ${theme} theme and are accessible`, async ({ portfolio }) => {
      const { page } = portfolio;
      await page.evaluate((value) => { document.documentElement.dataset.theme = value; }, theme);
      for (const id of projects) {
        await page.locator(`#pjL [data-k="${id}"]`).click();
        const red = await page.locator(`#${id} .win`).evaluate((el) => Number(getComputedStyle(el).backgroundColor.match(/\d+/)![0]));
        if (theme === 'dark') expect(red).toBeLessThan(60);
        else expect(red).toBeGreaterThan(200);
        const { violations } = await new AxeBuilder({ page }).include('#projects').withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze();
        expect(violations.map((v) => `${id}: ${v.id}`)).toEqual([]);
      }
    });
  }
});
