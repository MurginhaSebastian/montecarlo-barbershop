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

