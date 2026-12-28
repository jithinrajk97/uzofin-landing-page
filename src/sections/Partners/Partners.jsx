import { useRef } from 'react';
import { PARTNERS } from '../../data/content.js';
import { useReveal } from '../../hooks/useReveal.js';
import './Partners.scss';

export default function Partners() {
  const root = useRef(null);
  useReveal(root);
  return (
    <section className="partners" ref={root} aria-labelledby="partners-title">
      <h2 id="partners-title" data-reveal>Powering tools and integration for companies around the world</h2>
      <ul data-reveal="0.1">
        {PARTNERS.map(({ name, src, slot, w, h, x, y }) => (
          <li key={name} style={{ '--slot': slot }}>
            <img src={src} alt={name} width={w} height={h} style={{ '--w': w, '--x': x, '--y': y }} />
          </li>
        ))}
      </ul>
    </section>
  );
}
