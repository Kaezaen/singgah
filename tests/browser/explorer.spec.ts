import { test, expect, type Locator, type Page } from '@playwright/test';
import { visits } from './visits';

const home = '/sumatera-barat/';
const names = [
  'Jam Gadang',
  'Danau Maninjau',
  'Pantai Air Manis',
  'Istano Basa Pagaruyung',
  'Kepulauan Mentawai',
];

test.use({ javaScriptEnabled: true });

const place = (page: Page, name: string) => page.locator('.places a', { hasText: name });
const card = (page: Page) => page.locator('.card');
const world = (page: Page) =>
  page.locator('.world').evaluate((element) => getComputedStyle(element).transform);
const box = async (locator: Locator) => (await locator.boundingBox())!;

async function start(page: Page, address = home) {
  await page.goto(address);
  await expect(page.locator('.explorer[data-ready]')).toBeVisible();
}
/** Waits until the camera and card have stopped, as they must. */
async function settled(page: Page) {
  await expect
    .poll(() => page.evaluate(() => document.getAnimations().length), { timeout: 2000 })
    .toBe(0);
}
/** Pointer activation at the middle of a landmark. */
async function press(page: Page, name: string, touch = false) {
  const area = await box(place(page, name));
  const [x, y] = [area.x + area.width / 2, area.y + area.height / 2];
  if (touch) await page.touchscreen.tap(x, y);
  else await page.mouse.click(x, y);
  await expect(card(page).getByRole('heading')).toHaveText(name);
  await settled(page);
}

/** Counts pixels that visibly differ. Ignores rounding when the browser rasterises a layer again. */
async function changedPixels(page: Page, before: Buffer, after: Buffer) {
  const lab = await page.context().newPage();
  const count = await lab.evaluate(
    async (shots) => {
      const [a, b] = await Promise.all(
        shots.map(async (shot) => {
          const image = new Image();
          image.src = `data:image/png;base64,${shot}`;
          await image.decode();
          const canvas = new OffscreenCanvas(image.width, image.height);
          const context = canvas.getContext('2d')!;
          context.drawImage(image, 0, 0);
          return context.getImageData(0, 0, image.width, image.height).data;
        }),
      );
      return a!.reduce((sum, value, i) => sum + (Math.abs(value - b![i]!) > 6 ? 1 : 0), 0);
    },
    [before, after].map((shot) => shot.toString('base64')),
  );
  await lab.close();
  return count;
}

for (const [width, height] of [
  [360, 740],
  [402, 714],
  [402, 874],
  [768, 1024],
  [1440, 900],
] as const) {
  test(`the first view is still and the same without scripts at ${width}x${height}`, async ({
    page,
    browser,
  }) => {
    await page.setViewportSize({ width, height });
    await start(page);
    await expect(card(page)).toHaveCount(0);
    await expect(page.locator('[data-lit], [data-named], [data-hushed]')).toHaveCount(0);
    expect(await page.evaluate(() => document.getAnimations().length)).toBe(0);
    const plain = await browser.newPage({
      javaScriptEnabled: false,
      viewport: { width, height },
      baseURL: 'http://127.0.0.1:4331',
    });
    await plain.goto(home);
    for (const name of names) {
      const [before, after] = [await box(place(plain, name)), await box(place(page, name))];
      for (const side of ['x', 'y', 'width', 'height'] as const)
        expect(after[side], `${name} ${side}`).toBeCloseTo(before[side], 1);
    }
    await plain.close();
  });
}

for (const [width, height] of [
  [360, 800],
  [390, 844],
  [768, 1024],
  [1024, 768],
  [1440, 900],
] as const) {
  test(`labels answer for their own place at ${width}x${height}`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await start(page);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
      true,
    );
    const saved = await box(page.getByRole('button', { name: 'Simpanan' }));
    expect(saved.x + saved.width).toBeLessThanOrEqual(width);
    // Probe the corners and middle of every visible label for whatever would take the click.
    const wrong = await page.locator('.places > li:not(.point) .label').evaluateAll((labels) =>
      labels.flatMap((label) => {
        const { left, right, top, bottom } = label.getBoundingClientRect();
        if (left < 0 || right > innerWidth) return innerWidth < 700 ? [label.textContent] : [];
        const points = [left + 14, (left + right) / 2, right - 14].flatMap((x) =>
          [top + 4, bottom - 4].map((y) => [x, y] as const),
        );
        const own = label.closest('a');
        return points.every(([x, y]) => document.elementFromPoint(x, y)?.closest('a') === own)
          ? []
          : [label.textContent];
      }),
    );
    expect(wrong).toEqual([]);
  });
}

