import { test, expect, type Page } from '@playwright/test';

const home = '/sumatera-barat/';
const publicOrigin = 'http://127.0.0.1:4332';
const entries = [
  ['Jam Gadang', 'tempat/jam-gadang/'],
  ['Danau Maninjau', 'kawasan/danau-maninjau/'],
  ['Pantai Air Manis', 'tempat/pantai-air-manis/'],
] as const;

async function inspect(page: Page, name: string) {
  await page.evaluate(() => document.fonts.ready);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  expect(
    await page.evaluate(() => Array.from(document.images).every((img) => img.naturalWidth > 0)),
  ).toBe(true);
  expect(await page.evaluate(() => document.getAnimations().length)).toBe(0);
  await expect(page.locator('html')).toHaveAttribute('lang', 'id');
  await expect(page.locator('script, astro-island')).toHaveCount(0);
  await page.screenshot({ path: `test-results/${name}.png`, fullPage: true });
}

for (const [width, height] of [
  [360, 800],
  [390, 844],
  [768, 1024],
  [1440, 900],
] as const) {
  test(`static demo navigation at ${width}x${height}`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.goto(home);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Sumatera Barat');
    await expect(page.locator('main li')).toHaveCount(3);
    await expect(page.locator('meta[name=robots]')).toHaveAttribute('content', /noindex/);
    await expect(page.getByText('Demo', { exact: true })).toBeVisible();
    for (const text of [page.getByRole('heading', { level: 1 }), page.locator('.map-note')]) {
      // Visibility checks ignore paint order, so ask which element is actually on top.
      const onTop = await text.evaluate((element) => {
        const box = element.getBoundingClientRect();
        const top = document.elementFromPoint(box.left + 30, box.top + box.height / 2);
        return element.contains(top);
      });
      expect(onTop).toBe(true);
    }
    await inspect(page, 'province-' + width);
    for (const [name, path] of entries) {
      const link = page.getByRole('link', { name: new RegExp(name) });
      await expect(link).toHaveAttribute('href', home + path);
      await link.click();
      await expect(page).toHaveURL(home + path);
      await expect(page.getByRole('heading', { level: 1 })).toHaveText(name);
      await expect(page.getByText('Demo', { exact: true })).toBeVisible();
      await expect(page.getByRole('link', { name: 'Indonesia Travel' })).toBeVisible();
      await expect(page.getByText('Buka rute')).toHaveCount(0);
      if (path.startsWith('kawasan'))
        await expect(page.getByText(/Belum ada tempat/)).toBeVisible();
      await inspect(page, path.split('/')[1] + '-' + width);
      await page.getByRole('link', { name: 'Kembali ke daftar' }).click();
      await expect(page).toHaveURL(home + '#destinasi');
    }
  });
}

test('root, skip link and keyboard navigation work without JavaScript', async ({ page }) => {
  await page.goto('/');
  await expect(page).toHaveURL(home);
  await page.keyboard.press('Tab');
  await expect(page.getByRole('link', { name: 'Lewati ke konten' })).toBeFocused();
  await page.keyboard.press('Enter');
  await page.keyboard.press('Tab');
  const clock = page.getByRole('link', { name: /Jam Gadang/ });
  await expect(clock).toBeFocused();
  await expect(clock).toHaveCSS('outline-style', 'solid');
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(home + entries[0][1]);
  await page.goBack();
  await expect(page).toHaveURL(home + '#utama');
});

