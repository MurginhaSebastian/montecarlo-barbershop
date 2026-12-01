import type { Service } from '../domain/barbershop';
import { formatPrice } from './format';

export function waMeBase(phone: string): string {
  const digits = phone.replace(/\D/g, '');
  if (digits.length < 8 || digits.length > 15) throw new Error(`Número de WhatsApp inválido: ${phone}`);
  return `https://wa.me/${digits}`;
}

export function buildWhatsAppUrl(phone: string, message: string): string {
  return `${waMeBase(phone)}?text=${encodeURIComponent(message)}`;
}

export function bookingMessage(businessName: string, service?: Pick<Service, 'name' | 'price'>): string {
  return service
    ? `Hola ${businessName}, quiero reservar: ${service.name} (${formatPrice(service.price)}).`
    : `Hola ${businessName}, quiero reservar una cita.`;
}

export function inquiryMessage(businessName: string, text: string): string | null {
  const t = text.trim();
  return t ? `Hola ${businessName}, tengo una consulta: ${t}` : null;
}