test('every marker answers for itself at 1440x900, on the screen', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await start(page);
  // Ten places alone and 21 groups, which hold the other 62.
  const points = page.locator('.point:not([data-shared]) a, .group button');
  await expect(points).toHaveCount(31);
  const faults = await points.evaluateAll((all) => {
    return all.flatMap((point) => {
      const box = point.getBoundingClientRect();
      const inside = box.left >= 0 && box.right <= innerWidth && box.bottom <= innerHeight;
      const [x, y] = [(box.left + box.right) / 2, box.top + 23];
      const own = document.elementFromPoint(x, y)?.closest('a, button') === point;
      return inside && own ? [] : [point.textContent];
    });
  });
  expect(faults).toEqual([]);
});

for (const width of [768, 1440]) {
  test(`a place at the eastern edge opens its card on the left at ${width}`, async ({ page }) => {
    await page.setViewportSize({ width, height: width === 768 ? 1024 : 900 });
    await start(page, home + '?pilih=sumbar-candi-padang-roco');
    const panel = await box(card(page));
    const point = await box(place(page, 'Candi Padang Roco'));
    expect(point.x).toBeGreaterThanOrEqual(panel.x + panel.width);
    expect(point.x + point.width).toBeLessThanOrEqual(width);
    const art = await box(page.locator('.scenery'));
    expect(art.x + art.width).toBeGreaterThanOrEqual(width - 1);
    // The view switch and the zoom buttons stay usable beside it.
    const views = await box(page.locator('.views'));
    expect(views.y + views.height).toBeLessThanOrEqual(panel.y);
    // Beside a card on a narrow tablet there is no room for them.
    if (width === 768) await expect(page.locator('.controls')).toBeHidden();
    else
      expect((await box(page.locator('.controls'))).x).toBeGreaterThanOrEqual(
        panel.x + panel.width,
      );
  });
}

test('a point shows its name when asked and opens the same card', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await start(page);
  const point = place(page, 'Panorama Tabek Patah');
  await expect(point.locator('.label')).toHaveCSS('opacity', '0');
  await point.hover();
  await expect(point.locator('.label')).toHaveCSS('opacity', '1');
  await point.focus();
  await page.keyboard.press('Enter');
  await expect(card(page).getByRole('heading')).toHaveText('Panorama Tabek Patah');
  await expect(page).toHaveURL(home + '?pilih=sumbar-panorama-tabek-patah');
  await page.keyboard.press('Escape');
  await expect(point).toBeFocused();
});

for (const [device, viewport, touch] of [
  ['phone', { width: 390, height: 844 }, true],
  ['small phone', { width: 360, height: 800 }, true],
  ['desktop', { width: 1440, height: 900 }, false],
] as const) {
  test.describe(device, () => {
    test.use({ viewport, hasTouch: touch });
    test(`every landmark opens its card in the clear on ${device}`, async ({ page }) => {
      test.slow();
      await start(page);
      for (const name of names) {
        await press(page, name, touch);
        const [label, panel] = [
          await box(place(page, name).locator('.label')),
          await box(card(page)),
        ];
        expect(label.x).toBeGreaterThanOrEqual(0);
        expect(label.x + label.width).toBeLessThanOrEqual(viewport.width);
        if (touch) expect(label.y + label.height).toBeLessThanOrEqual(panel.y);
        else expect(label.x + label.width).toBeLessThanOrEqual(panel.x);
        // The painting still reaches every edge the card does not hide.
        const art = await box(page.locator('.scenery'));
        expect(art.x + art.width).toBeGreaterThanOrEqual(viewport.width - 1);
        if (touch) expect(art.y + art.height).toBeGreaterThanOrEqual(panel.y + 28);
        await page.screenshot({
          path: `test-results/map-${name.split(' ').at(-1)!.toLowerCase()}-${viewport.width}.png`,
        });
        await page.getByRole('button', { name: `Tutup kartu ${name}` }).click();
        await expect(card(page)).toHaveCount(0);
        await settled(page);
      }
    });
  });
}

