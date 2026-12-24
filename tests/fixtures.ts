import { test as base, expect } from '@playwright/test';
import { PortfolioPage } from './pages/portfolio.page';

// Her test sayfayı Türkçe açar. Sayfa JavaScript hatası verirse test kalır.
export const test = base.extend<{ portfolio: PortfolioPage }>({
  portfolio: async ({ page }, use) => {
    const errors: string[] = [];
    page.on('pageerror', (error) => errors.push(error.message));
    page.on('console', (message) => {
      if (message.type() === 'error' && !message.location().url.endsWith('/favicon.ico')) errors.push(message.text());
    });

    const portfolio = new PortfolioPage(page);
    await portfolio.open();
    await use(portfolio);

    expect(errors, 'Sayfada JavaScript hatası olmamalı').toEqual([]);
  },
});

export { expect };
