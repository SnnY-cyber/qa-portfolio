import { test, expect } from './fixtures';

test.describe('Bug hunt', { tag: '@lab' }, () => {
  test('valid input is not counted as a bug', async ({ portfolio }) => {
    await portfolio.fillTopUp();
    await portfolio.submit();
    await expect(portfolio.result).toHaveText('Yükleme tamamlandı: 100 TL');
    await expect(portfolio.bugCount).toHaveText('0 / 6');
  });

  test('applying the promo code once is not counted as a bug', async ({ portfolio }) => {
    await portfolio.fillTopUp();
    await portfolio.applyPromo();
    await expect(portfolio.total).toHaveText('90 TL');
    await expect(portfolio.bugCount).toHaveText('0 / 6');
  });

  for (const amount of ['19', '501']) {
    test(`boundary value analysis: ${amount} TL is rightly refused`, async ({ portfolio }) => {
      await portfolio.fillTopUp({ amount });
      await portfolio.submit();
      await expect(portfolio.result).toContainText('Tutar 20 ile 500 TL arasında olmalı');
      await expect(portfolio.bugCount).toHaveText('0 / 6');
    });
  }

  test('BUG-1, equivalence partitioning: a number with missing digits is accepted', async ({ portfolio }) => {
    await portfolio.fillTopUp({ phone: '555' });
    await portfolio.submit();
    await portfolio.expectOnlyBug('Eksik haneli numara kabul ediliyor');
  });

  test('BUG-2, equivalence partitioning: a number with spaces is refused', async ({ portfolio }) => {
    await portfolio.fillTopUp({ phone: '555 000 00 00' });
    await portfolio.submit();
    await portfolio.expectOnlyBug('Boşluklu numara reddediliyor');
  });

  test('BUG-3, boundary value analysis: the 500 TL limit is refused', async ({ portfolio }) => {
    await portfolio.fillTopUp({ amount: '500' });
    await portfolio.submit();
    await portfolio.expectOnlyBug('Üst sınır olan 500 TL reddediliyor');
  });

  test('BUG-4, state transition: the promo code can be applied twice', async ({ portfolio }) => {
    await portfolio.fillTopUp();
    await portfolio.applyPromo();
    await portfolio.applyPromo();
    await expect(portfolio.total).toHaveText('81 TL');
    await portfolio.expectOnlyBug('Kampanya kodu üst üste uygulanıyor');
  });

  test('BUG-5, state transition: the total ignores an amount changed after the promo code', async ({ portfolio }) => {
    await portfolio.fillTopUp();
    await portfolio.applyPromo();
    await portfolio.amount.fill('300');
    await expect(portfolio.total).toHaveText('90 TL');
    await portfolio.expectOnlyBug('Tutar değişince toplam güncellenmiyor');
  });

  test('BUG-6, decision table: valid fields are submitted without consent', async ({ portfolio }) => {
    await portfolio.fillTopUp({ terms: false });
    await portfolio.submit();
    await portfolio.expectOnlyBug('Koşullar onaylanmadan yükleme yapılıyor');
  });
});
