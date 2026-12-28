import { useCallback, useEffect, useRef } from 'react';
import { SUPPORT_CARDS } from '../../data/content.js';
import { gsap, useGSAP, MOTION_OK, prefersReducedMotion } from '../../utils/gsap.js';
import { useReveal } from '../../hooks/useReveal.js';
import gradient from '../../assets/support-gradient.webp';
import './Support.scss';

const CARDS = [...SUPPORT_CARDS, ...SUPPORT_CARDS];
const SECONDS_PER_CARD = 7;
const MAX_FLICK = 4;
const SPEED_EASING = 3;

function useStaggeredCarousel(track) {
  const state = useRef({ position: 0, target: 0, stepping: false, speed: 0, start: 0, pitch: 1, drop: 0 });

  const place = useCallback(() => {
    const { position, start, pitch, drop } = state.current;
    [...(track.current?.children ?? [])].forEach((card, i) => {
      const slot = gsap.utils.wrap(-4, CARDS.length - 4, i - position);
      card.style.transform = `translate3d(${start + slot * pitch}px, ${i % 2 ? drop : 0}px, 0)`;
    });
  }, [track]);

  const measure = useCallback(() => {
    const el = track.current;
    if (!el) return;
    const s = state.current;
    const compact = window.innerWidth <= 740;
    const cardWidth = el.children[0].offsetWidth;
    s.pitch = cardWidth + (compact ? 16 : cardWidth * (30 / 460));
    s.drop = compact ? 0 : el.offsetHeight - el.children[0].offsetHeight;
    s.start = compact
      ? (el.offsetWidth - cardWidth) / 2
      : (el.offsetWidth - cardWidth) / 2 - s.pitch + cardWidth * (10 / 460);
    place();
  }, [place, track]);

  const step = useCallback((by) => {
    const s = state.current;
    s.target = (s.stepping ? s.target : Math.round(s.position)) + by;
    s.stepping = true;
    s.speed = 0;
    gsap.to(s, {
      position: s.target,
      duration: prefersReducedMotion() ? 0 : 0.9,
      ease: 'power3.out',
      overwrite: true,
      onUpdate: place,
      onComplete: () => { s.stepping = false; },
    });
  }, [place]);

  useEffect(() => {
    const el = track.current;
    const s = state.current;
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    let visible = false;
    const inView = new IntersectionObserver(([e]) => { visible = e.isIntersecting; });
    inView.observe(el);

    const reduced = prefersReducedMotion();
    const busy = { hover: false, focus: false, drag: false };
    let from = null;
    const drift = (_, deltaMs) => {
      if (!visible || from || s.stepping) return;
      const dt = deltaMs / 1000;
      const cruise = reduced || busy.hover || busy.focus ? 0 : 1 / SECONDS_PER_CARD;
      s.speed += (cruise - s.speed) * (1 - Math.exp(-SPEED_EASING * dt));
      if (Math.abs(s.speed) < 0.0005) return;
      s.position += s.speed * dt;
      place();
    };
    gsap.ticker.add(drift);

    const onDown = (e) => {
      if (e.button !== 0) return;
      gsap.killTweensOf(s);
      s.stepping = false;
      s.speed = 0;
      from = { x: e.clientX, position: s.position, id: e.pointerId, lastX: e.clientX, lastTime: e.timeStamp, velocity: 0 };
    };
    const onMove = (e) => {
      if (!from || e.pointerId !== from.id) return;
      const dx = e.clientX - from.x;
      if (!busy.drag && Math.abs(dx) > 6) {
        busy.drag = true;
        el.setPointerCapture(e.pointerId);
      }
      if (busy.drag) {
        const elapsed = Math.max(1, e.timeStamp - from.lastTime) / 1000;
        from.velocity = (from.lastX - e.clientX) / s.pitch / elapsed;
        from.lastX = e.clientX;
        from.lastTime = e.timeStamp;
        s.position = from.position - dx / s.pitch;
        place();
      }
    };
    const onUp = (e) => {
      if (!from || e.pointerId !== from.id) return;
      const flicked = busy.drag && !reduced && e.timeStamp - from.lastTime < 80;
      s.speed = flicked ? gsap.utils.clamp(-MAX_FLICK, MAX_FLICK, from.velocity) : 0;
      from = null;
      setTimeout(() => { busy.drag = false; }, 0);
    };
    const onClick = (e) => {
      if (busy.drag) {
        e.preventDefault();
        e.stopPropagation();
      }
    };
    const onEnter = (e) => { busy.hover = e.pointerType === 'mouse'; };
    const onLeave = () => { busy.hover = false; };
    const onFocus = () => { busy.focus = el.matches(':focus-within') && document.activeElement.matches(':focus-visible'); };
    const onBlur = () => { busy.focus = false; };

    const events = {
      pointerdown: onDown, pointermove: onMove, pointerup: onUp, pointercancel: onUp,
      pointerenter: onEnter, pointerleave: onLeave, focusin: onFocus, focusout: onBlur,
    };
    Object.entries(events).forEach(([name, fn]) => el.addEventListener(name, fn));
    el.addEventListener('click', onClick, true);
    return () => {
      gsap.ticker.remove(drift);
      observer.disconnect();
      inView.disconnect();
      gsap.killTweensOf(s);
      s.stepping = false;
      Object.entries(events).forEach(([name, fn]) => el.removeEventListener(name, fn));
      el.removeEventListener('click', onClick, true);
    };
  }, [measure, place, track]);

  return step;
}

export default function Support() {
  const root = useRef(null);
  const track = useRef(null);
  useReveal(root);
  const move = useStaggeredCarousel(track);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        gsap.fromTo('.support-card', {
          '--rise': (i) => (i % 2 ? '28px' : '-28px'),
          autoAlpha: 0,
        }, {
          '--rise': '0px',
          autoAlpha: 1,
          duration: 1.4,
          delay: (i) => gsap.utils.clamp(0, 4, gsap.utils.wrap(-4, CARDS.length - 4, i) + 1) * 0.14,
          ease: 'power3.out',
          clearProps: '--rise,opacity,visibility',
          scrollTrigger: { trigger: track.current, start: 'top 80%', once: true },
        });
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  const onKeyDown = (e) => {
    if (e.key === 'ArrowRight') move(1);
    if (e.key === 'ArrowLeft') move(-1);
  };

  return (
    <section className="support" id="support" ref={root}>
      <img className="support__gradient" src={gradient} alt="" loading="lazy" />
      <div className="support__title">
        <p data-reveal>24/7 support</p>
        <h2 data-reveal="0.1">Industry <em>Standard</em></h2>
      </div>
      <div
        className="support__track"
        ref={track}
        role="group"
        aria-roledescription="carousel"
        aria-label="Support highlights. Use the left and right arrow keys to browse."
        tabIndex={0}
        onKeyDown={onKeyDown}
      >
        {CARDS.map(({ title, text }, i) => (
          <article key={i} className="support-card" aria-hidden={i >= SUPPORT_CARDS.length}>
            <h3>{title}</h3>
            <p>{text} <a href="#contact" tabIndex={-1} draggable={false}>Know more</a></p>
          </article>
        ))}
      </div>
    </section>
  );
}
