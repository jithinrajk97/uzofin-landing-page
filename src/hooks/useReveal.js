import { gsap, useGSAP, MOTION_OK } from '../utils/gsap.js';

export function useReveal(scope) {
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        gsap.utils.toArray('[data-reveal]', scope.current).forEach((el) => {
          gsap.from(el, {
            y: 48,
            autoAlpha: 0,
            duration: 1,
            delay: Number(el.dataset.reveal) || 0,
            ease: 'power3.out',
            clearProps: 'transform,opacity,visibility',
            scrollTrigger: { trigger: el, start: 'top 88%', once: true },
          });
        });
      });
      return () => mm.revert();
    },
    { scope },
  );
}
