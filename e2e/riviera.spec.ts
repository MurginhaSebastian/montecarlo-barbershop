import { test, expect } from '@playwright/test';

for (const [width,height] of [[390,844],[1023,768],[1024,768],[1280,720],[1440,900]]) {
  test(`decoración de portada a ${width}px`, async ({ page }, info) => {
    await page.setViewportSize({width,height});
    await page.goto('/');
    const tools = page.locator('#inicio [data-riviera-tool]');
    await expect(tools).toHaveCount(3);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
    const cta = page.locator('#inicio [data-magnetic]');
    await cta.click({trial:true});
    if (width < 1024) {
      for (const tool of await tools.all()) await expect(tool).toBeHidden();
      await expect(page.locator('#inicio .engraving')).toBeHidden();
      return;
    }
    await page.evaluate(() => window.scrollTo({top:0,behavior:'instant'}));
    await expect(page.locator('#inicio [data-hero-bg]')).toHaveCSS('transform','none');
    const before = [];
    for (const tool of await tools.all()) {
      await expect(tool).toBeInViewport({ratio:0.8});
      before.push(await tool.evaluate(el => (el as HTMLElement).style.transform));
    }
    await page.screenshot({path:info.outputPath('inicio.png')});
    await page.evaluate(() => window.scrollTo({top:innerHeight/2,behavior:'instant'}));
    for (const [i,tool] of (await tools.all()).entries()) {
      await expect.poll(() => tool.evaluate(el => (el as HTMLElement).style.transform)).not.toBe(before[i]);
    }
    await page.screenshot({path:info.outputPath('scroll.png')});
    const arcade = page.locator('[data-engraving="arcade"]');
    await arcade.evaluate(el => window.scrollTo({top:scrollY + el.getBoundingClientRect().top - 120,behavior:'instant'}));
    await page.screenshot({path:info.outputPath('trazo-inicio.png')});
    await expect.poll(() => arcade.locator('path').first().evaluate(el => parseFloat(getComputedStyle(el).strokeDashoffset))).toBeLessThan(1);
    await page.screenshot({path:info.outputPath('trazo-en-curso.png')});
    await expect(arcade.locator('path').last()).toHaveCSS('stroke-dashoffset','0px');
    await page.screenshot({path:info.outputPath('trazo-final.png')});
    await page.setViewportSize({width:1023,height});
    await expect(tools.first()).toBeHidden();
    await page.setViewportSize({width,height});
    await expect(tools.first()).not.toHaveCSS('transform','none');
    await page.emulateMedia({reducedMotion:'reduce'});
    for (const tool of await tools.all()) {
      await expect(tool).toHaveCSS('transform','none');
      await expect(tool.locator('svg')).toHaveCSS('animation-name','none');
    }
  });
}


for (const [anchor, scene] of [['servicios','arcade'],['maestro','terrace'],['galeria','coast'],['contacto','harbor']]) {
  test(`el grabado se completa al abrir #${anchor}`, async ({ page }) => {
    await page.goto('/#' + anchor);
    const engraving = page.locator(`[data-engraving="${scene}"]`);
    await engraving.scrollIntoViewIfNeeded();
    await expect(engraving.locator('path').last()).toHaveCSS('stroke-dashoffset','0px');
    const ids = await page.locator('[data-riviera-tool] linearGradient').evaluateAll(nodes => nodes.map(n => n.id));
    expect(new Set(ids).size).toBe(ids.length);
  });
}

test('sin JavaScript los grabados están completos y las herramientas en reposo', async ({ browser }) => {
  const page = await browser.newPage({javaScriptEnabled:false,viewport:{width:1440,height:900}});
  await page.goto('http://localhost:4329/');
  await expect(page.locator('[data-engraving]')).toHaveCount(6);
  await expect(page.locator('[data-engraving] path').first()).toHaveCSS('stroke-dasharray','none');
  await expect(page.locator('[data-riviera-tool] svg').first()).toHaveCSS('animation-name','none');
  await page.close();
});
