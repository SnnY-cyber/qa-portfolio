import { expect, type Locator, type Page } from '@playwright/test';

export class PortfolioPage {
  readonly form: Locator;
  readonly phone: Locator;
  readonly amount: Locator;
  readonly promo: Locator;
  readonly terms: Locator;
  readonly total: Locator;
  readonly result: Locator;
  readonly bugCount: Locator;
  readonly bugList: Locator;

  constructor(readonly page: Page) {
    this.form = page.locator('#form');
    this.phone = page.getByLabel('Cep telefonu');
    this.amount = page.getByLabel('Tutar (TL)');
    this.promo = page.getByLabel('Kampanya kodu');
    this.terms = page.getByLabel('Koşulları kabul ediyorum');
    this.total = page.locator('#tot');
    this.result = this.form.getByRole('status').last();
    this.bugCount = page.locator('#cnt');
    this.bugList = page.locator('#bugs');
  }

  async open(language: 'tr' | 'en' = 'tr') {
    await this.page.goto('./');
    await expect(this.page.getByRole('heading', { level: 1 })).toHaveText('QA Engineer');
    if (language === 'en') await this.switchToEnglish();
  }

  /** Saves a preference the way the page does and loads the page again. */
  async reloadWith(preferences: Record<string, string>) {
    await this.page.evaluate((values) => Object.entries(values).forEach(([key, value]) => localStorage.setItem(`portfolio-${key}`, value)), preferences);
    await this.page.reload();
  }

  async fillTopUp({ phone = '5550000000', amount = '100', terms = true } = {}) {
    await this.phone.fill(phone);
    await this.amount.fill(amount);
    await this.terms.setChecked(terms);
  }

  async submit() {
    await this.form.getByRole('button', { name: 'Yükle' }).click();
  }

  async applyPromo(code = 'QA10') {
    await this.promo.fill(code);
    await this.form.getByRole('button', { name: 'Uygula' }).click();
  }

  async expectOnlyBug(title: string) {
    await expect(this.bugCount).toHaveText('1 / 6');
    await expect(this.bugList).toContainText(title);
  }

  async switchToEnglish() {
    await this.page.getByRole('button', { name: 'Switch to English' }).click();
  }
}
