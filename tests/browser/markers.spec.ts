import { test, expect, type Locator, type Page } from '@playwright/test';

// Groups, names and the list. The camera and the card are covered in explorer.spec.ts.
test.use({ javaScriptEnabled: true, reducedMotion: 'reduce' });

const home = '/sumatera-barat/';
const sizes = [
  [360, 800],
  [390, 844],
  [768, 1024],
  [1024, 768],
  [1440, 900],
] as const;
/** The first view keeps clear at each of these. */
const views = [
  [360, 740],
  [390, 844],
  [402, 714],
  [402, 874],
  [768, 1024],
  [1024, 768],
  [1280, 720],
  [1440, 900],
  [1920, 1080],
] as const;
const markers = '.places > li:not([data-shared]) > a, .group button';
/** A name under the picked place waits until the card closes. */
const landmarkNames = '.places > li:not(.point, [data-hushed]) .label';
const controls =
  '.bar-brand, .bar-saved, .search-field, .views, .filters, .controls-fit, .scale-note, .demo';

async function start(page: Page, [width, height]: readonly [number, number], address = home) {
  await page.setViewportSize({ width, height });
  await page.goto(address);
  await expect(page.locator('.explorer[data-ready]')).toBeVisible();
  await page.evaluate(() => document.fonts.ready);
}
const card = (page: Page) => page.locator('.card');
const point = (page: Page, name: string) => page.locator('.point a', { hasText: name });
/** A phone draws this button only for the keyboard. */
async function zoomIn(page: Page) {
  await page.getByRole('button', { name: 'Perbesar' }).focus();
  await page.keyboard.press('Enter');
}

/** Pairs of elements that overlap by more than a rounding error. */
const overlaps = (page: Page, one: string, other: string) =>
  page.evaluate(
    ([one, other]) => {
      const all = (selector: string) =>
        [...document.querySelectorAll<HTMLElement>(selector)].filter(
          (element) =>
            element.checkVisibility({ visibilityProperty: true }) &&
            element.getClientRects().length,
        );
      const text = (element: Element) =>
        element.getAttribute('aria-label') ?? (element.textContent || element.className);
      return all(one!).flatMap((a) =>
        all(other!)
          .filter((b) => {
            if (a === b || a.contains(b) || b.contains(a)) return false;
            // A name may touch its own marker.
            if (a.closest('li') && a.closest('li') === b.closest('li')) return false;
            const [p, q] = [a.getBoundingClientRect(), b.getBoundingClientRect()];
            const wide = Math.min(p.right, q.right) - Math.max(p.left, q.left);
            const tall = Math.min(p.bottom, q.bottom) - Math.max(p.top, q.top);
            return Math.min(wide, tall) > 1;
          })
          .map((b) => `${text(a)} meets ${text(b)}`),
      );
    },
    [one, other],
  );

/** Markers whose picture lies in the first view, with the spot a visitor would aim for. */
const inView = (page: Page) =>
  page.locator(markers).evaluateAll((all) =>
    all.flatMap((element) => {
      const box = element.getBoundingClientRect();
      const small = !element.matches('.places > li:not(.point) > a');
      const x = (box.left + box.right) / 2;
      const y = small ? box.top + 23 : (box.top + box.bottom) / 2;
      const map = document.querySelector('.map')!.getBoundingClientRect();
      if (x < 0 || x > innerWidth || y < map.top || y > innerHeight) return [];
      const group = element.getAttribute('aria-label');
      return [{ name: group ?? element.textContent!, group: Boolean(group), x, y }];
    }),
  );

for (const size of views) {
  const [width, height] = size;
  test(`the first view keeps markers, names and controls apart at ${width}x${height}`, async ({
    page,
  }) => {
    await start(page, size);
    const small = '.point:not([data-shared]) a, .group button';
    expect(await overlaps(page, small, `${landmarkNames}, ${controls}`)).toEqual([]);
    expect(await overlaps(page, landmarkNames, controls)).toEqual([]);
    // On a phone the five landmarks and ten groups or more. An upright tablet cuts off the east.
    expect((await inView(page)).length).toBeGreaterThanOrEqual(15);
    // Before a visitor acts, only the landmarks are named.
    await expect(page.locator('[data-named]')).toHaveCount(0);
  });
}