test.describe('desktop journeys', () => {
  test.use({ viewport: { width: 1440, height: 900 } });

  test('closing restores the view, the address and the focus', async ({ page }) => {
    await start(page);
    const before = await world(page);
    await place(page, 'Pantai Air Manis').focus();
    await page.keyboard.press('Space');
    await expect(page).toHaveURL(home + '?pilih=sumbar-pantai-air-manis');
    await expect(page.getByRole('button', { name: /Tutup kartu/ })).toBeFocused();
    await settled(page);
    await page.keyboard.press('Escape');
    await expect(card(page)).toHaveCount(0);
    await expect(page).toHaveURL(home);
    await expect(place(page, 'Pantai Air Manis')).toBeFocused();
    await settled(page);
    expect(await world(page)).toBe(before);
  });

  test('Back closes the card, Forward and direct links open it without motion', async ({
    page,
  }) => {
    await start(page);
    await press(page, 'Jam Gadang');
    await press(page, 'Danau Maninjau');
    await page.goBack();
    await expect(card(page)).toHaveCount(0);
    await expect(page).toHaveURL(home);
    await page.goForward();
    await expect(card(page).getByRole('heading')).toHaveText('Danau Maninjau');
    expect(await page.evaluate(() => document.getAnimations().length)).toBe(0);
    await page.reload();
    await expect(card(page).getByRole('heading')).toHaveText('Danau Maninjau');
    expect(await page.evaluate(() => document.getAnimations().length)).toBe(0);
    await start(page, home + '?pilih=tidak-ada');
    await expect(card(page)).toHaveCount(0);
  });

  test('details expand in the card and lead to the full story and back', async ({ page }) => {
    await start(page);
    await press(page, 'Istano Basa Pagaruyung');
    const route = page.getByRole('link', { name: 'Buka rute ke Istano Basa Pagaruyung' });
    const today = visits.get('istano-basa-pagaruyung')!;
    await expect(card(page).locator('.facts')).toHaveCount(0);
    await expect(route).toHaveCount(0);
    await card(page).getByRole('button', { name: 'Lihat detail' }).click();
    // The story page repeats the same lines, so both are read the same way.
    const read = async (area: Locator) => {
      for (const { label, value, checked } of today.facts) {
        const line = area.locator('.facts > div').filter({ hasText: label });
        await expect(line).toContainText(value);
        const source = line.getByRole('link');
        await expect(source).toHaveCount(checked ? 1 : 0);
        if (!checked) continue;
        await expect(source).toHaveText(`${checked.publisher} · dicek ${checked.on}`);
        await expect(source).toHaveAttribute('href', checked.url);
      }
      await expect(route).toHaveCount(today.route ? 1 : 0);
      if (!today.route) return;
      await expect(route).toHaveAttribute('href', today.route);
      await expect(route).toHaveAttribute('target', '_blank');
    };
    await read(card(page));
    await expect(card(page).getByRole('link', { name: 'Indonesia Travel' })).toBeAttached();
    // The card follows no link for half a second after it unfolds.
    await page.waitForTimeout(600);
    await card(page).getByRole('link', { name: 'Buka halaman lengkap' }).click();
    await expect(page).toHaveURL(home + 'tempat/istano-basa-pagaruyung/');
    await read(page.locator('.visit'));
    await page.getByRole('link', { name: 'Kembali ke peta' }).click();
    await expect(card(page).getByRole('heading')).toHaveText('Istano Basa Pagaruyung');
  });

  test('sources that stand below each other are easy to tap', async ({ page }) => {
    await start(page, home + '?pilih=sumbar-masjid-raya-sumatera-barat');
    await card(page).getByRole('button', { name: 'Lihat detail' }).click();
    const { notice, facts } = visits.get('masjid-raya-sumatera-barat')!;
    const links = await card(page).locator('dd a, .notice a').all();
    // One for every checked line and two for the story.
    expect(links).toHaveLength([notice, ...facts].filter((line) => line?.checked).length + 2);
    for (const link of links) expect((await box(link)).height).toBeGreaterThanOrEqual(24);
  });

  test('what nobody checked stays open, and an area never offers directions', async ({ page }) => {
    const unknown = card(page).getByText('Belum diverifikasi');
    const open = (slug: string) =>
      visits.get(slug)!.facts.filter(({ value }) => value === 'Belum diverifikasi').length;
    const route = card(page).getByRole('link', { name: /Buka rute/ });
    await start(page);
    await press(page, 'Pantai Air Manis');
    await card(page).getByRole('button', { name: 'Lihat detail' }).click();
    await expect(unknown).toHaveCount(open('pantai-air-manis'));
    await expect(route).toHaveCount(visits.get('pantai-air-manis')!.route ? 1 : 0);
    await start(page, home + '?pilih=sumbar-kelok-sembilan');
    await card(page).getByRole('button', { name: 'Lihat detail' }).click();
    await expect(unknown).toHaveCount(open('kelok-sembilan'));
    await expect(route).toHaveCount(0);
    await page.goto(home + 'tempat/pantai-gandoriah/');
    await expect(page.getByRole('heading', { name: 'Sebelum berangkat' })).toHaveCount(0);
  });

  test('drag and wheel move only the map', async ({ page }) => {
    await start(page);
    const before = await world(page);
    const label = await box(place(page, 'Jam Gadang').locator('.label'));
    await page.mouse.move(700, 450);
    await page.mouse.wheel(0, -500);
    await expect.poll(() => world(page)).not.toBe(before);
    const zoomed = await world(page);
    const larger = await box(place(page, 'Jam Gadang').locator('.label'));
    expect(larger.height).toBeCloseTo(label.height, 0);
    // Starts on a landmark, so releasing must not count as a click.
    const area = await box(place(page, 'Jam Gadang'));
    await page.mouse.move(area.x + 40, area.y + 120);
    await page.mouse.down();
    await page.mouse.move(area.x - 60, area.y + 40, { steps: 8 });
    await page.mouse.up();
    expect(await world(page)).not.toBe(zoomed);
    await expect(card(page)).toHaveCount(0);
    await expect(page).toHaveURL(home);
    await page.getByRole('button', { name: 'Lihat seluruh peta' }).click();
    await settled(page);
    expect(await world(page)).toBe(before);
  });

  test('Tab brings each place back into a zoomed view', async ({ page }) => {
    await start(page);
    await page.mouse.move(1300, 200);
    for (let i = 0; i < 8; i++) await page.mouse.wheel(0, -500);
    await page.locator('.skip').focus();
    await page.keyboard.press('Enter');
    // The order of the list: Kota Bukittinggi first, then Kabupaten Agam.
    for (const name of [
      'Jam Gadang',
      'Ngarai Sianok',
      'Lobang Jepang',
      'Benteng Fort de Kock',
      'Janjang Koto Gadang',
      'Danau Maninjau',
    ]) {
      await page.keyboard.press('Tab');
      await expect(place(page, name)).toBeFocused();
      const label = await box(place(page, name).locator('.label'));
      expect(label.x).toBeGreaterThanOrEqual(0);
      expect(label.x + label.width).toBeLessThanOrEqual(1440);
      expect(label.y + label.height).toBeLessThanOrEqual(900);
    }
  });

  test('search and list lead to the same places', async ({ page }) => {
    await start(page);
    const search = page.getByRole('searchbox');
    await search.fill('agam');
    await expect(page.locator('.results a')).toHaveCount(6);
    await search.press('Enter');
    await expect(card(page).getByRole('heading')).toHaveText('Danau Maninjau');
    await page.keyboard.press('Escape');
    await search.fill('xyz');
    await expect(page.getByText('Tidak ada tempat yang cocok.')).toBeVisible();
    await search.press('Escape');
    await expect(page.locator('.results')).toHaveCount(0);
    await page.getByRole('link', { name: 'Daftar', exact: true }).click();
    await expect(page.locator('.listing li')).toHaveCount(77);
    await page
      .locator('.listing a')
      .filter({ has: page.getByText('Kepulauan Mentawai', { exact: true }) })
      .click();
    await expect(card(page).getByRole('heading')).toHaveText('Kepulauan Mentawai');
    await expect(page.locator('.listing')).toBeHidden();
  });

  test('a press on a search result opens the place, in Safari too', async ({ page }) => {
    await start(page);
    const search = page.getByRole('searchbox');
    await search.fill('agam');
    const result = await box(page.locator('.results a').first());
    await page.mouse.move(result.x + 40, result.y + result.height / 2);
    await page.mouse.down();
    // Safari never focuses a pressed link. A field that lets go here closes the list too early.
    await expect(search).toBeFocused();
    await page.mouse.up();
    await expect(card(page).getByRole('heading')).toHaveText('Danau Maninjau');
    await expect(page.locator('.results')).toHaveCount(0);
  });

  test('the list opens again after a result went to a tab of its own', async ({
    page,
    context,
  }) => {
    await start(page);
    const search = page.getByRole('searchbox');
    await search.fill('agam');
    const tab = context.waitForEvent('page');
    await page
      .locator('.results a')
      .first()
      .click({ modifiers: ['Control'] });
    await expect(await tab).toHaveURL(home + 'kawasan/danau-maninjau/');
    await expect(page.locator('.results')).toHaveCount(0);
    await search.click();
    await expect(page.locator('.results li')).toHaveCount(77);
  });

  test('saved places survive a reload', async ({ page }) => {
    await start(page);
    await page.getByRole('button', { name: 'Simpanan' }).click();
    await expect(page.getByText(/Belum ada yang disimpan/)).toBeVisible();
    await press(page, 'Jam Gadang');
    await card(page).getByRole('button', { name: 'Simpan Jam Gadang' }).click();
    await start(page);
    await page.getByRole('button', { name: 'Simpanan' }).click();
    await expect(page.locator('.listing li')).toHaveCount(1);
    await expect(page.getByText('Tersimpan di perangkat ini saja.')).toBeVisible();
  });

  test('stays still for ten seconds, before and after a selection', async ({ page }) => {
    test.slow();
    await start(page);
    for (const open of [false, true]) {
      if (open) await press(page, 'Jam Gadang');
      await page.waitForLoadState('networkidle');
      await page.evaluate(() => {
        const shown = document.querySelectorAll<HTMLImageElement>('img:not([loading])');
        return Promise.all(Array.from(shown, (image) => image.decode()));
      });
      const first = await page.screenshot();
      await page.waitForTimeout(10_000);
      expect(await changedPixels(page, first, await page.screenshot())).toBe(0);
      expect(await page.evaluate(() => document.getAnimations().length)).toBe(0);
    }
  });
});

