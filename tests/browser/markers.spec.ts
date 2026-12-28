import { test, expect, type Page } from '@playwright/test';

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
const markers = '.places > li:not([data-shared]) > a, .group button';
const landmarkNames = '.places > li:not(.point) .label';
const controls = '.views, .controls, .scale-note, .search-field';

async function start(page: Page, [width, height]: readonly [number, number], address = home) {
  await page.setViewportSize({ width, height });
  await page.goto(address);
  await expect(page.locator('.explorer[data-ready]')).toBeVisible();
  await page.evaluate(() => document.fonts.ready);
}
const card = (page: Page) => page.locator('.card');
const point = (page: Page, name: string) => page.locator('.point a', { hasText: name });

/** Pairs of elements that overlap by more than a rounding error. */
const overlaps = (page: Page, one: string, other: string) =>
  page.evaluate(
    ([one, other]) => {
      const all = (selector: string) =>
        [...document.querySelectorAll<HTMLElement>(selector)].filter(
          (element) => element.checkVisibility() && element.getClientRects().length,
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
      const x = small ? box.left + 22 : (box.left + box.right) / 2;
      const y = small ? box.top + 20 : (box.top + box.bottom) / 2;
      const map = document.querySelector('.map')!.getBoundingClientRect();
      if (x < 0 || x > innerWidth || y < map.top || y > innerHeight) return [];
      const group = element.getAttribute('aria-label');
      return [{ name: group ?? element.textContent!, group: Boolean(group), x, y }];
    }),
  );

for (const size of sizes) {
  const [width, height] = size;
  const phone = width < 700;

  test(`markers keep off names and controls at ${width}x${height}`, async ({ page }) => {
    await start(page, size);
    const small = '.point:not([data-shared]) a, .group button';
    expect(await overlaps(page, small, `${landmarkNames}, ${controls}`)).toEqual([]);
    const shown = (await inView(page)).length;
    expect(shown).toBeGreaterThan(phone ? 24 : 40);
    // Before a visitor acts, only the landmarks are named.
    await expect(page.locator('[data-named]')).toHaveCount(0);
  });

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

test('Air Terjun Proklamator keeps off Jam Gadang at 1440x900', async ({ page }) => {
  await start(page, [1440, 900]);
  const label = point(page, 'Air Terjun Proklamator').locator('.label');
  await point(page, 'Air Terjun Proklamator').hover();
  await expect(label).toHaveCSS('opacity', '1');
  expect(await overlaps(page, '[data-named] .label', landmarkNames)).toEqual([]);
  await point(page, 'Air Terjun Proklamator').click();
  await expect(card(page)).toBeVisible();
  await expect(label).toHaveCSS('opacity', '1');
  expect(await overlaps(page, '[data-named] .label', landmarkNames)).toEqual([]);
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
  test(`no name of a picked place covers a landmark name at ${size[0]}`, async ({ page }) => {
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
      await page.keyboard.press('Escape');
    }
  });

  test(`names that appear while zooming keep clear at ${size[0]}`, async ({ page }) => {
    await start(page, size);
    for (let step = 0; step < 3; step++) {
      await page.getByRole('button', { name: 'Perbesar' }).click();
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

test('groups wait until a drag or a wheel zoom is over', async ({ page }) => {
  await start(page, [390, 844]);
  await page.getByRole('button', { name: 'Perbesar' }).click();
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
  await page.mouse.up();
  const groups = await page.locator('.group').count();
  for (let i = 0; i < 4; i++) await page.mouse.wheel(0, -120);
  await expect.poll(() => page.locator('.group').count()).toBeLessThan(groups);
});

test('the focus follows its place into a group when the map zooms out', async ({ page }) => {
  await start(page, [390, 844], home + '?pilih=sumbar-pantai-gandoriah');
  await page.keyboard.press('Escape');
  await expect(page.locator(':focus')).toHaveAccessibleName('2 tempat, termasuk Pantai Gandoriah');
  await page.keyboard.press('Enter');
  await expect(page.locator(':focus')).toHaveAccessibleName('Pantai Gandoriah');
  await page.mouse.move(200, 500);
  for (let i = 0; i < 6; i++) await page.mouse.wheel(0, 300);
  await expect(page.locator(':focus')).toHaveAccessibleName('2 tempat, termasuk Pantai Gandoriah');
});

test('a group that cannot split opens the list with its members', async ({ page }) => {
  // As narrow as a phone with strongly enlarged text.
  await start(page, [300, 600]);
  for (let i = 0; i < 4; i++) await page.getByRole('button', { name: 'Perbesar' }).click();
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