for (const size of sizes) {
  const [width, height] = size;
  const phone = width < 700;

  test.describe(`pointer at ${width}x${height}`, () => {
    test.use({ hasTouch: phone });
    test('every marker opens its card or splits', async ({ page }) => {
      test.slow();
      await start(page, size);
      for (const { name, group, x, y } of await inView(page)) {
        if (phone) await page.touchscreen.tap(x, y);
        else await page.mouse.click(x, y);
        await expectOpened(page, name, group);
      }
    });
  });

  test(`every marker answers to the keyboard at ${width}x${height}`, async ({ page }) => {
    test.slow();
    await start(page, size);
    for (const { name, group } of await inView(page)) {
      const marker = group
        ? page.getByRole('button', { name, exact: true })
        : page.locator('.places > li > a', { hasText: name });
      await marker.focus();
      await page.keyboard.press('Enter');
      if (group) {
        // The focus stays with the first member, in its own marker or a smaller group.
        const first = name.replace(/^\d+ tempat, termasuk /, '');
        await expect(marker).toHaveCount(0);
        await expect(page.locator(':focus')).toHaveAccessibleName(
          new RegExp(`(^|termasuk )${first}$`),
        );
      }
      await expectOpened(page, name, group);
      if (!group) await expect(marker).toBeFocused();
    }
  });
}

/** Checks one press, then returns to the first view. */
async function expectOpened(page: Page, name: string, group: boolean) {
  if (group) {
    await expect(page.getByRole('button', { name, exact: true })).toHaveCount(0);
    await expect(card(page)).toHaveCount(0);
    await page.getByRole('button', { name: 'Lihat seluruh peta' }).click();
    await expect(page.getByRole('button', { name, exact: true })).toBeVisible();
  } else {
    await expect(card(page).getByRole('heading')).toHaveText(name);
    await page.keyboard.press('Escape');
    await expect(card(page)).toHaveCount(0);
  }
}

test('every single place shows its name clear of the landmark names at 1440x900', async ({
  page,
}) => {
  await start(page, [1440, 900]);
  const names = await page.locator('.point:not([data-shared]) a').allTextContents();
  expect(names).toHaveLength(10);
  for (const name of names) {
    await point(page, name).hover();
    await expect(point(page, name).locator('.label')).toHaveCSS('opacity', '1');
    expect(await overlaps(page, '[data-named] .label', landmarkNames), name).toEqual([]);
  }
});

test('a landmark name under the picked place waits until the card closes', async ({ page }) => {
  await start(page, [390, 844], home + '?pilih=sumbar-kota-tua-padang');
  const name = page.locator('.places > li:not(.point) .label', { hasText: 'Istano Basa' });
  await expect(name).toHaveCSS('opacity', '0');
  // It keeps its link and its spoken name.
  await expect(page.getByRole('link', { name: 'Istano Basa Pagaruyung' }).first()).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(name).toHaveCSS('opacity', '1');
});

test('the note gives way to a picked place in its corner', async ({ page }) => {
  await start(page, [1440, 900], home + '?pilih=sumbar-geyser-sapan-maluluang');
  await expect(card(page)).toBeVisible();
  await expect(page.locator('.scale-note')).toBeHidden();
  await page.keyboard.press('Escape');
  await expect(page.locator('.scale-note')).toBeVisible();
});

test.describe('at three pixels per point', () => {
  test.use({ deviceScaleFactor: 3 });
  test('the first view of a phone takes less than 1.5 MB', async ({ page }) => {
    await start(page, [390, 844]);
    await page.waitForLoadState('networkidle');
    const bytes = await page.evaluate(() =>
      [...performance.getEntriesByType('navigation'), ...performance.getEntriesByType('resource')]
        .map((entry) => (entry as PerformanceResourceTiming).transferSize)
        .reduce((sum, size) => sum + size, 0),
    );
    // Text is not compressed here. An empty reading would mean that nothing was measured.
    expect(bytes).toBeGreaterThan(1_000_000);
    expect(bytes).toBeLessThan(1_500_000);
  });

  test('the largest landmarks load only after zooming in', async ({ page }) => {
    const largest = /-mark-(750|900|1080|1110|1380)\./;
    const loaded: string[] = [];
    page.on('request', (request) => loaded.push(request.url()));
    await start(page, [390, 844]);
    await page.waitForLoadState('networkidle');
    expect(loaded.filter((url) => /-mark-/.test(url))).toHaveLength(5);
    expect(loaded.filter((url) => largest.test(url))).toEqual([]);
    await zoomIn(page);
    await expect.poll(() => loaded.filter((url) => largest.test(url)).length).toBeGreaterThan(0);
  });
});