for (const [width, height] of [
  [402, 714],
  [402, 874],
  [844, 390],
  [1280, 720],
  [1440, 900],
] as const) {
  test(`an unfolded card shows its rule before the story at ${width}x${height}`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height });
    await start(page, home + '?pilih=sumbar-kelok-sembilan');
    await card(page).getByRole('button', { name: 'Lihat detail' }).click();
    const rule = card(page).getByText(visits.get('kelok-sembilan')!.notice!.value);
    // A phone on its side has room for little more than the name. There it takes one scroll.
    if (height < 500) {
      const text = await box(card(page).locator('.card-body'));
      await page.mouse.move(text.x + text.width / 2, text.y + text.height / 2);
      await page.mouse.wheel(0, 120);
    }
    await expect(rule).toBeInViewport({ ratio: 1 });
  });
}

for (const [width, height, room] of [
  [375, 553, 280],
  [640, 360, 160],
  [667, 375, 160],
  [844, 390, 190],
  [1280, 560, 220],
  [1366, 633, 290],
] as const) {
  test(`an unfolded card leaves room to read at ${width}x${height}`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await start(page, home + '?pilih=sumbar-masjid-raya-sumatera-barat');
    await card(page).getByRole('button', { name: 'Lihat detail' }).click();
    await expect(card(page).getByRole('link', { name: 'Buka halaman lengkap' })).toBeAttached();
    expect((await box(card(page).locator('.card-body'))).height).toBeGreaterThan(room);
    if (await card(page).locator('figure').isVisible()) return;
    // Without a picture above them, the words end before the close button.
    const facts = await box(card(page).locator('.facts'));
    const close = await box(card(page).locator('.card-close'));
    expect(facts.x + facts.width).toBeLessThanOrEqual(close.x);
  });
}

