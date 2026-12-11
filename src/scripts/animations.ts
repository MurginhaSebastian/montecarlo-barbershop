import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { HERO_FRAME_COUNT, mountHeroSequence } from './hero-sequence';

gsap.registerPlugin(ScrollTrigger);

const all = <T extends Element = HTMLElement>(sel: string, root: ParentNode = document) =>
  Array.from(root.querySelectorAll<T>(sel));

function navigationEntrance() {
  // Solo los visibles: los del menÃº mÃ³vil y los display:none no deben sumar stagger
  const navItems = all('[data-nav-item]').filter((el) => !el.closest('#menu-movil') && el.getClientRects().length > 0);
  gsap.set(navItems, { y: -16, opacity: 0 });
  gsap.to(navItems, { y: 0, opacity: 1, stagger: 0.04, duration: 0.5, ease: 'power3.out', clearProps: 'transform' });
}

function navigationBackdrop() {
  const header = document.querySelector<HTMLElement>('[data-site-header]');
  if (!header) return;

  const sync = (trigger: ScrollTrigger) => header.toggleAttribute('data-nav-scrolled', trigger.scroll() >= trigger.start);
  ScrollTrigger.create({
    trigger: '#nosotros',
    start: () => `top top+=${header.offsetHeight}`,
    end: 'max',
    onToggle: sync,
    onRefresh: sync,
  });
}

function heroEntrance() {
  gsap.timeline()
    .fromTo('#inicio [data-hero-line]', { y: 16, opacity: 0 }, {
      y: 0, opacity: 1, duration: 0.55, ease: 'power3.out', clearProps: 'transform,opacity',
    })
    .fromTo('#inicio [data-hero-stage]', { y: 12 }, {
      y: 0, duration: 0.65, ease: 'power3.out', clearProps: 'transform',
    }, 0.12);
}

function heroScroll() {
  gsap.timeline({
    defaults: { ease: 'none' },
    scrollTrigger: {
      trigger: '#inicio',
      start: 'top top',
      end: 'bottom 30%',
      scrub: 1,
    },
  })
    .fromTo('#inicio [data-hero-bg]', { scale: 1 }, { scale: 1.12 }, 0)
    .fromTo('#inicio [data-hero-copy]', { y: 0 }, { y: -20 }, 0);
}

function heroSequence() {
  const canvas = document.querySelector<HTMLCanvasElement>('#inicio [data-hero-frames]');
  if (!canvas) return;

  const playhead = { frame: 1 };
  let trigger: ScrollTrigger | undefined;
  const sequence = mountHeroSequence(canvas, () => {
    trigger?.kill();
    ScrollTrigger.refresh();
  });
  if (!sequence) return;

  const tween = gsap.to(playhead, {
    frame: HERO_FRAME_COUNT,
    ease: 'none',
    onUpdate: () => sequence.show(Math.round(playhead.frame)),
    scrollTrigger: {
      trigger: '#inicio [data-hero-pin]',
      start: () => `top top+=${document.querySelector('header')?.offsetHeight ?? 0}`,
      end: '+=120%',
      pin: true,
      scrub: 0.6,
    },
  });
  trigger = tween.scrollTrigger;
  return sequence.dispose;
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
      if (todo.length) gsap.to(todo, { opacity: 1, y: 0, stagger: 0.08, duration: 0.8, ease: 'power3.out', clearProps: 'transform' });
    };
    gsap.set(items, { opacity: 0, y: 40 });
    // Foco por teclado: muestra de inmediato lo que el usuario alcanza con Tab
    const onFocus = (e: FocusEvent) => { const i = items.findIndex((it) => it.contains(e.target as Node)); if (i >= 0) show(items.slice(0, i + 1)); };
    group.addEventListener('focusin', onFocus);
    ScrollTrigger.batch(items, { start: 'top 88%', once: true, onEnter: show });
    // Carga con ancla o scroll restaurado: lo que ya quedÃ³ por encima, o no puede llegar a "top 88%", se revela igual
    const sweep = () => show(items.filter((e) => e.getBoundingClientRect().top < innerHeight * 0.88));
    ScrollTrigger.addEventListener('refresh', sweep);
    const end = ScrollTrigger.create({ start: 'max', onEnter: () => show(items), onRefresh: (st) => st.progress === 1 && show(items) });
    return () => { group.removeEventListener('focusin', onFocus); ScrollTrigger.removeEventListener('refresh', sweep); end.kill(); };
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

