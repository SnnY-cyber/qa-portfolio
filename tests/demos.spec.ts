import { test, expect } from './fixtures';

test('çöken uygulama kapatıp açınca düzelmiyor, veri sıfırlanınca düzeliyor', async ({ portfolio }) => {
  const demo = portfolio.page.locator('#case-crash');
  const status = demo.getByRole('status');
  await demo.getByRole('button', { name: 'Sayfada bekle' }).click();
  await expect(status).toContainText('Uygulama çöktü');
  const screen = await demo.locator('#crP').boundingBox();
  expect(screen!.width, 'Çöken telefon ekranı ezilmemeli').toBeGreaterThan(100);
  await demo.getByRole('button', { name: 'Kapatıp aç' }).click();
  await expect(status).toContainText('Yine çökme ekranı');
  await demo.getByRole('button', { name: 'Verileri sıfırla' }).click();
  await expect(status).toContainText('uygulama tekrar açıldı');
});

test('API demosunda id metin olunca ikinci kontrol kalıyor', async ({ portfolio }) => {
  await portfolio.page.getByRole('button', { name: 'id metin olsun' }).click();
  const checks = portfolio.page.locator('#apiList li');
  await expect(checks).toContainText([/^Geçti/, /^Kaldı/, /^Çalışmadı/, /^Çalışmadı/]);
});

test('maskesiz ekran görüntüsü yanlış alarm veriyor', async ({ portfolio }) => {
  const demo = portfolio.page.locator('#case-visual');
  await demo.getByRole('button', { name: 'Maskesiz' }).click();
  await expect(demo.locator('#vsSay')).toContainText('yanlış alarm');
  await demo.getByRole('button', { name: 'Maskeli' }).click();
  await expect(demo.locator('#vsSay')).toContainText('Geçti');
});

test('QA rehberi açılıyor, sayfayı test ediyor ve Escape ile kapanıyor', async ({ portfolio }) => {
  await portfolio.page.getByRole('button', { name: 'QA rehberini aç' }).click();
  const guide = portfolio.page.getByRole('dialog', { name: 'QA rehberi' });
  await guide.getByRole('button', { name: 'Bu sayfayı test et' }).click();
  await expect(guide).toContainText('6 kontrol çalıştırdım, 6 tanesi geçti');
  await portfolio.page.keyboard.press('Escape');
  await expect(guide).toBeHidden();
});

test('oyun klavyeyle oynanıyor ve kapanıyor', async ({ portfolio }) => {
  const { page } = portfolio;
  await page.getByRole('button', { name: 'Oyna: hata kodlarını yakala' }).click();
  await expect(page.locator('#hud')).toBeVisible();
  await expect(page.locator('#cv')).toBeFocused();
  // Kodlar rastgele geliyor. Sırayla hepsini vurunca puan er geç artmalı.
  await expect(async () => {
    await page.keyboard.press('ArrowRight');
    await page.keyboard.press('Space');
    expect(Number(await page.locator('#hS').textContent())).toBeGreaterThan(0);
  }).toPass({ timeout: 25_000, intervals: [150] });
  await page.keyboard.press('Escape');
  await expect(page.locator('#hud')).toBeHidden();
});