test('a price never breaks on a phone on its side', async ({ page }) => {
  await page.setViewportSize({ width: 844, height: 390 });
  await start(page, home + '?pilih=sumbar-istano-basa-pagaruyung');
  await card(page).getByRole('button', { name: 'Lihat detail' }).click();
  const [drawn, written] = await card(page)
    .locator('.facts dd')
    .nth(1)
    .evaluate((value) => {
      const words = document.createRange();
      words.selectNodeContents(value.firstChild!);
      const lines = new Set(Array.from(words.getClientRects(), ({ top }) => Math.round(top)));
      return [lines.size, value.firstChild!.textContent!.split('\n').length];
    });
  expect(drawn).toBe(written);
});

for (const [width, height] of [
  [402, 874],
  [1280, 720],
  [1440, 900],
] as const) {
  test(`directions open on purpose and never by a double click at ${width}x${height}`, async ({
    page,
    context,
  }) => {
    test.slow();
    const opened: string[] = [];
    context.on('page', (tab) => opened.push(tab.url()));
    // Nothing here may reach the network.
    await context.route(/^https?:\/\/(?!127\.0\.0\.1)/, (route) => route.fulfill({ body: '' }));
    await page.setViewportSize({ width, height });
    // At 1280x720 the lower edge of the first button lies where the directions appear. The sources
    // of Lobang Jepang lie below its middle on both wide screens.
    for (const [id, part] of [
      ['jam-gadang', 0.1],
      ['jam-gadang', 0.5],
      ['jam-gadang', 0.95],
      ['lobang-jepang', 0.5],
    ] as const) {
      const address = `${home}?pilih=sumbar-${id}`;
      await start(page, address);
      const more = await box(card(page).getByRole('button', { name: 'Lihat detail' }));
      const spot = [more.x + more.width / 2, more.y + more.height * part] as const;
      // Two clicks 240 ms apart, the pace of a hand. One call, so a busy computer adds nothing.
      await page.mouse.click(...spot, { clickCount: 2, delay: 120 });
      await page.waitForTimeout(100);
      expect(opened, `${id} at ${part}`).toEqual([]);
      await expect(page).toHaveURL(address);
    }
    test.skip(!visits.get('jam-gadang')!.route, 'Jam Gadang has no current entrance.');
    await start(page, home + '?pilih=sumbar-jam-gadang');
    await card(page).getByRole('button', { name: 'Lihat detail' }).click();
    const route = card(page).getByRole('link', { name: /Buka rute/ });
    expect((await box(route)).height).toBeGreaterThanOrEqual(44);
    await page.waitForTimeout(600);
    const tab = context.waitForEvent('page');
    await route.click();
    await expect(await tab).toHaveURL(/^https:\/\/www\.google\.com\/maps\/dir\/\?api=1/);
    await expect(card(page).getByRole('heading')).toHaveText('Jam Gadang');
  });
}

