import { useEffect, useRef, useState } from 'react';
import { gsap, useGSAP, prefersReducedMotion } from '../utils/gsap.js';
import { FLIGHT_TIME } from '../hooks/useRingFlight.js';
import Logo from './Logo.jsx';
import './Preloader.scss';

const MIN_SHOW = 1200;
const MAX_WAIT = 3500;

const PAGE = '.header, .sound, .footer, main > :not(.hero)';

export default function Preloader({ onDone, onGone }) {
  const root = useRef(null);
  const bar = useRef(null);
  const count = useRef(null);
  const progress = useRef({ v: 0 });
  const [ready, setReady] = useState(false);
  const [gone, setGone] = useState(prefersReducedMotion);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
    if (gone) {
      onDone();
      onGone();
      return undefined;
    }
    document.body.classList.add('is-locked');
    const loaded = new Promise((resolve) => {
      if (document.readyState === 'complete') resolve();
      else window.addEventListener('load', resolve, { once: true });
    });
    const shown = new Promise((resolve) => { setTimeout(resolve, MIN_SHOW); });
    const rings = [...document.querySelectorAll('.hero__ring img')].map((img) => img.decode().catch(() => {}));
    const timer = setTimeout(() => setReady(true), MAX_WAIT);
    Promise.all([loaded, shown, document.fonts?.ready, ...rings]).then(() => setReady(true));
    return () => {
      clearTimeout(timer);
      document.body.classList.remove('is-locked');
    };
  }, [gone, onDone, onGone]);

  useGSAP(
    () => {
      if (gone) return;
      const countTo = (v, duration, ease) => ({
        v,
        duration,
        ease,
        overwrite: true,
        onUpdate: () => {
          count.current.textContent = Math.round(progress.current.v);
          bar.current.style.transform = `scaleX(${progress.current.v / 100})`;
        },
      });
      if (!ready) {
        gsap.set(PAGE, { autoAlpha: 0 });
        gsap.to(progress.current, countTo(80, 1.6, 'power2.out'));
        return;
      }
      gsap
        .timeline()
        .to(progress.current, countTo(100, 0.6, 'power2.inOut'))
        .add(onDone)
        .addLabel('flight')
        .to(root.current, { autoAlpha: 0, scale: 0.95, duration: 0.4, ease: 'sine.out' }, 'flight')
        .to(PAGE, { autoAlpha: 1, duration: 1.3, ease: 'sine.inOut', clearProps: 'opacity,visibility' }, 'flight+=1.1')
        .add(() => setGone(true), `flight+=${FLIGHT_TIME}`);
    },
    { dependencies: [ready], revertOnUpdate: false },
  );

  if (gone) return null;
  return (
    <div className="preloader" ref={root} role="status" aria-label="Loading">
      <span className="preloader__rings" data-ring-slot aria-hidden="true" />
      <Logo id="preloader" className="preloader__logo" />
      <div className="preloader__track"><span ref={bar} /></div>
      <p aria-hidden="true"><span ref={count}>0</span>%</p>
    </div>
  );
}
