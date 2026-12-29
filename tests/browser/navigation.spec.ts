import { test, expect, type Page } from '@playwright/test';
import { visits } from './visits';

const home = '/sumatera-barat/';
const publicOrigin = 'http://127.0.0.1:4332';
const entries = [
  ['Jam Gadang', 'tempat/jam-gadang/'],
  ['Danau Maninjau', 'kawasan/danau-maninjau/'],
  ['Pantai Air Manis', 'tempat/pantai-air-manis/'],
  ['Istano Basa Pagaruyung', 'tempat/istano-basa-pagaruyung/'],
  ['Kepulauan Mentawai', 'kawasan/mentawai/'],
] as const;
/** Five landmarks and 72 points. */
const total = 77;

async function inspect(page: Page, name: string, scripts = 0) {
  // The address changes before the styles of the next page have arrived.
  await page.waitForLoadState();
  await page.evaluate(() => document.fonts.ready);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  // Without scripts, browsers fetch lazy pictures too, but the load event does not wait for them.
  await expect
    .poll(() =>
      page.evaluate(() => Array.from(document.images).every((img) => img.naturalWidth > 0)),
    )
    .toBe(true);
  expect(await page.evaluate(() => document.getAnimations().length)).toBe(0);
  await expect(page.locator('html')).toHaveAttribute('lang', 'id');
  await expect(page.locator('astro-island')).toHaveCount(scripts);
  if (!scripts) await expect(page.locator('script')).toHaveCount(0);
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
    await expect(page.locator('.places a')).toHaveCount(total);
    await expect(page.locator('meta[name=robots]')).toHaveAttribute('content', /noindex/);
    await expect(page.getByText('Demo', { exact: true })).toBeVisible();
    await expect(page.getByText('Peta ilustrasi · Tidak berskala')).toBeVisible();
    await expect(page.locator('.card')).toHaveCount(0);
    await inspect(page, 'province-' + width, 1);
    // The list is the way in when a landmark lies outside the first view.
    for (const [name, path] of entries) {
      await expect(page.locator('.places a', { hasText: name })).toHaveAttribute(
        'href',
        home + path,
      );
      await page.getByRole('link', { name: 'Daftar', exact: true }).click();
      await page
        .locator('.listing a')
        .filter({ has: page.getByText(name, { exact: true }) })
        .click();
      await expect(page).toHaveURL(home + path);
      await expect(page.getByRole('heading', { level: 1 })).toHaveText(name);
      await expect(page.getByText('Demo', { exact: true })).toBeVisible();
      await expect(page.getByRole('link', { name: 'Indonesia Travel' })).toBeVisible();
      // Directions lead to a reviewed entrance, never into a lake.
      const { route } = visits.get(path.split('/')[1]!)!;
      if (path.startsWith('kawasan')) expect(route).toBeUndefined();
      await expect(page.getByRole('link', { name: /^Buka rute/ })).toHaveCount(route ? 1 : 0);
      if (path.startsWith('kawasan'))
        await expect(page.locator('.members li')).toHaveCount(name === 'Danau Maninjau' ? 1 : 2);
      await inspect(page, path.split('/')[1] + '-' + width);
      await page.getByRole('link', { name: 'Kembali ke peta' }).click();
      await expect(page).toHaveURL(/\/sumatera-barat\/\?pilih=sumbar-[a-z-]+$/);
    }
  });
}

test('root, skip link and keyboard navigation work without JavaScript', async ({ page }) => {
  await page.goto('/');
  await expect(page).toHaveURL(home);
  // Chromium repeats the jump of the skip link when loading ends, and that drops the focus.
  await page.waitForLoadState();
  await page.keyboard.press('Tab');
  await expect(page.getByRole('link', { name: 'Lewati ke konten' })).toBeFocused();
  await page.keyboard.press('Enter');
  await page.keyboard.press('Tab');
  const clock = page.locator('.places a', { hasText: 'Jam Gadang' });
  await expect(clock).toBeFocused();
  await expect(clock.locator('.label')).toHaveCSS('outline-style', 'solid');
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(home + entries[0][1]);
  await page.goBack();
  await expect(page).toHaveURL(home + '#utama');
});

test('palette and type reach text, actions, notices and browser chrome', async ({ page }) => {
  await page.goto(publicOrigin + home);
  await expect(page.locator('meta[name=theme-color]')).toHaveAttribute('content', '#ffffff');
  await expect(page.locator('body')).toHaveCSS('background-color', 'rgb(255, 255, 255)');
  const title = page.getByRole('heading', { level: 1 });
  await expect(title).toHaveCSS('color', 'rgb(16, 48, 94)');
  await expect(title).toHaveCSS('font-family', /^Marcellus/);
  await expect(page.locator('.empty p')).toHaveCSS('color', 'rgb(68, 97, 138)');
  await expect(page.locator('.empty p')).toHaveCSS('font-family', /^"Plus Jakarta Sans Variable"/);
  await page.goto(home);
  await expect(page.locator('meta[name=theme-color]')).toHaveAttribute('content', '#4ba3e6');
  await page.goto(home + entries[1][1]);
  await expect(page.locator('.demo')).toHaveCSS('background-color', 'rgb(255, 201, 164)');
  await expect(page.locator('.members')).toHaveCSS('background-color', 'rgb(225, 237, 251)');
  const back = page.getByRole('link', { name: 'Kembali ke peta' });
  await expect(back).toHaveCSS('color', 'rgb(18, 87, 190)');
  await back.focus();
  await expect(back).toHaveCSS('outline-color', 'rgb(18, 87, 190)');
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
    // Short names must stay on one line in the map's header and view switch.
    const split = await page
      .locator('.brand, .views a, .bar h1')
      .evaluateAll((all) =>
        all
          .filter(
            (element) =>
              element.scrollHeight > 2.2 * parseFloat(getComputedStyle(element).fontSize) &&
              element.scrollHeight > 60,
          )
          .map((element) => element.textContent),
      );
    expect(split).toEqual([]);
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