test('reduced motion shows the final state at once', async ({ browser }) => {
  const page = await browser.newPage({
    reducedMotion: 'reduce',
    viewport: { width: 390, height: 844 },
    baseURL: 'http://127.0.0.1:4331',
  });
  await start(page);
  const before = await world(page);
  await page.getByRole('button', { name: '3 tempat, termasuk Pulau Pasumpahan' }).click();
  const zoomed = await world(page);
  expect(zoomed).not.toBe(before);
  await page.waitForTimeout(150);
  expect(await world(page)).toBe(zoomed);
  await page.getByRole('button', { name: 'Lihat seluruh peta' }).click();
  await place(page, 'Pantai Air Manis').click();
  await expect(card(page)).toBeVisible();
  const first = await world(page);
  await page.waitForTimeout(150);
  expect(await world(page)).toBe(first);
  await page.close();
});

for (const [device, viewport, files] of [
  ['phone', { width: 390, height: 844 }, 'map-tall'],
  ['desktop', { width: 1440, height: 900 }, 'map-wide'],
] as const) {
  test(`places stay usable when every picture fails on ${device}`, async ({ page }) => {
    const blocked: string[] = [];
    await page.setViewportSize(viewport);
    await page.route('**/*', (route) => {
      if (route.request().resourceType() !== 'image') return route.continue();
      blocked.push(new URL(route.request().url()).pathname.split('/').pop()!);
      return route.abort('failed');
    });
    await start(page);
    await expect(page.getByText('Peta belum bisa dimuat.')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Muat ulang peta' })).toBeVisible();
    // Each layout asks for its own painting, plus one picture for each landmark.
    const missing = blocked.map((file) => file.replace(/-\d+\..*$/, ''));
    expect(missing).toContain(files);
    expect(missing.filter((file) => file.endsWith('-mark'))).toHaveLength(names.length);
    await place(page, 'Jam Gadang').click();
    await expect(card(page).getByRole('heading')).toHaveText('Jam Gadang');
    await page.screenshot({ path: `test-results/map-art-blocked-${viewport.width}.png` });
  });
}
