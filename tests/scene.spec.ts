import { test, expect } from './fixtures';

/** Atakule in the units the scene is drawn in: the main view is 480 wide and 236 high. */
const lights = { x: 284, y: 74, width: 44, height: 20 };

test.describe('Hero scene', { tag: '@regression' }, () => {
  test('clicking Atakule recolours its lights and nothing else', async ({ portfolio }) => {
    const { page } = portfolio;
    const canvas = page.locator('#cv');
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.reload();
    await canvas.scrollIntoViewIfNeeded();

    const read = () => canvas.evaluate((element, area) => {
      const cv = element as HTMLCanvasElement;
      const box = cv.getBoundingClientRect();
      const scale = Math.max(box.height / 236, box.width / 1040);
      const left = 480 - box.width / scale;
      const top = 236 - box.height / scale;
      const ratio = cv.width / box.width;
      const at = (value: number) => Math.round(value * scale * ratio);
      const { data } = cv.getContext('2d')!.getImageData(at(area.x - left), at(area.y - top), at(area.width), at(area.height));
      const colours: string[] = [];
      for (let i = 0; i < data.length; i += 4) colours.push(`${data[i]},${data[i + 1]},${data[i + 2]}`);
      return { colours, click: { x: (area.x + area.width / 2 - left) * scale, y: (area.y + area.height / 2 - top) * scale } };
    }, lights);

    const yellow = '255,210,63';
    await expect.poll(async () => (await read()).colours.includes(yellow)).toBe(true);
    const before = await read();

    for (const colour of ['105,219,171', '255,122,200', '127,212,255']) {
      await canvas.click({ position: before.click });
      await expect.poll(async () => (await read()).colours.includes(colour)).toBe(true);
      const after = (await read()).colours;
      const missed = before.colours.filter((old, i) => old === yellow && after[i] !== colour).length;
      const spilled = before.colours.filter((old, i) => old !== yellow && after[i] !== old).length;
      expect({ missed, spilled }, `lights in ${colour}`).toEqual({ missed: 0, spilled: 0 });
    }

    await canvas.click({ position: before.click });
    await expect.poll(async () => (await read()).colours).toEqual(before.colours);
  });
});