test('a phone offers the whole map only after zooming in', async ({ page }) => {
  await start(page, [390, 844]);
  const whole = page.getByRole('button', { name: 'Lihat seluruh peta' });
  await expect(whole).toBeHidden();
  await zoomIn(page);
  await expect(page.getByRole('button', { name: 'Perbesar' })).toHaveCSS('clip-path', 'none');
  await whole.click();
  await expect(whole).toBeHidden();
});

test('a long name stays on the screen from a direct link and after a new size', async ({
  page,
}) => {
  const name = 'Masjid Raya Sumatera Barat';
  await start(page, [390, 844], home + '?pilih=sumbar-masjid-raya-sumatera-barat');
  await expect(card(page).getByRole('heading')).toHaveText(name);
  for (const width of [390, 360, 390]) {
    await page.setViewportSize({ width, height: 844 });
    // Both readings of the names, before and after the font, must agree.
    await page.evaluate(() => document.fonts.ready);
    await expect
      .poll(async () => {
        const { x, width: wide } = (await point(page, name).locator('.label').boundingBox())!;
        return x >= 0 && x + wide <= width;
      })
      .toBe(true);
    await page.waitForTimeout(100);
    const { x, width: wide } = (await point(page, name).locator('.label').boundingBox())!;
    expect(x + wide).toBeLessThanOrEqual(width);
    expect(await overlaps(page, '[data-named] .label', landmarkNames)).toEqual([]);
  }
});

test('Kebun Teh Alahan Panjang keeps off Istano Basa Pagaruyung at 390x844', async ({ page }) => {
  await start(page, [390, 844], home + '?pilih=sumbar-kebun-teh-alahan-panjang');
  await expect(card(page).getByRole('heading')).toHaveText('Kebun Teh Alahan Panjang');
  await expect(point(page, 'Kebun Teh Alahan Panjang').locator('.label')).toHaveCSS('opacity', '1');
  expect(await overlaps(page, '[data-named] .label', landmarkNames)).toEqual([]);
});

for (const size of [
  [390, 844],
  [1440, 900],
] as const) {
  test(`every picked place stays clear of names and its card at ${size[0]}`, async ({ page }) => {
    test.slow();
    await start(page, size);
    const names = await page.locator('.point a').allTextContents();
    expect(names).toHaveLength(72);
    for (const name of names) {
      // The list reaches places that share a marker, and skips the pointer.
      await page
        .locator('.listing a')
        .filter({ has: page.getByText(name, { exact: true }) })
        .evaluate((link) => (link as HTMLElement).click());
      await expect(card(page).getByRole('heading')).toHaveText(name);
      await expect(point(page, name).locator('.label')).toHaveCSS('opacity', '1');
      expect(await overlaps(page, '[data-named] .label', landmarkNames), name).toEqual([]);
      const picked = '.point [aria-current] .pin, [data-named] .label';
      expect(await overlaps(page, picked, `.card, ${controls}`), name).toEqual([]);
      const label = (await point(page, name).locator('.label').boundingBox())!;
      expect(label.x, name).toBeGreaterThanOrEqual(0);
      expect(label.x + label.width, name).toBeLessThanOrEqual(size[0]);
      await page.keyboard.press('Escape');
      await expect(page).toHaveURL(home);
    }
  });

  test(`a general picture says what it is at ${size[0]}`, async ({ page }) => {
    /** The caption must be the thing a visitor sees, not something behind the picture. */
    const onTop = (caption: Locator) =>
      caption.evaluate((element) => {
        const { left, right, top, bottom } = element.getBoundingClientRect();
        return document.elementFromPoint((left + right) / 2, (top + bottom) / 2) === element;
      });
    await start(page, size, home + '?pilih=sumbar-kota-tua-padang');
    const picture = card(page).locator('figure img');
    await expect(picture).toHaveAttribute('src', /scene-building-card/);
    await expect
      .poll(() => picture.evaluate((img: HTMLImageElement) => img.naturalWidth))
      .toBeGreaterThan(0);
    expect(await onTop(card(page).getByText('Ilustrasi umum', { exact: true }))).toBe(true);
    await page.goto(home + 'kawasan/kota-tua-padang/');
    await expect(page.locator('.story .art')).toHaveAttribute('src', /scene-building-story/);
    expect(await onTop(page.getByText('Ilustrasi umum', { exact: true }))).toBe(true);
    // A place with its own painting needs no such note.
    await start(page, size, home + '?pilih=sumbar-jam-gadang');
    await expect(picture).toHaveAttribute('src', /jam-gadang-card/);
    await expect(page.getByText('Ilustrasi umum')).toHaveCount(0);
    // The same goes for a point with a painting, here and on its story page.
    await start(page, size, home + '?pilih=sumbar-jembatan-siti-nurbaya');
    await expect(picture).toHaveAttribute('src', /jembatan-siti-nurbaya-card/);
    await expect(page.getByText('Ilustrasi umum')).toHaveCount(0);
    await page.goto(home + 'tempat/jembatan-siti-nurbaya/');
    await expect(page.locator('.story .art')).toHaveAttribute('src', /siti-nurbaya-story/);
    await expect(page.getByText('Ilustrasi umum')).toHaveCount(0);
  });

  test(`names that appear while zooming keep clear at ${size[0]}`, async ({ page }) => {
    await start(page, size);
    for (let step = 0; step < 3; step++) {
      await zoomIn(page);
      const named = '[data-named] .label';
      if (step) await expect(page.locator(named).first()).toBeVisible();
      expect(await overlaps(page, named, `.places .label:not(.point:not([data-named]) *)`)).toEqual(
        [],
      );
      expect(await overlaps(page, named, markers)).toEqual([]);
    }
  });
}

