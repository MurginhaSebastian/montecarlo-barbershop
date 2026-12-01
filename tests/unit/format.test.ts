import { describe, expect, it } from 'vitest';
import { formatPhone, formatPrice } from '../../src/lib/format';

describe('formatPrice', () => {
  it('usa espacio de no separación y decimales solo si hacen falta', () => {
    expect(formatPrice(35)).toBe('S/\u00A035');
    expect(formatPrice(35.5)).toBe('S/\u00A035.50');
  });
  it('rechaza importes inválidos', () => {
    expect(() => formatPrice(-1)).toThrow(RangeError);
    expect(() => formatPrice(Number.NaN)).toThrow(RangeError);
    expect(() => formatPrice(Infinity)).toThrow(RangeError);
  });
});

describe('formatPhone', () => {
  it('formatea números peruanos y deja el resto con +', () => {
    expect(formatPhone('51900000000')).toBe('+51 900 000 000');
    expect(formatPhone('+51 900 000 000')).toBe('+51 900 000 000');
    expect(formatPhone('15550001111')).toBe('+15550001111');
  });
});
