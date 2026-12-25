import { test, expect } from './fixtures';

test('eSIM crash: a restart does not help, clearing the data does', { tag: '@demo' }, async ({ portfolio }) => {
  const demo = portfolio.page.locator('#case-crash');
  const status = demo.getByRole('status');
  const press = (name: string) => demo.getByRole('button', { name }).click();
  await press('Ekranda bekle');
  await expect(status).toContainText('Çöktü');
  const screen = await demo.locator('#crP').boundingBox();
  expect(screen!.width, 'The crashed phone screen should keep its size').toBeGreaterThan(100);
  await press('Kapatıp aç');
  await expect(status).toContainText('Yine çökme ekranı');
  await press('Verileri sıfırla');
  await expect(status).toContainText('tekrar açıldı');
  await press('Ekranda bekle');
  await expect(status).toContainText('Çöktü');
  await press('Silip yeniden yükle');
  await expect(demo.locator('#crL li')).toContainText([/^Olmadı/, /^Kurtardı/, /^Kurtardı/]);
  await expect(status).toContainText('telefondaki verisini siliyor');

  await press('Arkada ne oldu');
  await press('Deeplink');
  await expect(demo.locator('#crD')).toContainText('tekrar uygulamaya döndürüyor');
});

test('load test: the limit is broken at 150 users', { tag: '@demo' }, async ({ portfolio }) => {
  const demo = portfolio.page.locator('#case-load');
  const slider = demo.getByRole('slider');
  await slider.fill('2');
  await expect(demo.locator('#ldU')).toHaveText('100');
  await expect(demo.locator('#ldT')).not.toHaveClass(/bad/);
  await slider.fill('3');
  await expect(demo.locator('#ldU')).toHaveText('150');
  await expect(demo.locator('#ldT')).toHaveClass(/bad/);
  await demo.getByRole('button', { name: 'Yükü artır' }).click();
  await expect(demo.locator('#ldU')).toHaveText('300', { timeout: 12_000 });
  await expect(demo.locator('#ldE')).toHaveText('%48,2');
});

test('demo store: the five users add up to 13 bugs', { tag: '@demo' }, async ({ portfolio }) => {
  const demo = portfolio.page.locator('#case-users');
  let bugs = 0;
  for (const user of await demo.locator('#usSeg button').all()) {
    await user.click();
    await expect(demo.locator('#usL li')).toHaveCount(7);
    bugs += await demo.locator('#usL .bad').count();
  }
  expect(bugs).toBe(13);
});

test('demo store: turning the Chrome warning off removes 6 false alarms', { tag: '@demo' }, async ({ portfolio }) => {
  const demo = portfolio.page.locator('#case-popup');
  await demo.getByRole('button', { name: 'Açık' }).click();
  await expect(demo.locator('#ppN .f')).toHaveCount(6);
  await demo.getByRole('button', { name: 'Kapalı' }).click();
  await expect(demo.locator('#ppN .f')).toHaveCount(0);
  await expect(demo.locator('#ppN .r')).toHaveCount(13);
});

test('screenshots: an unmasked cart count is a false alarm', { tag: '@demo' }, async ({ portfolio }) => {
  const demo = portfolio.page.locator('#case-visual');
  await demo.getByRole('button', { name: 'Maskesiz' }).click();
  await expect(demo.locator('#vsSay')).toContainText('yanlış alarm');
  await demo.getByRole('button', { name: 'Maskeli' }).click();
  await expect(demo.locator('#vsSay')).toContainText('Geçti');
});

test('guide: tests the page and closes with Escape', { tag: '@demo' }, async ({ portfolio }) => {
  await portfolio.page.getByRole('button', { name: 'QA rehberini aç' }).click();
  const guide = portfolio.page.getByRole('dialog', { name: 'QA rehberi' });
  await guide.getByRole('button', { name: 'Bu sayfayı test et' }).click();
  await expect(guide).toContainText('6 kontrol çalıştırdım, 6 tanesi geçti');
  await portfolio.page.keyboard.press('Escape');
  await expect(guide).toBeHidden();
});

test('game: can be played and closed with the keyboard', { tag: '@demo' }, async ({ portfolio }) => {
  const { page } = portfolio;
  await page.getByRole('button', { name: 'Oyna: hata kodlarını yakala' }).click();
  await expect(page.locator('#hud')).toBeVisible();
  await expect(page.locator('#cv')).toBeFocused();
  // The codes are random. Hitting every one of them has to score sooner or later.
  await expect(async () => {
    await page.keyboard.press('ArrowRight');
    await page.keyboard.press('Space');
    expect(Number(await page.locator('#hS').textContent())).toBeGreaterThan(0);
  }).toPass({ timeout: 25_000, intervals: [150] });
  await page.keyboard.press('Escape');
  await expect(page.locator('#hud')).toBeHidden();
});

test('skills: each one opens its own example and link', { tag: '@demo' }, async ({ portfolio }) => {
  const { page } = portfolio;
  const skills = page.locator('#skL button');
  await expect(skills).toHaveCount(8);
  const seen = new Set<string>();
  for (const skill of await skills.all()) {
    await skill.click();
    await expect(skill).toHaveAttribute('aria-expanded', 'true');
    await expect(page.locator('#skL button[aria-expanded="true"]')).toHaveCount(1);
    seen.add((await page.locator('#skT').textContent())!);
    const target = await page.locator('#skA').getAttribute('href');
    if (target!.startsWith('#')) await expect(page.locator(target!)).toHaveCount(1);
    else expect(target).toMatch(/^https:\/\/github\.com\/SnnY-cyber\//);
  }
  expect(seen.size).toBe(8);
});

for (const [width, height] of [[1366, 640], [1920, 950], [2560, 1300], [390, 800]]) {
  test(`scene: the tower is not cut off at ${width}x${height}`, { tag: '@demo' }, async ({ portfolio }) => {
    const { page } = portfolio;
    await page.setViewportSize({ width, height });
    // The tower top is on row 34 of the scene, 192 units in from the right edge.
    const box = (await page.locator('#cv').boundingBox())!;
    const unit = Math.max(box.height / 236, box.width / 1040);
    expect(box.height - (236 - 34) * unit).toBeGreaterThanOrEqual(0);
    expect(box.width).toBeGreaterThan(192 * unit);
  });
}