test('Tab follows the list and a group speaks for its first member', async ({ page }) => {
  await start(page, [390, 844]);
  const list = await page.locator('.listing strong').allTextContents();
  expect(list).toHaveLength(77);
  const stops = await page
    .locator(markers)
    .evaluateAll((all) =>
      all.map((element) => element.getAttribute('aria-label') ?? element.textContent!),
    );
  const turns = stops.map((stop) => list.indexOf(stop.replace(/^\d+ tempat, termasuk /, '')));
  expect(turns).not.toContain(-1);
  expect(turns).toEqual([...turns].sort((a, b) => a - b));
  const groups = page.locator('.group button');
  for (const [i, count] of (await groups.allTextContents()).entries())
    await expect(groups.nth(i)).toHaveAccessibleName(new RegExp(`^${count} tempat, termasuk .+`));
});

for (const size of [
  [390, 844],
  [1440, 900],
] as const) {
  test(`points and names keep their size at every zoom at ${size[0]}`, async ({ page }) => {
    await start(page, size);
    const read = () =>
      page.evaluate((markers) => {
        const box = (element: Element) => {
          const { width, height } = element.getBoundingClientRect();
          return [Math.round(width), Math.round(height)].join('×');
        };
        const all = (selector: string) => [...document.querySelectorAll(selector)];
        const small = all(markers).filter((element) => element.closest('.point, .group'));
        const world = document.querySelector<HTMLElement>('.world')!;
        return {
          points: [...new Set(small.map(box))].sort(),
          names: all('.places > li:not(.point) .label').map(box),
          // A value that changes here and is passed down restyles every marker at every step.
          handedDown: [...world.style]
            .filter((name) => name.startsWith('--'))
            .map((name) => name + world.style.getPropertyValue(name)),
          transform: world.style.transform,
        };
      }, markers);
    const { transform, ...first } = await read();
    const allowed = ['48×56', '54×54'];
    expect(allowed).toEqual(expect.arrayContaining(first.points));
    await page.mouse.move(size[0] / 2, size[1] / 2);
    let last = transform;
    for (const turn of [-120, -120, -120, 240]) {
      await page.mouse.wheel(0, turn);
      await expect.poll(async () => (await read()).transform).not.toBe(last);
      const now = await read();
      last = now.transform;
      expect(allowed).toEqual(expect.arrayContaining(now.points));
      expect(now.names).toEqual(first.names);
      expect(now.handedDown).toEqual(first.handedDown);
    }
    // New groups and freed points come with the right size too.
    await zoomIn(page);
    expect(allowed).toEqual(expect.arrayContaining((await read()).points));
  });
}

