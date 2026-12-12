import { mountFrameSequence } from './frame-sequence';

export const HERO_FRAME_COUNT = 120;
export const HERO_MOBILE_FRAME_COUNT = 110;

export function mountHeroSequence(canvas: HTMLCanvasElement, desktop: MediaQueryList, onUnavailable: () => void) {
  return mountFrameSequence(canvas, desktop, {
    desktop: { folder: 'hero-frames', count: HERO_FRAME_COUNT },
    mobile: { folder: 'hero-frames-mobile', count: HERO_MOBILE_FRAME_COUNT },
    readyAttribute: 'data-hero-ready',
  }, onUnavailable);
}
