import { useRef } from 'react';
import { gsap, ScrollTrigger, useGSAP, prefersReducedMotion } from '../utils/gsap.js';

export const FLIGHT_TIME = 2.6; 
const PART_AT = 0.35; 
const DIM = 0.35;
const SPIN = 30; 
const FLIGHT_SPIN = 54; 
const IDLE_SPIN = 4; 
const ALIGN = [0, 12]; 


const glide = (t) => {
  const p = 1 - (1 - t) ** 1.5;
  return p ** 3 * (p * (6 * p - 15) + 10);
};
const lag = (t) => glide(t ** 1.25); 
const breathe = (t) => glide(t ** 1.15) - 8 * t ** 2 * (1 - t) ** 6; 

function slotPose(ring) {
  const slot = document.querySelector('[data-ring-slot]')?.getBoundingClientRect();
  if (!slot) return {};
  const parent = ring.offsetParent.getBoundingClientRect();
  return {
    x: slot.left + slot.width / 2 - (parent.left + ring.offsetLeft + ring.offsetWidth / 2),
    y: slot.top + slot.height / 2 - (parent.top + ring.offsetTop + ring.offsetHeight / 2),
    scale: slot.width / ring.offsetWidth,
  };
}


export function useRingFlight(scope, ready) {
  const undock = useRef(null);
  const spin = useRef(null);

  useGSAP(
    () => {
      if (prefersReducedMotion()) return undefined;
      const rings = gsap.utils.toArray(['.hero__ring--left', '.hero__ring--right'], scope.current);
      const art = rings.map((ring) => ring.querySelector('img'));
      const light = rings.flatMap((ring) => [...ring.querySelectorAll('span')]);

      if (!ready) {
        const dock = () => rings.forEach((ring) => gsap.set(ring, slotPose(ring)));
        dock();
        gsap.set(light, { opacity: 0 });
        gsap.set(rings, { autoAlpha: 0 });
        spin.current = gsap.fromTo(
          art,
          { rotation: (i) => ALIGN[i] },
          { rotation: (i) => ALIGN[i] + 360, duration: 360 / SPIN, ease: 'none', repeat: -1 },
        );
        Promise.all(art.map((img) => img.decode().catch(() => {})))
          .then(() => undock.current && gsap.to(rings, { autoAlpha: DIM, duration: 0.7 }));
        window.addEventListener('resize', dock);
        undock.current = () => window.removeEventListener('resize', dock);
        return undock.current;
      }

      undock.current?.();
      undock.current = null; 
      gsap
        .timeline()
        .to(rings, { scale: 1, duration: FLIGHT_TIME, ease: breathe, force3D: true }, 0)
        .to(rings, { x: 0, duration: FLIGHT_TIME - PART_AT, ease: glide, force3D: true }, PART_AT)
        .to(rings, { y: 0, duration: FLIGHT_TIME - PART_AT, ease: lag, force3D: true }, PART_AT)
        .to(rings, { autoAlpha: 1, duration: FLIGHT_TIME, ease: 'sine.inOut', overwrite: 'auto' }, 0)
        .to(spin.current, { timeScale: FLIGHT_SPIN / SPIN, duration: 1, ease: 'sine.inOut' }, 0)
        .to(spin.current, { timeScale: IDLE_SPIN / SPIN, duration: 2.2, ease: 'sine.inOut' }, 1)
        .to(light, { opacity: 1, duration: 1.6, ease: 'sine.inOut' }, 1.3);

      ScrollTrigger.create({
        trigger: scope.current,
        start: 'top bottom',
        end: 'bottom top',
        onToggle: ({ isActive }) => spin.current.paused(!isActive),
      });
      return undefined;
    },
    { scope, dependencies: [ready] },
  );
}
