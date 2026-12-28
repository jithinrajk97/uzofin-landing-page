import { useRef } from 'react';
import { gsap, useGSAP, MOTION_OK } from '../../utils/gsap.js';
import { useReveal } from '../../hooks/useReveal.js';
import Button from '../../components/Button.jsx';
import discLeft from '../../assets/disc-left.webp';
import discRight from '../../assets/disc-right.webp';
import './Future.scss';

const LOOP = [[-4.9, 0.54], [-3.5, 2.1], [-1.2, -0.8], [-4.7, -2.3]];
const LAP_SECONDS = 60;
const TILT = 10;
const DEPTH = 0.08;

const JOIN_SECONDS = 16;
const PAIR = [
  { side: 'left', sign: 1, home: [-4.9, 0.54] },
  { side: 'right', sign: -1, home: [0.93, -1.55] },
];

function pointOnLoop(stops, at) {
  const n = stops.length;
  const i = Math.floor(at);
  const t = at - i;
  const [a, b, c, d] = [i + n - 1, i, i + 1, i + 2].map((k) => stops[k % n]);
  return [0, 1].map((axis) => 0.5 * (
    2 * b[axis]
    + (c[axis] - a[axis]) * t
    + (2 * a[axis] - 5 * b[axis] + 4 * c[axis] - d[axis]) * t ** 2
    + (3 * b[axis] - a[axis] - 3 * c[axis] + d[axis]) * t ** 3
  ));
}

function evenLoop(stops, count = 400) {
  const fine = Array.from({ length: count * 4 + 1 }, (_, k) => pointOnLoop(stops, (k / (count * 4)) * stops.length));
  const travelled = [0];
  for (let k = 1; k < fine.length; k += 1) {
    travelled.push(travelled[k - 1] + Math.hypot(fine[k][0] - fine[k - 1][0], fine[k][1] - fine[k - 1][1]));
  }
  const total = travelled.at(-1);
  let k = 0;
  return Array.from({ length: count + 1 }, (_, step) => {
    while (k < fine.length - 1 && travelled[k] < (total * step) / count) k += 1;
    return fine[k];
  });
}

function swing(max) {
  let side = gsap.utils.random([-1, 1]);
  return () => {
    side = -side;
    return side * gsap.utils.random(max * 0.4, max);
  };
}

export default function Future() {
  const root = useRef(null);
  useReveal(root);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        const discs = PAIR.map((disc) => ({
          ...disc,
          el: root.current.querySelector(`.future__disc--${disc.side}`),
        }));
        const route = evenLoop(LOOP);
        const float = { lap: 0, joined: 0, x: 0, y: 0 };

        const place = () => {
          const at = float.lap * (route.length - 1);
          const from = Math.min(Math.floor(at), route.length - 2);
          const point = [0, 1].map((axis) => (
            gsap.utils.interpolate(route[from][axis], route[from + 1][axis], at - from)
          ));
          const balance = Math.sin(float.lap * Math.PI * 2);

          discs.forEach(({ el, sign, home }) => {
            const [x, y] = [float.x, float.y].map((swayed, axis) => {
              const gap = home[axis] - sign * LOOP[0][axis];
              return sign * (point[axis] + swayed) + gap * (1 - float.joined) - home[axis];
            });
            el.style.transform = `translate(${x.toFixed(4)}em, ${y.toFixed(4)}em)`
              + ` rotate(${(-sign * balance * TILT).toFixed(3)}deg)`
              + ` scale(${(1 + sign * balance * DEPTH).toFixed(4)})`;
          });
        };

        const sway = { ease: 'sine.inOut', repeat: -1, repeatRefresh: true };
        gsap.timeline({
          onUpdate: place,
          scrollTrigger: { trigger: root.current, toggleActions: 'play pause resume pause' },
        })
          .to(float, { joined: 1, duration: JOIN_SECONDS, ease: 'sine.inOut' }, 0)
          .to(float, { lap: 1, duration: LAP_SECONDS, ease: 'none', repeat: -1 }, 0)
          .to(float, { x: swing(0.12), duration: 9, ...sway }, 0)
          .to(float, { y: swing(0.14), duration: 7.5, ...sway }, 0);

        return () => gsap.set('.future__disc', { clearProps: 'transform' });
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section className="future" ref={root}>
      <h2 data-reveal>
        <span className="future__disc future__disc--right" aria-hidden="true"><img src={discRight} alt="" /></span>
        <span className="future__disc future__disc--left" aria-hidden="true"><img src={discLeft} alt="" /></span>
        <span className="future__line">The future of your</span>{' '}
        <span className="future__line">industry <em>starts here</em></span>
      </h2>
      <div className="future__cta" data-reveal="0.15">
        <Button href="#contact">Book a Demo</Button>
        <Button href="#developers" variant="outline">Build AI</Button>
      </div>
    </section>
  );
}
