import { buildWhatsAppUrl, inquiryMessage } from '../lib/whatsapp';

export function initInquiryForm(form: HTMLFormElement): void {
  const { phone = '', business = '' } = form.dataset;
  const input = form.querySelector<HTMLInputElement>('#consulta')!;
  const error = form.querySelector<HTMLElement>('#consulta-error')!;
  form.noValidate = true; // sin JS actúa el `required` nativo
  const clear = () => { error.hidden = true; input.removeAttribute('aria-invalid'); };
  input.addEventListener('input', clear);
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const msg = inquiryMessage(business, input.value);
    if (msg === null) {
      error.hidden = false;
      input.setAttribute('aria-invalid', 'true');
      input.focus();
      return;
    }
    clear();
    window.open(buildWhatsAppUrl(phone, msg), '_blank', 'noopener');
  });
}
