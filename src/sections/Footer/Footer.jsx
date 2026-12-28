import { useRef } from 'react';
import { FOOTER_LINKS, SOCIALS } from '../../data/content.js';
import { useReveal } from '../../hooks/useReveal.js';
import Logo from '../../components/Logo.jsx';
import SocialIcon from '../../components/SocialIcon.jsx';
import './Footer.scss';

export default function Footer() {
  const root = useRef(null);
  useReveal(root);
  return (
    <footer className="footer" id="contact" ref={root}>
      <div className="footer__inner">
        <div className="footer__top" data-reveal>
          <div className="footer__brand">
            <Logo id="footer" className="footer__logo" />
            <p>
              Experience the new age of payments with UzOFin and explore new growth opportunities to reach
              greater heights
            </p>
          </div>
          {FOOTER_LINKS.map(({ title, links }) => (
            <nav key={title} className={`footer__group footer__group--${title.toLowerCase()}`} aria-label={title}>
              <h2>{title}</h2>
              <ul>
                {links.map((link) => <li key={link}><a href="#top">{link}</a></li>)}
              </ul>
            </nav>
          ))}
          <nav className="footer__group footer__group--social" aria-label="Social">
            <h2>Social</h2>
            <ul>
              {SOCIALS.map((name) => (
                <li key={name}>
                  <a className="footer__social" href="#contact" aria-label={`UzOFin on ${name}`}>
                    <SocialIcon name={name} />
                    /uzofin
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </div>
        <div className="footer__bottom">
          <p>Copyright © 2025 UzOFin. All rights reserved</p>
          <p>India (EN)</p>
        </div>
      </div>
    </footer>
  );
}
