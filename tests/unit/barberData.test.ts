import { describe, expect, it } from 'vitest';
import { business, gallery, hero, intro, master, metrics, photoCredits, services, values } from '../../src/data/barberData';
import { waMeBase } from '../../src/lib/whatsapp';
import { SLOTS } from '../../scripts/placeholders.mjs';

describe('barberData', () => {
  it('servicios', () => {
    expect(services.map((s) => s.name)).toEqual([
      'Corte clásico / Fade', 'Arreglo de barba', 'Afeitado con toalla caliente', 'Diseño de bigote',
      'Limpieza facial', 'Lavado capilar', 'Corte infantil', 'Combo completo',
    ]);
    expect(new Set(services.map((s) => s.id)).size).toBe(8);
    expect(services.every((s) => Number.isFinite(s.price) && s.price > 0)).toBe(true);
    expect(services.every((s) => s.description.length > 0 && s.description.length <= 70)).toBe(true);
  });
  it('métricas, valores, galería y maestro', () => {
    expect(metrics.map((m) => [m.prefix, m.value])).toEqual([[undefined, 10], [undefined, 15], ['>', 20], ['>', 450]]);
    expect(values.map((v) => v.title)).toEqual(['Atención individual', 'Equipo de calidad', 'Asesoría gratuita']);
    expect(gallery.photos).toHaveLength(6);
    expect(master.points).toHaveLength(3);
  });
  it('el número de WhatsApp es válido', () => {
    expect(() => waMeBase(business.whatsapp)).not.toThrow();
  });
  it('todas las fotos tienen alt y nombre de archivo válido', () => {
    const photos = [
      hero.photo, ...intro.collage, intro.side, ...values.map((v) => v.photo), master.photo, ...gallery.photos,
    ];
    expect(photos).toHaveLength(15);
    for (const p of photos) {
      expect(p.alt.trim()).not.toBe('');
      expect(p.file).toMatch(/^[a-z0-9-]+\.(jpg|png)$/);
    }
  });
  it('los créditos de fotos apuntan a fotos de la web, sin repetirse y con licencia y fuente', () => {
    const files = SLOTS.map((s: { file: string }) => s.file);
    expect(new Set(photoCredits.map((c) => c.file)).size).toBe(photoCredits.length);
    for (const c of photoCredits) {
      expect(files).toContain(c.file);
      expect(c.author.trim()).not.toBe('');
      expect(c.license).toMatch(/^CC BY/);
      expect(c.licenseUrl).toMatch(/^https:\/\/creativecommons\.org\/licenses\//);
      expect(c.source).toMatch(/^https:\/\/commons\.wikimedia\.org\/wiki\/File:/);
    }
  });
});
