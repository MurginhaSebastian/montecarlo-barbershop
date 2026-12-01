import { test, expect } from '@playwright/test';
test('la página carga en español con el nombre del negocio', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('html')).toHaveAttribute('lang', 'es');
  await expect(page).toHaveTitle(/Montecarlo Barbershop/);
});
