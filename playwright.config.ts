import { defineConfig } from '@playwright/test';

const host = '127.0.0.1';
function preview(command: string, port: number) {
  return {
    // Astro normally tracks one preview per project. These two are owned by Playwright.
    command: `pnpm ${command} --ignore-lock --host ${host} --port ${port}`,
    url: `http://${host}:${port}/sumatera-barat/`,
    reuseExistingServer: false,
    timeout: 60000,
  };
}

export default defineConfig({
  testDir: './tests/browser',
  // Every test opens its own page, so none depends on another.
  fullyParallel: true,
  webServer: [preview('preview:demo', 4331), preview('preview', 4332)],
  use: { baseURL: 'http://127.0.0.1:4331', javaScriptEnabled: false, trace: 'retain-on-failure' },
  reporter: 'list',
});
