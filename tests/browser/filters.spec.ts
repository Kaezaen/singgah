import { test, expect, type Page } from '@playwright/test';

test.use({ javaScriptEnabled: true, reducedMotion: 'reduce' });

const home = '/sumatera-barat/';
const filters = [
  ['pantai', 'Pantai dan pulau', 16],
  ['air', 'Danau dan air terjun', 14],
  ['alam', 'Alam', 22],
  ['budaya', 'Budaya dan sejarah', 25],
] as const;
const sizes = [
  [360, 800],
  [390, 844],
  [768, 1024],
  [1024, 768],
  [1440, 900],
] as const;

async function start(page: Page, [width, height]: readonly [number, number], search = '') {
  await page.setViewportSize({ width, height });
  await page.goto(home + search);
  await expect(page.locator('.explorer[data-ready]')).toBeVisible();
  await page.evaluate(() => document.fonts.ready);
}
const opener = (page: Page) => page.getByRole('button', { name: /^Saring tempat: / });
const option = (page: Page, name: string) =>
  page
    .getByRole('group', { name: 'Saring tempat' })
    .getByRole('button', { name: new RegExp(`^${name} \\d+ tempat$`) });
const card = (page: Page) => page.locator('.card');
const camera = (page: Page) =>
  page.locator('.world').evaluate((world) => getComputedStyle(world).transform);

/** What each part of the page shows, by name. A group counts for all its members. */
const results = (page: Page) =>
  page.evaluate(() => {
    const seen = (selector: string) =>
      [...document.querySelectorAll<HTMLElement>(selector)].filter((item) =>
        item.checkVisibility(),
      );
    const grouped = seen('.group button').reduce(
      (sum, { textContent }) => sum + Number(textContent),
      0,
    );
    return {
      map: seen('.places a').length + grouped,
      list: document.querySelectorAll('.listing li').length,
      dimmed: document.querySelectorAll('.landmark[data-out]').length,
      landmarks: seen('.places > li:not(.point) > a').length,
    };
  });

/** Checks map, list, search, status and address against one filter. */
async function expectFilter(page: Page, id: string | null, name: string, count: number) {
  await expect(page).toHaveURL(home + (id ? `?kategori=${id}` : ''));
  await expect(page.locator('.filters [role=status]')).toHaveText(
    id ? `${name}, ${count} tempat ditampilkan` : 'Semua 77 tempat ditampilkan',
  );
  await expect.poll(async () => (await results(page)).map).toBe(count);
  const { list, dimmed, landmarks } = await results(page);
  expect(list).toBe(count);
  // All five landmarks stay. Those outside the filter lose their name and their link.
  expect(dimmed + landmarks).toBe(5);
  await expect(page.locator('.landmark img')).toHaveCount(5);
  const search = page.getByRole('searchbox');
  await search.focus();
  await expect(page.locator('.results li')).toHaveCount(count);
  await expect(page.locator('.results [role=status]')).toHaveText(
    `${count} tempat${id ? ` di ${name}` : ''}`,
  );
  await search.press('Escape');
  // The results open again only when the search gets the focus anew.
  await search.blur();
}

