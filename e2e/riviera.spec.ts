import { test, expect } from '@playwright/test';

for (const [width,height] of [[390,844],[1023,768],[1024,768],[1280,720],[1440,900]]) {
  test(`decoración de portada a ${width}px`, async ({ page }, info) => {
    await page.setViewportSize({width,height});
    const renders: string[] = [];
    page.on('response', response => {
      if (/(shears|clipper|razor|comb|brush)-(320|640).*webp/.test(response.url())) renders.push(response.url());
    });
    await page.goto('/');
    const tools = page.locator('#inicio [data-riviera-tool]');
    await expect(tools).toHaveCount(3);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
    const cta = page.locator('#inicio [data-magnetic]');
    await cta.click({trial:true});
    if (width < 1024) {
      for (const tool of await tools.all()) await expect(tool).toBeHidden();
      await expect(page.locator('#inicio .engraving')).toBeHidden();
      expect(renders).toHaveLength(0);
      return;
    }
    await page.evaluate(() => window.scrollTo({top:0,behavior:'instant'}));
    await expect(page.locator('#inicio [data-hero-bg]')).toHaveCSS('transform','none');
    const before = [];
    for (const tool of await tools.all()) {
      await expect(tool).toBeInViewport({ratio:0.60});
      await expect.poll(() => tool.locator("img").evaluate(el => (el as HTMLImageElement).naturalWidth)).toBeGreaterThan(1);
      before.push(await tool.evaluate(el => (el as HTMLElement).style.transform));
    }
    await page.screenshot({path:info.outputPath('inicio.png')});
    await page.evaluate(() => window.scrollTo({top:innerHeight/2,behavior:'instant'}));
    for (const [i,tool] of (await tools.all()).entries()) {
      await expect.poll(() => tool.evaluate(el => (el as HTMLElement).style.transform)).not.toBe(before[i]);
    }
    await page.screenshot({path:info.outputPath('scroll.png')});
    const instruments = page.locator('[data-engraving="instruments"]');
    await instruments.evaluate(el => window.scrollTo({top:scrollY + el.getBoundingClientRect().top - 120,behavior:'instant'}));
    await page.screenshot({path:info.outputPath('trazo-inicio.png')});
    await expect.poll(() => instruments.locator('path').first().evaluate(el => parseFloat(getComputedStyle(el).strokeDashoffset))).toBeLessThan(1);
    await page.screenshot({path:info.outputPath('trazo-en-curso.png')});
    await expect(instruments.locator('path').last()).toHaveCSS('stroke-dashoffset','0px');
    await page.screenshot({path:info.outputPath('trazo-final.png')});
    await page.setViewportSize({width:1023,height});
    await expect(tools.first()).toBeHidden();
    await page.setViewportSize({width,height});
    await expect(tools.first()).not.toHaveCSS('transform','none');
    await page.emulateMedia({reducedMotion:'reduce'});
    for (const tool of await tools.all()) {
      await expect(tool).toHaveCSS('transform','none');
      await expect(tool.locator('img')).toHaveCSS('animation-name','none');
    }
  });
}


for (const [anchor, scene] of [['servicios','instruments'],['maestro','atelier'],['galeria','circuit'],['contacto','colophon']]) {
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
    .toEqual(['monaco','salon','instruments','atelier','circuit','colophon']);
  await expect(page.locator('[data-engraving] g').first()).toHaveCSS('fill-opacity','1');
  await expect(page.locator('[data-engraving] path').first()).toHaveCSS('stroke-dasharray','none');
  await expect(page.locator('[data-riviera-tool] img').first()).toHaveCSS('animation-name','none');
  await page.close();
});

test('la panorámica de Mónaco se dibuja al recargar la portada sin desplazarse', async ({ page }) => {
  await page.goto('/');
  await page.reload();
  const monaco = page.locator('[data-engraving="monaco"]');
  const first = monaco.locator('[data-outline] path').first();
  await expect.poll(() => first.evaluate(path => {
    const remaining = parseFloat(getComputedStyle(path).strokeDashoffset);
    return !!(path as SVGPathElement).style.strokeDasharray && remaining < (path as SVGPathElement).getTotalLength();
  }), {timeout:2000}).toBe(true);
  const last = monaco.locator('[data-finish] path').last();
  await expect.poll(() => last.evaluate(path => (path as SVGPathElement).style.strokeDashoffset)).toMatch(/^0(px)?$/);
  expect(await page.evaluate(() => scrollY)).toBe(0);
});

