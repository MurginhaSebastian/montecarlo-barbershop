import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './e2e',
  reporter: [['list']],
  use: {
    baseURL: 'http://localhost:4329',
    // Edge ya viene con Windows: no hay que descargar navegadores.
    channel: 'msedge',
  },
  projects: [{ name: 'escritorio', use: { viewport: { width: 1440, height: 900 } } }],
  webServer: {
    command: 'npm run build && npx astro preview --port 4329',
    url: 'http://localhost:4329',
    timeout: 180_000,
    reuseExistingServer: false,
  },
});
