import { describe, expect, it } from 'vitest';
import { business, gallery, hero, intro, master, metrics, photoCredits, services, values } from '../../src/data/barberData';
import { waMeBase } from '../../src/lib/whatsapp';
import { SLOTS } from '../../scripts/placeholders.mjs';

describe('barberData', () => {
  it('servicios', () => {
    expect(services.map((s) => s.name)).toEqual([
      'Degradado (Fade)', 'Taper fade', 'Buzz cut', 'Corte militar (Crew cut)', 'French crop',
      'Mullet', 'Mohicano', 'Corte a tijera', 'Perfilado de barba', 'Perfilado de ceja',
    ]);
    expect(new Set(services.map((s) => s.id)).size).toBe(10);
    expect(services.map(s => s.index)).toEqual(['01', '02', '03', '04', '05', '06', '07', '08', '09', '10']);
    expect(services.slice(0, 8).every(s => s.category === 'Cortes de cabello')).toBe(true);
    expect(services.slice(8).every(s => s.category === 'Servicios complementarios')).toBe(true);
    expect(services.every((s) => Number.isFinite(s.price) && s.price > 0)).toBe(true);
    expect(services.every(s => s.description.trim().length > 0)).toBe(true);
    for (const { photo } of services) {
      expect(photo.alt).not.toBe('');
      expect(SLOTS).toContainEqual(expect.objectContaining({ file: photo.file, width: 900, height: 1200 }));
    }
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
