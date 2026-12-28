import { useEffect, useRef, useState } from 'react';
import { NAV } from '../data/content.js';
import Button from './Button.jsx';
import Logo from './Logo.jsx';
import './Header.scss';

const Chevron = () => (
  <svg className="nav__chevron" viewBox="0 0 24 24" aria-hidden="true">
    <path d="M17.29 8.31C17.38 8.21 17.49 8.13 17.61 8.08C17.73 8.03 17.87 8 18 8C18.13 8 18.26 8.03 18.39 8.08C18.51 8.13 18.62 8.2 18.71 8.29C18.81 8.39 18.88 8.5 18.93 8.62C18.98 8.74 19.01 8.88 19.01 9.01C19.01 9.14 18.98 9.27 18.93 9.4C18.87 9.52 18.8 9.63 18.7 9.72L12.7 15.72C12.52 15.9 12.27 16.01 12.02 16.01C11.76 16.02 11.51 15.93 11.32 15.75L5.32 10.25C5.12 10.07 5.01 9.82 5 9.56C4.99 9.43 5.01 9.29 5.06 9.17C5.1 9.05 5.17 8.93 5.26 8.84C5.35 8.74 5.45 8.66 5.57 8.61C5.69 8.55 5.82 8.52 5.95 8.51C6.22 8.5 6.48 8.6 6.67 8.78L11.96 13.63L17.29 8.31" fill="currentColor" />
  </svg>
);

export default function Header() {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [openItem, setOpenItem] = useState(null);
  const root = useRef(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const closeAll = () => {
    setMenuOpen(false);
    setOpenItem(null);
  };

  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && closeAll();
    const onPointer = (e) => !root.current.contains(e.target) && closeAll();
    window.addEventListener('keydown', onKey);
    window.addEventListener('pointerdown', onPointer);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('pointerdown', onPointer);
    };
  }, []);

  return (
    <header
      ref={root}
      className={`header ${scrolled || menuOpen ? 'header--solid' : ''} ${menuOpen ? 'header--open' : ''}`}
    >
      <div className="header__inner">
        <a href="#top" aria-label="UzOFin home" onClick={closeAll}>
          <Logo id="header" className="header__logo" />
        </a>

        <nav className="nav" id="main-nav" aria-label="Main">
          <ul className="nav__list">
            {NAV.map(({ label, href, children }, i) => (
              <li
                key={label}
                className={`nav__item ${openItem === label ? 'is-open' : ''}`}
                onPointerEnter={(e) => e.pointerType === 'mouse' && children && setOpenItem(label)}
                onPointerLeave={(e) => e.pointerType === 'mouse' && children && setOpenItem(null)}
              >
                {children ? (
                  <button
                    type="button"
                    className="nav__link"
                    aria-expanded={openItem === label}
                    onClick={(e) => {
                      const byMouse = e.nativeEvent.pointerType === 'mouse';
                      setOpenItem((cur) => (cur === label && !byMouse ? null : label));
                    }}
                  >
                    {label}
                    <Chevron />
                  </button>
                ) : (
                  <a className={`nav__link ${i === 0 ? 'is-active' : ''}`} href={href} onClick={closeAll}>
                    {label}
                  </a>
                )}
                {children && (
                  <ul className="nav__menu">
                    {children.map((child) => (
                      <li key={child.label}>
                        <a href={child.href} onClick={closeAll}>{child.label}</a>
                      </li>
                    ))}
                  </ul>
                )}
              </li>
            ))}
          </ul>
          <Button href="#developers" className="nav__cta" onClick={closeAll}>Start building</Button>
        </nav>

        <Button href="#developers" className="header__cta">Start building</Button>

        <button
          type="button"
          className="header__burger"
          aria-label={menuOpen ? 'Close menu' : 'Open menu'}
          aria-expanded={menuOpen}
          aria-controls="main-nav"
          onClick={() => setMenuOpen((v) => !v)}
        >
          <span />
          <span />
        </button>
      </div>
    </header>
  );
}