function introParallax() {
  const collage = document.querySelector('#nosotros [data-intro-collage]');
  if (!collage) return;

  const layers = all('[data-parallax]', collage);
  const distance = (index: number, layer: HTMLElement) =>
    (index === 1 ? 11 : -11) * Number(layer.dataset.parallax);

  gsap.fromTo(layers, { y: (index: number, layer: HTMLElement) => -distance(index, layer) }, {
    y: distance,
    ease: 'none',
    scrollTrigger: { trigger: collage, start: 'top bottom', end: 'bottom 25%', scrub: 0.8 },
  });
}

function rivieraMotion() {
  const travel = { shears: 44, razor: 48, clipper: 28, brush: 24, comb: 36 };
  const visible = new IntersectionObserver(entries => {
    for (const entry of entries) entry.target.toggleAttribute('data-moving', entry.isIntersecting);
  });
  const tools = all('[data-riviera-tool]');
  for (const tool of tools) {
    const kind = tool.dataset.rivieraTool as keyof typeof travel;
    const start = kind === 'razor' ? -15 : kind === 'clipper' || kind === 'brush' ? 5 : 10;
    gsap.fromTo(tool, { y: 0, rotation: start }, {
      y: -travel[kind], rotation: -start, ease: 'none',
      scrollTrigger: { trigger: tool.closest('section'), start: 'top bottom', end: 'bottom top', scrub: true },
    });
    visible.observe(tool);
  }

  for (const scene of all<SVGSVGElement>('[data-engraving]')) {
    const total = 2.4;
    const draw = gsap.timeline({
      scrollTrigger: { trigger: scene, start: 'clamp(top 95%)', once: true },
    });
    const groups = Array.from(scene.children).filter(group => group.childElementCount);
    const weights = groups.length === 3 ? [0.50, 0.32, 0.18] : [0.60, 0.40];
    groups.forEach((group, index) => {
      const strokes = all<SVGGeometryElement>('path, circle', group);
      const lengths = strokes.map(stroke => stroke.getTotalLength());
      const duration = total * weights[index];

      draw.fromTo(strokes, {
        strokeDasharray: (i: number) => lengths[i],
        strokeDashoffset: (i: number) => lengths[i],
      }, {
        strokeDashoffset: 0, duration: strokes.length === 1 ? duration : duration * .65,
        stagger: { amount: duration * .35 }, ease: 'power1.inOut',
      });
      draw.fromTo(group, { fillOpacity: 0 }, {
        fillOpacity: 1, duration: duration * .45, ease: 'power1.out',
      }, `>-${duration * .45}`);
    });
    if (scene.dataset.engraving === 'atelier') {
      draw.fromTo('#maestro [data-signature]', { opacity: 0 }, { opacity: 1, duration: 0.25 });
    }
  }
  return () => {
    visible.disconnect();
    for (const tool of tools) tool.removeAttribute('data-moving');
  };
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
    // clearProps deja el botÃ³n sin transform en reposo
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
    navigationEntrance(); counters(); signature();
    return reveals();
  });
  mm.add('(prefers-reduced-motion: no-preference) and (min-width: 768px)', () => {
    const stopSequence = heroSequence();
    heroEntrance();
    heroScroll();
    introParallax();
    return stopSequence;
  });
  mm.add('(prefers-reduced-motion: no-preference) and (hover: hover) and (pointer: fine)', magnetic);
  mm.add('(prefers-reduced-motion: no-preference) and (min-width: 1024px)', rivieraMotion);
  navigationBackdrop();
  document.documentElement.classList.remove('js-anim');
  document.fonts.ready.then(() => ScrollTrigger.refresh());
  addEventListener('load', () => {
    ScrollTrigger.refresh();
    // refresh() hace scrollTo(0,0) y cancela el salto al ancla del navegador si este aÃºn no ocurriÃ³: lo repetimos
    // solo si el salto se perdiÃ³ (scrollY ~0): si ya hay scroll, el usuario se moviÃ³ y no hay que devolverlo
    if (location.hash && scrollY < 1) document.getElementById(location.hash.slice(1))?.scrollIntoView({ behavior: 'instant' });
  });
  return mm;
}