test('groups wait until a drag or a wheel zoom is over', async ({ page }) => {
  await start(page, [390, 844]);
  await zoomIn(page);
  await page.evaluate(() => {
    const seen = window as unknown as { changes: number };
    seen.changes = 0;
    new MutationObserver((list) => (seen.changes += list.length)).observe(
      document.querySelector('.places')!,
      { subtree: true, childList: true, attributes: true },
    );
  });
  const changes = () => page.evaluate(() => (window as unknown as { changes: number }).changes);
  const before = await page.locator('.world').getAttribute('style');
  await page.mouse.move(150, 480);
  await page.mouse.down();
  // Past the threshold the map holds the pointer, so no marker under it can react.
  await page.mouse.move(130, 460, { steps: 4 });
  await page.evaluate(() => ((window as unknown as { changes: number }).changes = 0));
  await page.mouse.move(60, 390, { steps: 12 });
  expect(await page.locator('.world').getAttribute('style')).not.toBe(before);
  expect(await changes()).toBe(0);
  // The glass stops blurring for as long as the map moves under it.
  await expect(page.locator('.search-field')).toHaveCSS('backdrop-filter', 'none');
  await page.mouse.up();
  await expect(page.locator('.search-field')).toHaveCSS('backdrop-filter', /blur/);
  const groups = await page.locator('.group').count();
  for (let i = 0; i < 4; i++) await page.mouse.wheel(0, -120);
  await expect.poll(() => page.locator('.group').count()).toBeLessThan(groups);
});

test('the focus follows its place into a group when the map zooms out', async ({ page }) => {
  const group = '3 tempat, termasuk Pulau Pasumpahan';
  await start(page, [390, 844], home + '?pilih=sumbar-pulau-pasumpahan');
  await page.keyboard.press('Escape');
  await expect(page.locator(':focus')).toHaveAccessibleName(group);
  // The group comes apart step by step, and the focus stays with its first member.
  await expect(async () => {
    await page.keyboard.press('Enter');
    await expect(page.locator(':focus')).toHaveAccessibleName('Pulau Pasumpahan', { timeout: 200 });
  }).toPass();
  await expect(card(page)).toHaveCount(0);
  await page.mouse.move(200, 500);
  for (let i = 0; i < 6; i++) await page.mouse.wheel(0, 300);
  await expect(page.locator(':focus')).toHaveAccessibleName(group);
});

test('a group that cannot split opens the list with its members', async ({ page }) => {
  // As narrow as a phone with strongly enlarged text.
  await start(page, [300, 600]);
  for (let i = 0; i < 4; i++) await zoomIn(page);
  const group = page.locator('.group button').first();
  const name = (await group.getAttribute('aria-label'))!;
  await group.focus();
  await page.keyboard.press('Enter');
  const [count, first] = name.split(' tempat, termasuk ');
  const list = page.locator('.listing');
  await expect(list.getByRole('heading', { level: 2 })).toHaveText(`${count} tempat berdekatan`);
  await expect(list.locator('li')).toHaveCount(Number(count));
  await expect(page.locator(':focus')).toContainText(first!);
  await page.keyboard.press('Escape');
  await expect(list).toBeHidden();
  await expect(page.getByRole('button', { name, exact: true })).toBeFocused();
  // The full list is back the next time.
  await page.getByRole('link', { name: 'Daftar', exact: true }).click();
  await expect(list.locator('li')).toHaveCount(77);
});

test('the list keeps each region together', async ({ page }) => {
  await start(page, [1440, 900]);
  await page.getByRole('link', { name: 'Daftar', exact: true }).click();
  const regions = await page.locator('.listing h3').allTextContents();
  expect(new Set(regions).size).toBe(regions.length);
  const padang = page.locator('.listing').getByRole('list', { name: 'Kota Padang', exact: true });
  await expect(padang.getByRole('listitem')).toHaveCount(10);
});

test.describe('without scripts', () => {
  test.use({ javaScriptEnabled: false });
  test('a phone shows the landmarks and reaches all places in the list', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(home);
    await expect(page.locator('.point a').first()).toBeHidden();
    await expect(page.locator('.places > li:not(.point) a').first()).toBeVisible();
    await page.getByRole('link', { name: 'Daftar', exact: true }).click();
    await expect(page.locator('.listing a')).toHaveCount(77);
    await page.locator('.listing a', { hasText: 'Candi Padang Roco' }).click();
    await expect(page).toHaveURL(home + 'tempat/candi-padang-roco/');
  });
});
