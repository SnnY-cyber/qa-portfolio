import { readFileSync } from 'node:fs';
import { test, expect } from '@playwright/test';

const site = 'https://www.bugracoskuntuna.com/';

// Opens index.html under the site's own address. The counter's script is replaced, so nothing is really counted.
for (const visitor of [true, false]) {
  test(`the visitor counter ${visitor ? 'loads for a visitor' : 'skips automated browsers'}`, async ({ page }) => {
    let loads = 0;
    await page.route(`${site}**`, (route) =>
      route.request().url() === site ? route.fulfill({ contentType: 'text/html', body: readFileSync('index.html', 'utf8') }) : route.abort());
    await page.route('https://gc.zgo.at/count.js', (route) => {
      loads++;
      return route.fulfill({ contentType: 'text/javascript', body: '' });
    });
    if (visitor) await page.addInitScript(() => Object.defineProperty(Navigator.prototype, 'webdriver', { get: () => false }));

    await page.goto(site);

    const counter = page.locator('script[data-goatcounter]');
    await expect(counter).toHaveCount(visitor ? 1 : 0);
    if (visitor) await expect(counter).toHaveAttribute('data-goatcounter', 'https://snny.goatcounter.com/count');
    expect(loads).toBe(visitor ? 1 : 0);
  });
}