for (const size of sizes) {
  const [width, height] = size;
  const phone = width < 700;
  // The row of filters fits from here, as long as no card stands beside it.
  const wide = width >= 1000;

  test.describe(`pointer at ${width}x${height}`, () => {
    test.use({ hasTouch: phone });
    test('each filter applies everywhere and Back undoes it', async ({ page }) => {
      test.slow();
      await start(page, size);
      const still = await camera(page);
      const press = async (name: string) => {
        if (!wide) await (phone ? opener(page).tap() : opener(page).click());
        await (phone ? option(page, name).tap() : option(page, name).click());
      };
      for (const [id, name, count] of filters) {
        await press(name);
        await expectFilter(page, id, name, count);
        expect(await camera(page)).toBe(still);
      }
      for (const [id, name, count] of [...filters].slice(0, 3).reverse()) {
        await page.goBack();
        await expectFilter(page, id, name, count);
      }
      await page.goBack();
      await expectFilter(page, null, 'Semua', 77);
      await page.goForward();
      await expectFilter(page, ...filters[0]);
      await press('Semua');
      await expectFilter(page, null, 'Semua', 77);
      expect(await camera(page)).toBe(still);
    });
  });

  test(`filters answer to the keyboard and say what they are at ${width}x${height}`, async ({
    page,
  }) => {
    await start(page, size);
    await page.getByRole('link', { name: 'Daftar', exact: true }).focus();
    await page.keyboard.press('Tab');
    if (wide) {
      await expect(option(page, 'Semua')).toBeFocused();
      await expect(option(page, 'Semua')).toHaveAttribute('aria-pressed', 'true');
      await page.keyboard.press('Tab');
      await page.keyboard.press('Space');
      await expect(option(page, 'Pantai dan pulau')).toBeFocused();
    } else {
      await expect(opener(page)).toBeFocused();
      await expect(opener(page)).toHaveAccessibleName('Saring tempat: Semua, 77 tempat');
      await expect(opener(page)).toHaveAttribute('aria-expanded', 'false');
      await expect(option(page, 'Alam')).toBeHidden();
      // Escape closes the choices and nothing else.
      await page.keyboard.press('Enter');
      await expect(option(page, 'Alam')).toBeVisible();
      await page.keyboard.press('Tab');
      await page.keyboard.press('Escape');
      await expect(option(page, 'Alam')).toBeHidden();
      await expect(opener(page)).toBeFocused();
      await page.keyboard.press('Space');
      await page.keyboard.press('Tab');
      await page.keyboard.press('Tab');
      await expect(option(page, 'Pantai dan pulau')).toBeFocused();
      await page.keyboard.press('Enter');
      await expect(option(page, 'Alam')).toBeHidden();
      await expect(opener(page)).toBeFocused();
      await expect(opener(page)).toHaveAccessibleName('Saring tempat: Pantai dan pulau, 16 tempat');
      await page.keyboard.press('Enter');
    }
    await expect(option(page, 'Pantai dan pulau')).toHaveAttribute('aria-pressed', 'true');
    await expect(option(page, 'Semua')).toHaveAttribute('aria-pressed', 'false');
  });

  test(`no marker hides under a name or control with a filter at ${width}x${height}`, async ({
    page,
  }) => {
    for (const [id, , count] of filters) {
      await start(page, size, `?kategori=${id}`);
      await expect.poll(async () => (await results(page)).map).toBe(count);
      const faults = await page.evaluate(() => {
        const seen = (selector: string) =>
          [...document.querySelectorAll<HTMLElement>(selector)].filter((item) =>
            item.checkVisibility(),
          );
        const over = seen(
          '.places > li:not(.point) .label, .views, .filters, .controls, .scale-note, .search-field',
        ).map((item) => item.getBoundingClientRect());
        return seen('.point a, .group button').flatMap((marker) => {
          const box = marker.getBoundingClientRect();
          const hidden = over.some(
            (other) =>
              Math.min(box.right, other.right) - Math.max(box.left, other.left) > 1 &&
              Math.min(box.bottom, other.bottom) - Math.max(box.top, other.top) > 1,
          );
          return hidden ? [marker.getAttribute('aria-label') ?? marker.textContent] : [];
        });
      });
      expect(faults, id).toEqual([]);
      const targets = await page
        .locator('.filters button')
        .evaluateAll((all) =>
          all
            .filter((button) => button.checkVisibility())
            .map((button) => Math.round(button.getBoundingClientRect().height)),
        );
      expect(Math.min(...targets)).toBeGreaterThanOrEqual(44);
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
        true,
      );
    }
  });
}

test('a landmark outside the filter is scenery without a name, a link or a Tab stop', async ({
  page,
}) => {
  await start(page, [1440, 900], '?kategori=budaya');
  const outside = page.locator('.places > li:not(.point)', { hasText: 'Danau Maninjau' });
  await expect(outside).toBeHidden();
  await expect(page.locator('.landmark[data-out] img').first()).toHaveCSS('opacity', '0.45');
  const { x, y, width, height } = (await page
    .locator('.landmark[data-out] img')
    .first()
    .boundingBox())!;
  await page.mouse.click(x + width / 2, y + height / 2);
  await expect(card(page)).toHaveCount(0);
  await expect(page).toHaveURL(home + '?kategori=budaya');
});

test.describe('with an open card', () => {
  for (const size of [
    [390, 844],
    [1440, 900],
  ] as const) {
    const choose = async (page: Page, name: string) => {
      if (size[0] < 1440) await opener(page).click();
      await option(page, name).click();
    };

    test(`a filter keeps the card of its own places and closes others at ${size[0]}`, async ({
      page,
    }) => {
      await start(page, size, '?pilih=sumbar-lembah-harau');
      await expect(card(page).getByRole('heading')).toHaveText('Lembah Harau');
      const still = await camera(page);
      await choose(page, 'Alam');
      await expect(page).toHaveURL(home + '?kategori=alam&pilih=sumbar-lembah-harau');
      await expect(card(page)).toBeVisible();
      expect(await camera(page)).toBe(still);
      await choose(page, 'Budaya dan sejarah');
      await expect(card(page)).toHaveCount(0);
      await expect(page).toHaveURL(home + '?kategori=budaya');
      await page.goBack();
      await expect(card(page).getByRole('heading')).toHaveText('Lembah Harau');
      await expect(page).toHaveURL(home + '?kategori=alam&pilih=sumbar-lembah-harau');
      // Closing the card leaves the filter in place.
      await page.keyboard.press('Escape');
      await expect(card(page)).toHaveCount(0);
      await expect(page).toHaveURL(home + '?kategori=alam');
    });

    test(`the filter stays through a card and a reload at ${size[0]}`, async ({ page }) => {
      await start(page, size, '?kategori=air');
      await page.getByRole('link', { name: 'Daftar', exact: true }).click();
      await expect(page.locator('.listing')).toContainText(
        'Danau dan air terjun: 14 dari 77 tempat',
      );
      await page.locator('.listing a', { hasText: 'Danau Singkarak' }).click();
      await expect(page).toHaveURL(home + '?kategori=air&pilih=sumbar-danau-singkarak');
      await page.reload();
      await expect(card(page).getByRole('heading')).toHaveText('Danau Singkarak');
      await page.goBack();
      await expect(card(page)).toHaveCount(0);
      await expectFilter(page, 'air', 'Danau dan air terjun', 14);
    });
  }
});

