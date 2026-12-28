import { useEffect } from 'react';
import Lenis from 'lenis';
import 'lenis/dist/lenis.css';
import { gsap, ScrollTrigger, prefersReducedMotion } from '../utils/gsap.js';

const ANCHORS = { duration: 1.4, easing: (t) => (t < 0.5 ? 4 * t ** 3 : 1 - (2 - 2 * t) ** 3 / 2) };

const MAX_STEP = 50;

export function useSmoothScroll(enabled) {
  useEffect(() => {
    if (!enabled || prefersReducedMotion()) return undefined;
    const lenis = new Lenis({
      lerp: 0.1,
      anchors: ANCHORS,
      allowNestedScroll: true, 
    });
   
    let clock = 0;
    const tick = (_, delta) => {
      clock += Math.min(delta, MAX_STEP);
      lenis.raf(clock);
    };
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(tick);
    return () => {
      gsap.ticker.remove(tick);
      lenis.destroy();
    };
  }, [enabled]);
}
