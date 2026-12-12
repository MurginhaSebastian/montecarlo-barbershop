import Lenis from 'lenis';
import 'lenis/dist/lenis.css';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

export function initSmoothScroll(): Lenis | null {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return null;
  gsap.registerPlugin(ScrollTrigger);
  // Lenis ya descuenta html { scroll-padding-top: var(--header-h) }; añadir offset lo duplicaría
  const lenis = new Lenis({ autoRaf: false, anchors: true, lerp: 0.075, wheelMultiplier: 0.85 });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add(time => lenis.raf(time * 1000));
  gsap.ticker.lagSmoothing(0);
  return lenis;
}