test('with doubled text every filter still fits a small phone', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  const session = await page.context().newCDPSession(page);
  await session.send('Page.enable');
  await session.send('Page.setFontSizes', { fontSizes: { standard: 32, fixed: 26 } });
  await start(page, [360, 800], '?kategori=air');
  await opener(page).click();
  const cut = await page.locator('.filters button').evaluateAll((all) =>
    all
      .filter((button) => {
        const box = button.getBoundingClientRect();
        // The words a visitor sees, one by one. The number must stay in one piece.
        const texts = [...button.querySelectorAll('span:not(.unseen)'), button].flatMap((item) =>
          [...item.childNodes].filter((node) => node.nodeType === 3 && node.textContent!.trim()),
        );
        const spills = texts.some((node) => {
          const range = document.createRange();
          range.selectNodeContents(node);
          const words = range.getBoundingClientRect();
          const broken = /^\d+$/.test(node.textContent!) && range.getClientRects().length > 1;
          return broken || words.left < box.left || words.right > box.right;
        });
        return box.left < 0 || box.right > innerWidth || spills;
      })
      .map((button) => button.textContent),
  );
  expect(cut).toEqual([]);
  await option(page, 'Budaya dan sejarah').click();
  await page.getByRole('link', { name: 'Daftar', exact: true }).click();
  const [bar, list] = [
    await page.locator('.filters').boundingBox(),
    await page.locator('.listing').boundingBox(),
  ];
  expect(bar!.y + bar!.height).toBeLessThanOrEqual(list!.y);
});

test('a saved place outside the filter lifts it, and Back brings it back', async ({ page }) => {
  await page.addInitScript(() =>
    localStorage.setItem('singgah:simpanan:v1', '["sumbar-jam-gadang"]'),
  );
  await start(page, [1440, 900], '?kategori=air');
  await page.getByRole('button', { name: 'Simpanan' }).click();
  await page.locator('.listing a', { hasText: 'Jam Gadang' }).click();
  await expect(card(page).getByRole('heading')).toHaveText('Jam Gadang');
  await expect(page).toHaveURL(home + '?pilih=sumbar-jam-gadang');
  await expect.poll(async () => (await results(page)).map).toBe(77);
  await page.goBack();
  await expectFilter(page, 'air', 'Danau dan air terjun', 14);
});

test('addresses with an unknown or conflicting filter still open the map', async ({ page }) => {
  await start(page, [1440, 900], '?kategori=gunung');
  await expect.poll(async () => (await results(page)).map).toBe(77);
  // The picked place wins over a filter that leaves it out.
  await start(page, [1440, 900], '?kategori=air&pilih=sumbar-jam-gadang');
  await expect(card(page).getByRole('heading')).toHaveText('Jam Gadang');
  await expect(option(page, 'Semua')).toHaveAttribute('aria-pressed', 'true');
  await page.keyboard.press('Escape');
  await expect(page).toHaveURL(home);
});

test('a search without a match offers to lift the filter', async ({ page }) => {
  await start(page, [390, 844], '?kategori=pantai');
  const search = page.getByRole('searchbox');
  await search.fill('jam gadang');
  await expect(page.getByText('Tidak ada tempat yang cocok di Pantai dan pulau.')).toBeVisible();
  await page.getByRole('button', { name: 'Hapus filter' }).click();
  await expect(search).toBeFocused();
  await expect(page.locator('.results li')).toHaveCount(1);
  await expect(page).toHaveURL(home);
  await search.press('Enter');
  await expect(card(page).getByRole('heading')).toHaveText('Jam Gadang');
});

test('Kepulauan Mentawai stands with its own regency in the list', async ({ page }) => {
  await start(page, [1440, 900]);
  await page.getByRole('link', { name: 'Daftar', exact: true }).click();
  const mentawai = page
    .locator('.listing')
    .getByRole('list', { name: 'Kabupaten Kepulauan Mentawai' });
  await expect(mentawai.getByRole('listitem')).toHaveCount(5);
});
