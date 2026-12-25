import { test as base, expect } from '@playwright/test';
import { PortfolioPage } from './pages/portfolio.page';

type Options = { language: 'tr' | 'en' };

// Every test opens the page. It fails if the page throws an error or one of its files doesn't load.
export const test = base.extend<Options & { portfolio: PortfolioPage }>({
  language: ['tr', { option: true }],
  portfolio: async ({ page, language }, use) => {
    const problems: string[] = [];
    page.on('pageerror', (error) => problems.push(error.message));
    page.on('console', (message) => {
      if (message.type() === 'error') problems.push(message.text());
    });
    page.on('response', (response) => {
      if (response.status() >= 400) problems.push(`${response.status()} ${response.url()}`);
    });

    const portfolio = new PortfolioPage(page);
    await portfolio.open(language);
    await use(portfolio);

    expect(problems, 'The page should load without errors').toEqual([]);
  },
});

export { expect };