// Each layout asks for its own responsive sources, so both must survive without them.
for (const [device, viewport, landing, story] of [
  [
    'phone',
    { width: 390, height: 844 },
    ['cover-phone', 'jam-gadang-tall', 'danau-maninjau-tall', 'pantai-air-manis-tall'],
    'pantai-air-manis-wide',
  ],
  [
    'desktop',
    { width: 1440, height: 900 },
    ['cover-wide', 'jam-gadang-wide', 'danau-maninjau-wide', 'pantai-air-manis-wide'],
    'pantai-air-manis-tall',
  ],
] as const) {
  test.describe(`touch navigation with scripting available on ${device}`, () => {
    test.use({ viewport, hasTouch: true, javaScriptEnabled: true });
    test('native anchors work with missing artwork and no script requests', async ({ page }) => {
      const scripts: string[] = [];
      const blocked: string[] = [];
      page.on('request', (request) => {
        if (request.resourceType() === 'script') scripts.push(request.url());
      });
      await page.route('**/*', (route) => {
        if (route.request().resourceType() !== 'image') return route.continue();
        blocked.push(new URL(route.request().url()).pathname.split('/').pop()!);
        return route.abort('failed');
      });
      const missing = () => blocked.map((file) => file.replace(/-\d+\..*$/, ''));
      await page.goto(home);
      await expect.poll(() => missing().sort()).toEqual([...landing].sort());
      const painted = () =>
        page.evaluate(
          () =>
            Array.from(document.images).filter(
              (img) => !img.currentSrc.startsWith('data:') && img.naturalWidth > 0,
            ).length,
        );
      expect(await painted()).toBe(0);
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
      await page.getByRole('link', { name: 'Destinasi', exact: true }).tap();
      await expect(page).toHaveURL(home + '#destinasi');
      await page.getByRole('link', { name: /Pantai Air Manis/ }).tap();
      await expect(page.getByRole('heading', { level: 1 })).toHaveText('Pantai Air Manis');
      await expect.poll(missing).toContain(story);
      expect(await painted()).toBe(0);
      await page.getByRole('link', { name: 'Singgah', exact: true }).tap();
      await expect(page).toHaveURL(home);
      expect(scripts).toEqual([]);
    });
  });
}

test('the coastal palette reaches text, actions, notices and browser chrome', async ({ page }) => {
  await page.goto(home);
  await expect(page.locator('meta[name=theme-color]')).toHaveAttribute('content', '#faf8f1');
  await expect(page.locator('body')).toHaveCSS('background-color', 'rgb(250, 248, 241)');
  await expect(page.getByRole('heading', { level: 1 })).toHaveCSS('color', 'rgb(25, 63, 56)');
  await expect(page.locator('.caption p').first()).toHaveCSS('color', 'rgb(60, 86, 88)');
  await expect(page.locator('.action').first()).toHaveCSS('color', 'rgb(28, 96, 133)');
  await expect(page.locator('.demo')).toHaveCSS('background-color', 'rgb(227, 238, 230)');
  await page.goto(home + entries[1][1]);
  await expect(page.locator('.members')).toHaveCSS('background-color', 'rgb(227, 238, 230)');
  const back = page.getByRole('link', { name: 'Kembali ke daftar' });
  await back.focus();
  await expect(back).toHaveCSS('outline-color', 'rgb(28, 96, 133)');
});

test('doubled text stays inside a small phone without splitting labels', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  const session = await page.context().newCDPSession(page);
  await session.send('Page.enable');
  await session.send('Page.setFontSizes', { fontSizes: { standard: 32, fixed: 26 } });
  for (const path of [home, home + entries[0][1], home + entries[1][1]]) {
    await page.goto(path);
    expect(await page.evaluate(() => getComputedStyle(document.documentElement).fontSize)).toBe(
      '32px',
    );
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
      true,
    );
    const labels = await page.locator('.kind').evaluateAll((all) =>
      all.map((label) => {
        const box = label.getBoundingClientRect();
        const frame = label.parentElement!.getBoundingClientRect();
        const text = document.createRange();
        text.selectNodeContents(label);
        return text.getClientRects().length === 1 && box.right <= frame.right;
      }),
    );
    expect(labels.every(Boolean)).toBe(true);
  }
});

test('public output has an empty directory and no demo routes', async ({ page, request }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto(publicOrigin + home);
  await expect(page.getByRole('heading', { name: 'Destinasi sedang kami siapkan' })).toBeVisible();
  await expect(page.getByText(/demo/i)).toHaveCount(0);
  await expect(page.locator('main li')).toHaveCount(0);
  await inspect(page, 'public-1440');
  await page.setViewportSize({ width: 390, height: 844 });
  await inspect(page, 'public-390');
  for (const [, path] of entries) {
    expect((await request.get(publicOrigin + home + path)).status()).toBe(404);
  }
});
