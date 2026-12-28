import { useRef } from 'react';
import { FEATURE_ROWS } from '../../data/content.js';
import { gsap, useGSAP, MOTION_OK } from '../../utils/gsap.js';
import { useReveal } from '../../hooks/useReveal.js';
import './Features.scss';

const Arrow = () => (
  <svg viewBox="0 0 31 31" aria-hidden="true">
    <path d="M8.95 22.35 21.6 9.75M8.75 9.75H21.6V22.3" fill="none" stroke="currentColor" strokeWidth="1.5" />
  </svg>
);

function FeatureRow({ items, offset, reverse }) {
  return (
    <div className={`feature-row ${reverse ? 'feature-row--reverse' : ''}`} style={{ '--offset': offset }}>
      <div className="feature-row__track">
        {[0, 1].map((copy) => (
          <ul key={copy} aria-hidden={copy === 1}>
            {items.map(([title, text], i) => (
              <li key={i}>
                <p>
                  {title}
                  <span>{text}</span>
                </p>
                <Arrow />
              </li>
            ))}
          </ul>
        ))}
      </div>
    </div>
  );
}

export default function Features() {
  const root = useRef(null);
  useReveal(root);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        const distance = Math.min(window.innerWidth * 0.25, 320);
        gsap.from('.feature-row', {
          x: (_, row) => (row.classList.contains('feature-row--reverse') ? -distance : distance),
          autoAlpha: 0,
          duration: 1.6,
          stagger: 0.18,
          ease: 'power3.out',
          clearProps: 'transform,opacity,visibility',
          scrollTrigger: { trigger: '.features__rows', start: 'top 85%', once: true },
        });
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section className="features" id="why" ref={root}>
      <h2 data-reveal>Why <em>UzOFin?</em></h2>
      <p className="features__intro" data-reveal="0.1">
        Discover endless creativity with PromptVerse. Generate diverse content effortlessly using prompts.
        Stay updated with real-time trends, automate tasks, and extract insights from any document or URL.
        All within a sleek, futuristic design. Create more, effortlessly.
      </p>
      <div className="features__rows">
        {FEATURE_ROWS.map((row, i) => <FeatureRow key={i} {...row} />)}
      </div>
    </section>
  );
}
