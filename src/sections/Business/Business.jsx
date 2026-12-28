import { useRef } from 'react';
import { STATS, SUITE } from '../../data/content.js';
import { gsap, useGSAP, MOTION_OK } from '../../utils/gsap.js';
import { useReveal } from '../../hooks/useReveal.js';
import Counter from '../../components/Counter.jsx';
import lightTrails from '../../assets/light-trails.webp';
import spiral from '../../assets/spiral.webp';
import './Business.scss';

function SuiteCard({ id, title, accent, text, value, suffix, label, dot }) {
  return (
    <article className={`suite-card suite-card--${id}`} style={{ '--accent': accent }} data-reveal>
      <h3>{title}</h3>
      <p className="suite-card__text">{text}</p>
      <div className={`suite-card__stat ${dot ? 'has-dot' : ''}`}>
        <strong><Counter value={value} suffix={suffix} /></strong>
        <span>{label}</span>
      </div>
    </article>
  );
}

export default function Business() {
  const root = useRef(null);
  useReveal(root);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        gsap.to('.business__spiral', { y: -18, duration: 3.5, ease: 'sine.inOut', yoyo: true, repeat: -1 });
        gsap.fromTo('.business__spiral img', { rotation: -35 }, {
          rotation: 35,
          ease: 'none',
          scrollTrigger: { trigger: '.business__spiral', start: 'top bottom', end: 'bottom top', scrub: 0.8 },
        });

        gsap.from('.business__trails', {
          opacity: 0,
          duration: 1.2,
          ease: 'sine.out',
          clearProps: 'opacity',
          scrollTrigger: { trigger: root.current, start: 'top 50%', once: true },
        });
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section className="business" ref={root}>
      <img className="business__trails" src={lightTrails} alt="" loading="lazy" />

      <div className="business__top">
        <h2 data-reveal>Your Business Pays Are Now Faster and Secure</h2>
        <div className="business__spiral"><img src={spiral} alt="" /></div>
        <ul className="business__stats">
          {STATS.map(({ id, value, decimals, suffix, note, label }) => (
            <li key={id} className={`stat stat--${id}`} data-reveal>
              <strong>
                <Counter value={value} decimals={decimals} suffix={suffix} />
                {note && <> <small>{note}</small></>}
              </strong>
              <span>{label}</span>
            </li>
          ))}
        </ul>
      </div>

      <div className="business__suite" id="suite">
        <header data-reveal>
          <h2>Our Intelligent Financial Suite</h2>
          <p>Tools that accelerate every step of your financial workflow.</p>
        </header>
        <div className="business__cards">
          {SUITE.map((column, i) => (
            <div key={i} className="business__column">
              {column.map((card) => <SuiteCard key={card.id} {...card} />)}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
