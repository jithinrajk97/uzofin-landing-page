import { useRef } from 'react';
import { gsap, useGSAP, MOTION_OK, prefersReducedMotion } from '../../utils/gsap.js';
import { useRingFlight } from '../../hooks/useRingFlight.js';
import Button from '../../components/Button.jsx';
import ringLeft from '../../assets/ring-full.webp';
import ringRight from '../../assets/ring-full-right.webp';
import ringLeftSmall from '../../assets/ring-full-1400.webp';
import ringRightSmall from '../../assets/ring-full-right-1400.webp';
import './Hero.scss';

const RINGS = [
  { side: 'right', src: ringRight, small: ringRightSmall },
  { side: 'left', src: ringLeft, small: ringLeftSmall },
];

const RING_SIZES = '(max-width: 777px) 460px, min(85vw, 1464px)';

export default function Hero({ ready }) {
  const root = useRef(null);

  useRingFlight(root, ready);

  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      if (!ready) {
        gsap.set('[data-hero]', { autoAlpha: 0 });
        return;
      }
      gsap.fromTo(
        '[data-hero]',
        { y: 40, autoAlpha: 0 },
        { y: 0, autoAlpha: 1, duration: 1.5, stagger: 0.16, delay: 1.25, ease: 'power3.out' },
      );
    },
    { scope: root, dependencies: [ready] },
  );

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        const scrollTrigger = { trigger: root.current, start: 'top top', end: 'bottom top', scrub: 0.6 };
        gsap.to('.hero__ring--left > *', { xPercent: -4.9, yPercent: 5.4, scrollTrigger });
        gsap.to('.hero__ring--right > *', { xPercent: 4.9, yPercent: 5.4, scrollTrigger });
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section className="hero" id="top" ref={root}>
      <div className="hero__rings" aria-hidden="true">
        {RINGS.map(({ side, src, small }) => (
          <div key={side} className={`hero__ring hero__ring--${side}`}>
            <span className="hero__glow" />
            <img src={src} srcSet={`${small} 1400w, ${src} 2400w`} sizes={RING_SIZES} alt="" />
            <span className="hero__dim" />
          </div>
        ))}
      </div>
      <div className="hero__content">
        <h1 data-hero>
          AI-powered <em>Banking &amp; Payment Solutions</em> built for Modern Businesses
        </h1>
        <p data-hero>
          UzOfin brings intelligent automation, real-time payments, and seamless financial operations
          together so you can scale without friction.
        </p>
        <div className="hero__cta" data-hero>
          <Button href="#">Start building</Button>
          <Button href="#" variant="outline">Read Docs</Button>
        </div>
      </div>
    </section>
  );
}
