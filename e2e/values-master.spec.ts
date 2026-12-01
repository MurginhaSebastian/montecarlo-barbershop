import { test, expect } from '@playwright/test';
import { values, master } from '../src/data/barberData';

test('banner de valores con sus tres títulos', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('#valores h3')).toHaveText(values.map(v => v.title));
});

test('maestro: 3 diferenciales, la cita y una firma que se puede trazar', async ({ page }) => {
  await page.goto('/');
  const s = page.locator('#maestro');
  await expect(s.locator('li')).toHaveCount(3);
  await expect(s.locator('blockquote')).toContainText(master.quote);
  const path = s.locator('[data-signature] path').first();
  await expect(path).toHaveAttribute('fill', 'none');
  expect(await path.evaluate(p => (p as SVGPathElement).getTotalLength())).toBeGreaterThan(100);
});

for (const [width, max] of [[1440, 320], [390, 200]] as const) {
  test(`firma del maestro con el tamaño y la posición pedidos a ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/');
    const sig = page.locator('#maestro [data-signature]');
    expect((await sig.boundingBox())!.width).toBeLessThanOrEqual(max);
    expect(await sig.evaluate(e => getComputedStyle(e).position)).toBe('absolute');
  });
}
