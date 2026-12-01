import { test, expect } from '@playwright/test';
import { business } from '../src/data/barberData';
import { waMeBase, buildWhatsAppUrl, inquiryMessage } from '../src/lib/whatsapp';

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    (window as any).__abiertas = [];
    window.open = ((u: string) => { (window as any).__abiertas.push(u); return null; }) as typeof window.open;
  });
  await page.goto('/');
});

test('horario, dirección y alternativa sin JS', async ({ page }) => {
  const f = page.locator('#contacto');
  await expect(f.locator('[data-hours] li')).toHaveCount(business.hours.length);
  await expect(f).toContainText(business.address.district);
  await expect(f.locator('form[data-inquiry-form]')).toHaveAttribute('action', waMeBase(business.whatsapp));
  await expect(f.locator('#consulta')).toHaveAttribute('name', 'text');
});

test('consulta vacía muestra el error y no abre WhatsApp', async ({ page }) => {
  await page.locator('#consulta').fill('   ');
  await page.getByRole('button', { name: /enviar por whatsapp/i }).click();
  await expect(page.locator('#consulta-error')).toHaveText('Escribe tu consulta antes de enviarla.');
  await expect(page.locator('#consulta')).toHaveAttribute('aria-invalid', 'true');
  expect(await page.evaluate(() => (window as any).__abiertas)).toEqual([]);
});

test('consulta con tildes y símbolos abre WhatsApp con el texto exacto', async ({ page }) => {
  const texto = '¿Atienden el domingo? Precio & horario #1';
  await page.locator('#consulta').fill(texto);
  await page.getByRole('button', { name: /enviar por whatsapp/i }).click();
  expect(await page.evaluate(() => (window as any).__abiertas))
    .toEqual([buildWhatsAppUrl(business.whatsapp, inquiryMessage(business.name, texto)!)]);
  await expect(page.locator('#consulta-error')).toBeHidden();
});
