// Paints the static Singgah artwork and exports local WebP files.
// Usage: pnpm art              repaint every scene
//        pnpm art cover-wide   repaint the named scenes only
import { chromium } from '@playwright/test';
import { mkdir, writeFile } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const root = resolve(here, '..');
const only = process.argv.slice(2);
const origin = 'http://art.local/';

const browser = await chromium.launch();

async function openStudio() {
  const page = await browser.newPage();
  await page.route(origin + '**', (route) => {
    const path = new URL(route.request().url()).pathname;
    return path === '/'
      ? route.fulfill({ contentType: 'text/html', body: '<!doctype html><title>art</title>' })
      : route.fulfill({ path: join(here, path) });
  });
  await page.goto(origin);
  return page;
}

async function paint({ name, folder }) {
  // A fresh page per scene keeps repeated exports byte for byte identical.
  const page = await openStudio();
  const files = await page.evaluate(async (scene) => {
    const { scenes, exportScene } = await import('/scenes.js');
    return exportScene(scenes[scene]);
  }, name);
  await page.close();
  for (const { width, height, base64 } of files) {
    const target = join(root, folder, `${name}-${width}.webp`);
    const bytes = Buffer.from(base64, 'base64');
    await mkdir(dirname(target), { recursive: true });
    await writeFile(target, bytes);
    console.log(`${name} ${width}x${height} ${bytes.length} bytes`);
  }
}

try {
  const first = await openStudio();
  const queue = (
    await first.evaluate(async () => {
      const { scenes } = await import('/scenes.js');
      return Object.entries(scenes).map(([name, { folder }]) => ({ name, folder }));
    })
  ).filter(({ name }) => !only.length || only.includes(name));
  if (!queue.length) throw new Error(`Unknown scene: ${only.join(', ')}`);
  // Three at a time keeps memory modest.
  await Promise.all(
    [1, 2, 3].map(async () => {
      while (queue.length) await paint(queue.shift());
    }),
  );
} finally {
  await browser.close();
}
