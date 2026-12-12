import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { mountHeroSequence } from './hero-sequence';
import { mountFrameSequence } from './frame-sequence';

gsap.registerPlugin(ScrollTrigger);
ScrollTrigger.config({ ignoreMobileResize: true });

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
    start: () => `top top+=${header.offsetHeight + 1}`,
    end: 'max',
    onToggle: sync,
    onRefresh: sync,
  });
}

function heroEntrance() {
  gsap.fromTo('#inicio [data-hero-stage]', { scale: 1.06 }, {
    scale: 1, duration: 1.8, ease: 'power2.out', clearProps: 'transform',
  });
  return gsap.fromTo('#inicio [data-hero-enter]', { y: 24, opacity: 0 }, {
    y: 0, opacity: 1, duration: 1.4, stagger: 0.18, ease: 'power3.out', clearProps: 'transform,opacity',
  });
}

function heroSequence(entrance: gsap.core.Tween) {
  const hero = document.querySelector('#inicio[data-hero-pin]');
  const canvas = hero?.querySelector<HTMLCanvasElement>('[data-hero-frames]');
  const copy = hero?.querySelector('[data-hero-copy]');
  if (!hero || !canvas || !copy) return;

  const desktop = matchMedia('(min-width: 768px)');
  const playhead = { position: 0 };
  let width = window.innerWidth;
  let height = window.innerHeight;
  let lastProgress = 0;
  let progressOnResize: number | undefined;
  let restoreFrame = 0;
  let timeline: gsap.core.Timeline | undefined;
  const sequence = mountHeroSequence(canvas, desktop, () => {
    timeline?.scrollTrigger?.kill(true, true);
    timeline?.revert();
    ScrollTrigger.refresh();
  });
  if (!sequence) return;

  const viewportChanged = () => {
    const heightDelta = Math.abs(height - window.innerHeight);
    const heightThreshold = ScrollTrigger.isTouch === 1 ? window.innerHeight * 0.25 : 0;
    return width !== window.innerWidth || heightDelta > heightThreshold;
  };

  timeline = gsap.timeline({
    defaults: { ease: 'none' },
    scrollTrigger: {
      trigger: hero,
      start: 'top top',
      end: () => desktop.matches ? '+=340%' : '+=240%',
      pin: true,
      scrub: desktop.matches ? 1.4 : 1,
      refreshPriority: 1,
      onUpdate: self => {
        if (!viewportChanged() && progressOnResize === undefined) lastProgress = self.progress;
        if (self.scroll() >= 1 && entrance.progress() < 1) entrance.progress(1);
      },
      onRefreshInit: () => {
        if (!viewportChanged()) return;
        width = window.innerWidth;
        height = window.innerHeight;
        if (lastProgress > 0 && lastProgress < 1) progressOnResize = lastProgress;
      },
      onRefresh: self => {
        self.getTween()?.duration(desktop.matches ? 1.4 : 1);
        if (progressOnResize === undefined) return;
        const progress = progressOnResize;
        progressOnResize = undefined;
        cancelAnimationFrame(restoreFrame);
        restoreFrame = requestAnimationFrame(() => {
          const top = self.start + (self.end - self.start) * progress;
          window.scrollTo({ top, behavior: 'instant' });
          self.update();
          timeline?.progress(progress);
        });
      },
    },
  })
    .to(playhead, {
      position: 1, duration: 1,
      onUpdate: () => sequence.show(playhead.position),
    }, 0)
    .to(copy, { opacity: 0, y: -28, duration: 0.38 }, 0.12);
  return () => {
    cancelAnimationFrame(restoreFrame);
    sequence.dispose();
  };
}

function servicesPosition(section: HTMLElement) {
  const cards = all('[data-service-card]', section);
  const position = section.querySelector('[data-services-position]');
  const category = section.querySelector('[data-services-category]');
  let active = -1;

  return (progress: number) => {
    const index = Math.round(gsap.utils.clamp(0, 1, progress) * (cards.length - 1));
    const card = cards[index];
    if (index === active || !card || !position || !category) return;
    active = index;
    position.textContent = card.dataset.serviceIndex ?? '';
    category.textContent = card.dataset.serviceCategory ?? '';
  };
}

