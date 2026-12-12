import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { initAnchorNavigation, initSmoothScroll } from './smooth-scroll';
import { initMenu } from './menu';
import { initAnimations } from './animations';
import { initInquiryForm } from './inquiry-form';

if ('scrollRestoration' in history) {
  history.scrollRestoration = 'manual';
  ScrollTrigger.clearScrollMemory('manual');
}

const initialHash = location.hash;
const startAtTop = !initialHash || initialHash === '#inicio' || initialHash === '#top';
if (startAtTop) window.scrollTo({ top: 0, left: 0, behavior: 'instant' });

const lenis = initSmoothScroll();
if (startAtTop) lenis?.scrollTo(0, { immediate: true });
const closeMenu = initMenu(open => (open ? lenis?.stop() : lenis?.start()));
initAnimations();
const navigate = initAnchorNavigation(lenis, closeMenu);

function refreshScroll() {
  ScrollTrigger.refresh();
  lenis?.resize();
}

const fontsReady = document.fonts.ready.then(refreshScroll);
const windowReady = document.readyState === 'complete'
  ? Promise.resolve()
  : new Promise<void>(resolve => addEventListener('load', () => resolve(), { once: true }));
void Promise.all([fontsReady, windowReady.then(refreshScroll)]).then(() => {
  if (initialHash && location.hash === initialHash) navigate(initialHash, true);
});

document.querySelectorAll<HTMLFormElement>('form[data-inquiry-form]').forEach(initInquiryForm);
