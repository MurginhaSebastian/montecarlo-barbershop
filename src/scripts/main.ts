import { initSmoothScroll } from './smooth-scroll';
import { initMenu } from './menu';
import { initAnimations } from './animations';
import { initInquiryForm } from './inquiry-form';

const lenis = initSmoothScroll();
initMenu((open) => (open ? lenis?.stop() : lenis?.start()));
initAnimations();
document.querySelectorAll<HTMLFormElement>('form[data-inquiry-form]').forEach(initInquiryForm);