function servicesNativePosition() {
  const section = document.getElementById('servicios');
  const viewport = section?.querySelector<HTMLElement>('[data-services-viewport]');
  if (!section || !viewport) return;

  const updatePosition = servicesPosition(section);
  viewport.addEventListener('scroll', () => {
    if (section.hasAttribute('data-services-pinned')) return;
    updatePosition(viewport.scrollLeft / Math.max(1, viewport.scrollWidth - viewport.clientWidth));
  }, { passive: true });
}

function servicesScroll() {
  const section = document.getElementById('servicios');
  const viewport = section?.querySelector<HTMLElement>('[data-services-viewport]');
  const track = viewport?.querySelector<HTMLElement>('[data-services-track]');
  if (!section || !viewport || !track) return;

  const desktop = matchMedia('(min-width: 768px)');
  const distance = () => Math.max(0, track.scrollWidth - viewport.clientWidth);
  const scrub = () => desktop.matches ? 1.2 : 0.9;
  const canvas = section.querySelector<HTMLCanvasElement>('[data-services-frames]');
  const firstCard = track.querySelector<HTMLElement>('[data-service-card]');
  const updatePosition = servicesPosition(section);
  let sequence: ReturnType<typeof mountFrameSequence>;
  let position = 0;
  viewport.scrollLeft = 0;
  viewport.tabIndex = -1;
  section.setAttribute('data-services-pinned', '');

  const motion = gsap.fromTo(track, { x: 0 }, {
    x: () => -distance(),
    ease: 'none',
    onUpdate(this: gsap.core.Tween) {
      position = this.progress();
      sequence?.show(position);
      updatePosition(position);
    },
    scrollTrigger: {
      trigger: section,
      start: 'top top',
      end: () => `+=${Math.max(distance() * 1.35, window.innerHeight * 3.5)}`,
      pin: true,
      scrub: scrub(),
      refreshPriority: 0.5,
      invalidateOnRefresh: true,
      onRefresh: self => self.getTween()?.duration(scrub()),
    },
  });

  const nearby = new IntersectionObserver(entries => {
    if (!canvas || !entries.some(entry => entry.isIntersecting)) return;
    nearby.disconnect();
    sequence = mountFrameSequence(canvas, desktop, {
      desktop: { folder: 'services-frames', count: 110 },
      mobile: { folder: 'services-frames-mobile', count: 110 },
      readyAttribute: 'data-services-ready',
    }, () => { sequence = undefined; });
    sequence?.show(position);
  }, { rootMargin: '55% 0px' });
  if (canvas) nearby.observe(section);

  const revealFocusedCard = (event: FocusEvent) => {
    const card = (event.target as Element).closest<HTMLElement>('[data-service-card]');
    const trigger = motion.scrollTrigger;
    const travel = distance();
    if (!card || !firstCard || !trigger || !travel) return;

    const bounds = card.getBoundingClientRect();
    const frame = viewport.getBoundingClientRect();
    if (bounds.left >= frame.left && bounds.right <= frame.right) return;

    const progress = gsap.utils.clamp(0, 1, (card.offsetLeft - firstCard.offsetLeft) / travel);
    const top = trigger.start + (trigger.end - trigger.start) * progress;
    window.scrollTo({ top, behavior: 'instant' });
    trigger.update();
    trigger.getTween()?.progress(1);
    motion.progress(progress);
  };
  viewport.addEventListener('focusin', revealFocusedCard);

  return () => {
    nearby.disconnect();
    sequence?.dispose();
    viewport.removeEventListener('focusin', revealFocusedCard);
    viewport.tabIndex = 0;
    section.removeAttribute('data-services-pinned');
    updatePosition(0);
  };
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
  mm.add('(prefers-reduced-motion: no-preference)', () => heroSequence(heroEntrance()));
  mm.add('(prefers-reduced-motion: no-preference) and (min-height: 360px)', servicesScroll);
  mm.add('(prefers-reduced-motion: no-preference) and (min-width: 768px)', introParallax);
  mm.add('(prefers-reduced-motion: no-preference) and (hover: hover) and (pointer: fine)', magnetic);
  mm.add('(prefers-reduced-motion: no-preference) and (min-width: 1024px)', rivieraMotion);
  navigationBackdrop();
  servicesNativePosition();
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
