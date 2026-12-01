import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const all = <T extends Element = HTMLElement>(sel: string, root: ParentNode = document) =>
  Array.from(root.querySelectorAll<T>(sel));

function hero() {
  const navItems = all('[data-nav-item]');
  const lines = all('[data-hero-line]');
  const fades = all('[data-hero-fade]');
  const bg = all('[data-hero-bg]');
  gsap.set(navItems, { y: -16, autoAlpha: 0 });
  gsap.set(lines, { yPercent: 110 });
  gsap.set(fades, { y: 20, autoAlpha: 0 });
  gsap.set(bg, { scale: 1.1 });
  document.documentElement.classList.remove('js-anim');
  gsap.timeline()
    .to(navItems, { y: 0, autoAlpha: 1, stagger: 0.06, duration: 0.6, ease: 'power3.out', clearProps: 'transform' })
    .to(bg, { scale: 1, duration: 2.2, ease: 'power2.out', clearProps: 'transform' }, '<')
    .to(lines, { yPercent: 0, stagger: 0.12, duration: 1, ease: 'power4.out' })
    .to(fades, { y: 0, autoAlpha: 1, stagger: 0.08, duration: 0.7, ease: 'power3.out', clearProps: 'transform' });
}

function counters() {
  all('[data-counter]').forEach((el) => {
    gsap.from(el, {
      textContent: 0, snap: { textContent: 1 }, duration: 2, ease: 'power3.out',
      scrollTrigger: { trigger: el, start: 'top 85%', once: true },
    });
  });
}

function reveals() {
  const offs = all('[data-reveal-group]').map((group) => {
    const items = all('[data-reveal]', group);
    const shown = new Set<Element>();
    const show = (els: Element[]) => {
      const todo = els.filter((e) => !shown.has(e));
      todo.forEach((e) => shown.add(e));
      if (todo.length) gsap.to(todo, { autoAlpha: 1, y: 0, stagger: 0.08, duration: 0.8, ease: 'power3.out', clearProps: 'transform' });
    };
    gsap.set(items, { autoAlpha: 0, y: 40 });
    ScrollTrigger.batch(items, { start: 'top 88%', once: true, onEnter: show });
    // Carga con ancla o scroll restaurado: lo que ya quedó por encima, o no puede llegar a "top 88%", se revela igual
    const sweep = () => show(items.filter((e) => e.getBoundingClientRect().top < innerHeight * 0.88));
    ScrollTrigger.addEventListener('refresh', sweep);
    const end = ScrollTrigger.create({ start: 'max', onEnter: () => show(items), onRefresh: (st) => st.progress === 1 && show(items) });
    return () => { ScrollTrigger.removeEventListener('refresh', sweep); end.kill(); };
  });
  return () => offs.forEach((off) => off());
}

function signature() {
  all<SVGPathElement>('[data-signature] path').forEach((path) => {
    const len = path.getTotalLength();
    gsap.set(path, { strokeDasharray: len, strokeDashoffset: len });
    gsap.to(path, {
      strokeDashoffset: 0, ease: 'none',
      scrollTrigger: { trigger: '#maestro', start: 'top 70%', end: 'center center', scrub: true },
    });
  });
}

function parallax() {
  all('[data-parallax]').forEach((el) => {
    gsap.to(el, {
      yPercent: -12 * Number(el.dataset.parallax || 1), ease: 'none',
      scrollTrigger: { trigger: '#nosotros', start: 'top bottom', end: 'bottom top', scrub: 1.2 },
    });
  });
}

function magnetic() {
  const offs = all('[data-magnetic]').map((el) => {
    const xTo = gsap.quickTo(el, 'x', { duration: 0.4, ease: 'power3' });
    const yTo = gsap.quickTo(el, 'y', { duration: 0.4, ease: 'power3' });
    const clamp = gsap.utils.clamp(-10, 10);
    const move = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      xTo(clamp((e.clientX - (r.left + r.width / 2)) * 0.25));
      yTo(clamp((e.clientY - (r.top + r.height / 2)) * 0.25));
    };
    // clearProps deja el botón sin transform en reposo
    const leave = () => gsap.to(el, { x: 0, y: 0, duration: 0.4, ease: 'power3.out', overwrite: true, clearProps: 'transform' });
    el.addEventListener('pointermove', move);
    el.addEventListener('pointerleave', leave);
    return () => {
      el.removeEventListener('pointermove', move);
      el.removeEventListener('pointerleave', leave);
      gsap.set(el, { clearProps: 'transform' });
    };
  });
  return () => offs.forEach((off) => off());
}

export function initAnimations(): gsap.MatchMedia {
  const mm = gsap.matchMedia();
  mm.add('(prefers-reduced-motion: no-preference)', () => {
    hero(); counters(); signature();
    return reveals();
  });
  mm.add('(prefers-reduced-motion: no-preference) and (min-width: 1024px)', parallax);
  mm.add('(prefers-reduced-motion: no-preference) and (hover: hover) and (pointer: fine)', magnetic);
  document.fonts.ready.then(() => ScrollTrigger.refresh());
  addEventListener('load', () => {
    ScrollTrigger.refresh();
    // refresh() hace scrollTo(0,0) y cancela el salto al ancla del navegador si este aún no ocurrió: lo repetimos
    // solo si el salto se perdió (scrollY ~0): si ya hay scroll, el usuario se movió y no hay que devolverlo
    if (location.hash && scrollY < 1) document.getElementById(location.hash.slice(1))?.scrollIntoView({ behavior: 'instant' });
  });
  return mm;
}
