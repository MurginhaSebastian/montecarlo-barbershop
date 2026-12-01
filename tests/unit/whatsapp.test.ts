import { describe, expect, it } from 'vitest';
import { bookingMessage, buildWhatsAppUrl, inquiryMessage, waMeBase } from '../../src/lib/whatsapp';

const N = 'Montecarlo Barbershop';

describe('waMeBase', () => {
  it('deja solo dígitos', () => {
    expect(waMeBase('+51 900 000 000')).toBe('https://wa.me/51900000000');
  });
  it('rechaza números inválidos', () => {
    expect(() => waMeBase('123')).toThrow('Número de WhatsApp inválido: 123');
    expect(() => waMeBase('1234567890123456')).toThrow('Número de WhatsApp inválido');
  });
});

describe('buildWhatsAppUrl', () => {
  it('codifica el mensaje', () => {
    expect(buildWhatsAppUrl('51900000000', 'Hola')).toBe('https://wa.me/51900000000?text=Hola');
    expect(buildWhatsAppUrl('51900000000', 'Año & niño #1\nok')).toBe(
      'https://wa.me/51900000000?text=A%C3%B1o%20%26%20ni%C3%B1o%20%231%0Aok',
    );
  });
});

describe('mensajes', () => {
  it('reserva sin y con servicio', () => {
    expect(bookingMessage(N)).toBe('Hola Montecarlo Barbershop, quiero reservar una cita.');
    expect(bookingMessage(N, { name: 'Corte clásico / Fade', price: 35 })).toBe(
      'Hola Montecarlo Barbershop, quiero reservar: Corte clásico / Fade (S/\u00A035).',
    );
  });
  it('consulta: vacía da null, si no recorta', () => {
    expect(inquiryMessage(N, '   ')).toBeNull();
    expect(inquiryMessage(N, '  ¿Atienden el domingo?  ')).toBe(
      'Hola Montecarlo Barbershop, tengo una consulta: ¿Atienden el domingo?',
    );
  });
});
