export function initMenu(onToggle?: (open: boolean) => void) {
  const toggle = document.querySelector<HTMLButtonElement>('#menu-toggle');
  const menu = document.querySelector<HTMLElement>('#menu-movil');
  if (!toggle || !menu) return;
  const label = toggle.querySelector<HTMLElement>('[data-label]');
  const root = document.documentElement;
  const behind = document.querySelectorAll<HTMLElement>('main, footer');

  const set = (open: boolean, restoreFocus = false) => {
    menu.hidden = !open;
    toggle.setAttribute('aria-expanded', String(open));
    if (label) label.textContent = open ? 'Cerrar menú' : 'Abrir menú';
    root.style.overflow = open ? 'hidden' : '';
    behind.forEach((el) => { el.inert = open; });
    if (open) menu.querySelector<HTMLElement>('a')?.focus();
    else if (restoreFocus) toggle.focus();
    onToggle?.(open);
  };
  const isOpen = () => !menu.hidden;

  toggle.addEventListener('click', () => set(!isOpen()));
  menu.addEventListener('click', (e) => { if ((e.target as Element).closest('a')) set(false); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && isOpen()) set(false, true); });
  matchMedia('(min-width: 1024px)').addEventListener('change', (e) => { if (e.matches && isOpen()) set(false); });
  return () => { if (isOpen()) set(false); };
}
