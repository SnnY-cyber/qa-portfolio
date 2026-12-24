import { test, expect } from './fixtures';

test.describe('Hata avı', () => {
  test('doğru girişte hata sayılmıyor', async ({ portfolio }) => {
    await portfolio.fillTopUp();
    await portfolio.submit();
    await expect(portfolio.result).toHaveText('Yükleme tamamlandı: 100 TL');
    await expect(portfolio.bugCount).toHaveText('0 / 6');
  });

  test('kodu bir kez uygulamak hata sayılmıyor', async ({ portfolio }) => {
    await portfolio.fillTopUp();
    await portfolio.applyPromo();
    await expect(portfolio.total).toHaveText('90 TL');
    await expect(portfolio.bugCount).toHaveText('0 / 6');
  });

  for (const amount of ['19', '501']) {
    test(`${amount} TL haklı olarak reddediliyor`, async ({ portfolio }) => {
      await portfolio.fillTopUp({ amount });
      await portfolio.submit();
      await expect(portfolio.result).toContainText('Tutar 20 ile 500 TL arasında olmalı');
      await expect(portfolio.bugCount).toHaveText('0 / 6');
    });
  }

  test('eksik haneli numara', async ({ portfolio }) => {
    await portfolio.fillTopUp({ phone: '555' });
    await portfolio.submit();
    await portfolio.expectOnlyBug('Eksik haneli numara kabul ediliyor');
  });

  test('boşluklu numara', async ({ portfolio }) => {
    await portfolio.fillTopUp({ phone: '555 000 00 00' });
    await portfolio.submit();
    await portfolio.expectOnlyBug('Boşluklu numara reddediliyor');
  });

  test('500 TL sınırı', async ({ portfolio }) => {
    await portfolio.fillTopUp({ amount: '500' });
    await portfolio.submit();
    await portfolio.expectOnlyBug('Üst sınır olan 500 TL reddediliyor');
  });

  test('kampanya kodu iki kez', async ({ portfolio }) => {
    await portfolio.fillTopUp();
    await portfolio.applyPromo();
    await portfolio.applyPromo();
    await expect(portfolio.total).toHaveText('81 TL');
    await portfolio.expectOnlyBug('Kampanya kodu üst üste uygulanıyor');
  });

  test('koddan sonra değişen tutar', async ({ portfolio }) => {
    await portfolio.fillTopUp();
    await portfolio.applyPromo();
    await portfolio.amount.fill('300');
    await expect(portfolio.total).toHaveText('90 TL');
    await portfolio.expectOnlyBug('Tutar değişince toplam güncellenmiyor');
  });

  test('onaylanmayan koşullar', async ({ portfolio }) => {
    await portfolio.fillTopUp({ terms: false });
    await portfolio.submit();
    await portfolio.expectOnlyBug('Koşullar onaylanmadan yükleme yapılıyor');
  });
});
