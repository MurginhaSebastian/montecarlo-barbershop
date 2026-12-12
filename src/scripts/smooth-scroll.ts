import Lenis from 'lenis';
import 'lenis/dist/lenis.css';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

export function initSmoothScroll(): Lenis | null {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return null;
  gsap.registerPlugin(ScrollTrigger);
  const lenis = new Lenis({ autoRaf: false, anchors: false, lerp: 0.075, wheelMultiplier: 0.85 });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add(time => lenis.raf(time * 1000));
  gsap.ticker.lagSmoothing(0);
  return lenis;
}

export function initAnchorNavigation(lenis: Lenis | null, closeMenu?: () => void) {
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');

  function resolve(hash: string) {
    let id: string;
    try {
      id = decodeURIComponent(hash.slice(1));
    } catch {
      return;
    }
    const home = !id || id === 'inicio' || id === 'top';
    const element = document.getElementById(home ? 'inicio' : id);
    if (home || element) return { home, element };
  }

  function navigate(hash: string, immediate = false, focus = false) {
    const destination = resolve(hash);
    if (!destination) return;
    closeMenu?.();

    const { home, element } = destination;
    const pin = home
      ? ScrollTrigger.getById('hero-pin')
      : ScrollTrigger.getAll().find(trigger => trigger.pin === element);
    const scrollPadding = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
    const spacer = element?.parentElement?.classList.contains('pin-spacer') ? element.parentElement : null;
    const top = home ? 0 : Math.max(0, pin?.start ?? (
      window.scrollY + (spacer ?? element)!.getBoundingClientRect().top - (spacer ? 0 : scrollPadding)
    ));

    const settle = () => {
      ScrollTrigger.update();
      pin?.getTween()?.progress(1);
      pin?.animation?.totalProgress(0);
      if (home) gsap.getById('hero-entrance')?.progress(1);
      if (focus && element) {
        if (!element.hasAttribute('tabindex')) {
          element.tabIndex = -1;
          element.addEventListener('blur', () => element.removeAttribute('tabindex'), { once: true });
        }
        element.focus({ preventScroll: true });
      }
    };

    if (lenis && !reducedMotion.matches) {
      lenis.resize();
      lenis.scrollTo(top, { immediate, onComplete: settle });
    } else {
      window.scrollTo({ top, behavior: 'instant' });
      settle();
    }
  }

  document.addEventListener('click', event => {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    if (!(event.target instanceof Element)) return;
    const link = event.target.closest<HTMLAnchorElement>('a[href^="#"]');
    if (!link || (link.target && link.target !== '_self') || link.hasAttribute('download')) return;
    const hash = link.getAttribute('href')!;
    if (!resolve(hash)) return;

    event.preventDefault();
    if (new URL(hash, location.href).href !== location.href) history.pushState(history.state, '', hash);
    navigate(hash, false, event.detail === 0);
  });

  window.addEventListener('popstate', () => navigate(location.hash, true));
  return navigate;
}
