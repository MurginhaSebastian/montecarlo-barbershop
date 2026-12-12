import { test, expect } from '@playwright/test';

test('portada y Servicios quedan libres de herramientas y grabados Riviera', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('#inicio [data-riviera-tool], #inicio [data-engraving]')).toHaveCount(0);
  await expect(page.locator('#servicios [data-riviera-tool], #servicios [data-engraving]')).toHaveCount(0);
});

for (const [anchor, scene] of [['maestro','atelier'],['galeria','circuit'],['contacto','colophon']]) {
  test(`el grabado se completa al abrir #${anchor}`, async ({ page }) => {
    await page.goto('/#' + anchor);
    const engraving = page.locator(`[data-engraving="${scene}"]`);
    await engraving.scrollIntoViewIfNeeded();
    await expect(engraving.locator('path').last()).toHaveCSS('stroke-dashoffset','0px');
    await expect(engraving.locator('[data-detail] path').first()).toHaveCSS('stroke-dashoffset','0px');
  });
}

test('sin JavaScript los grabados están completos y las herramientas en reposo', async ({ browser }) => {
  const page = await browser.newPage({javaScriptEnabled:false,viewport:{width:1440,height:900}});
  await page.goto('http://localhost:4329/');
  expect(await page.locator('[data-engraving]').evaluateAll(nodes => nodes.map(node => node.getAttribute('data-engraving'))))
    .toEqual(['salon','atelier','circuit','colophon']);
  await expect(page.locator('[data-engraving] g').first()).toHaveCSS('fill-opacity','1');
  await expect(page.locator('[data-engraving] path').first()).toHaveCSS('stroke-dasharray','none');
  await expect(page.locator('[data-riviera-tool] img').first()).toHaveCSS('animation-name','none');
  await page.close();
});
