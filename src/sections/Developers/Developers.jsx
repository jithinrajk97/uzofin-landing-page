import { useRef } from 'react';
import { useReveal } from '../../hooks/useReveal.js';
import ApiLines from '../../components/ApiLines.jsx';
import Button from '../../components/Button.jsx';
import './Developers.scss';

export default function Developers() {
  const root = useRef(null);
  useReveal(root);

  return (
    <section className="developers" id="developers" ref={root}>
      <h2 data-reveal>Build Faster with Our <em>Powerful API’s</em></h2>
      <p data-reveal="0.1">
        Plug into secure, developer-friendly financial API’s and launch in days, not months
      </p>
      <div className="developers__cta">
        <ApiLines className="developers__lines" />
        <div data-reveal="0.9"><Button href="#support">Start building</Button></div>
      </div>
    </section>
  );
}
