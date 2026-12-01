import type { Page } from '@playwright/test';

export const WIDTHS = [320, 390, 768, 1024, 1440];

export async function scrollThrough(page: Page) {
  let last = -1;
  for (;;) {
    await page.mouse.wheel(0, 400);
    await page.waitForTimeout(80);
    const y = await page.evaluate(() => Math.round(window.scrollY));
    if (y === last) break;
    last = y;
  }
}

export const decodeText = (href: string) => decodeURIComponent(href.split('text=')[1]);
