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

test('her yetkinlik kendi örneğini ve çalışan bir linki açıyor', async ({ portfolio }) => {
  const { page } = portfolio;
  const skills = page.locator('#skL button');
  await expect(skills).toHaveCount(7);
  const seen = new Set<string>();
  for (const skill of await skills.all()) {
    await skill.click();
    await expect(skill).toHaveAttribute('aria-expanded', 'true');
    await expect(page.locator('#skL button[aria-expanded="true"]')).toHaveCount(1);
    seen.add((await page.locator('#skT').textContent())!);
    const target = await page.locator('#skA').getAttribute('href');
    await expect(page.locator(target!)).toHaveCount(1);
  }
  expect(seen.size).toBe(7);
});

for (const [width, height] of [[1366, 640], [1920, 950], [2560, 1300], [390, 800]]) {
  test(`sahne ${width}x${height} ekranı dolduruyor ve Atakule kesilmiyor`, async ({ portfolio }) => {
    const { page } = portfolio;
    await page.setViewportSize({ width, height });
    // Kulenin tepesi sahnenin 34. satırında, sağ kenardan 192 birim içeride.
    const box = (await page.locator('#cv').boundingBox())!;
    const unit = Math.max(box.height / 236, box.width / 1040);
    expect(box.height - (236 - 34) * unit).toBeGreaterThanOrEqual(0);
    expect(box.width).toBeGreaterThan(192 * unit);
  });
}
