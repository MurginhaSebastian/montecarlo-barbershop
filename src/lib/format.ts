export function formatPrice(amount: number): string {
  if (!Number.isFinite(amount) || amount < 0) throw new RangeError(`Importe inválido: ${amount}`);
  return `S/ ${amount.toFixed(Number.isInteger(amount) ? 0 : 2)}`;
}

export function formatPhone(phone: string): string {
  const digits = phone.replace(/\D/g, '');
  const pe = /^51(\d{3})(\d{3})(\d{3})$/.exec(digits);
  return pe ? `+51 ${pe[1]} ${pe[2]} ${pe[3]}` : `+${digits}`;
}
