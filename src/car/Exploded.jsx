/**
 * The car on the front page. It drives in, revs, and bursts into its pieces; every kind of part the shop
 * sells flies out of the place where it belongs. Each piece is a picture with its own direction (tools/car).
 */
import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Hammer, Wrench } from 'lucide-react';
import gsap from 'gsap';
import data from '../data/car.json';
import { KINDS, partsOf, pathOf, rupees } from '../lib/catalog.js';
import { calm, willMorph } from '../lib/calm.js';
import { sparks } from './sparks.js';

/** The piece of the car each kind of part sits on, and where it floats: [left, top] on a wide screen, then on a phone, in %. */
const SPOTS = {
  air: ['airbox', [41.5, 12], [10, 6]], allen: ['cover', [52, 9.5], [30, 6]], hex: ['head', [62.5, 9], [50, 6]], flange: ['turbo', [73, 9.5], [70, 6]], oil: ['block', [83.5, 12], [90, 6]], vtb: ['turbo', [94, 19], [20, 19]],
  fuel: ['tank', [95, 40], [40, 19]], decal: ['door_front_near', [94.5, 60], [60, 19]], ubolt: ['exhaust_line', [92, 80], [80, 19]],
  custom: ['plate', [30, 90], [10, 81]], emblem: ['badge', [40.5, 91], [30, 81]], tbolt: ['charge', [51, 91.5], [50, 81]], sltb: ['charge', [61.5, 92], [70, 81]], exhaust: ['exhaust_line', [72, 91.5], [90, 81]], hose: ['tank', [82, 91], [20, 94]],
  radiator: ['hose_top', [7, 66], [40, 94]], mswdc: ['hose_top', [18, 77], [60, 94]], sswd: ['hose_top', [7, 90], [80, 94]],
};
const pieces = new Map(data.pieces.map((p) => [p.name, p]));
const FAR = 0.84; // 1 = as far as the 3D scene says

let seen = false; // the drive-in is for the first visit only

export default function Exploded({ start, children }) {
  const stage = useRef();
  const car = useRef();
  const canvas = useRef();
  const wire = useRef();
  const show = useRef();
  const [apart, setApart] = useState(true);
  const [on, setOn] = useState(null); // the part being pointed at
  const [settled, setSettled] = useState(false);

  /** Where a part belongs right now, in stage pixels: its place on the car, moved along with the piece it sits on. */
  const anchorOf = useCallback((slug, burst) => {
    const [host] = SPOTS[slug];
    const [x, y] = data.sold[slug];
    const p = pieces.get(host);
    const box = car.current;
    const move = burst ? FAR : 0;
    return [box.offsetLeft + (x + p.dx * move) * box.offsetWidth, box.offsetTop + (y + p.dy * move) * box.offsetHeight];
  }, []);

  useEffect(() => {
    if (!start) return undefined;
    const q = gsap.utils.selector(stage);
    const layers = q('.piece');
    const spots = q('.spot');
    const at = (el) => pieces.get(el.dataset.name);
    const home = (i, el) => anchorOf(el.dataset.slug, false);
    const context = gsap.context(() => {
      const burst = gsap.timeline({ paused: true })
        .set(q('.whole'), { autoAlpha: 0 }, 0)
        .set(layers, { autoAlpha: 1 }, 0)
        .fromTo(layers, { xPercent: 0, yPercent: 0, scale: 1, rotation: 0 }, {
          xPercent: (i, el) => (at(el).dx / at(el).w) * 100 * FAR,
          yPercent: (i, el) => (at(el).dy / at(el).h) * 100 * FAR,
          scale: (i, el) => at(el).s,
          rotation: (i, el) => (/wheel|badge|fan/.test(el.dataset.name) ? 24 : 0),
          duration: 1.5,
          ease: 'expo.out',
          stagger: { amount: 0.16, from: 'random' },
        }, 0)
        .fromTo(spots, {
          x: (i, el) => home(i, el)[0] - el.offsetLeft - el.offsetWidth / 2,
          y: (i, el) => home(i, el)[1] - el.offsetTop - el.offsetHeight / 2,
          scale: 0.12, rotation: () => gsap.utils.random(-160, 160), autoAlpha: 0,
        }, { x: 0, y: 0, scale: 1, rotation: 0, autoAlpha: 1, duration: 1.35, ease: 'back.out(1.25)', stagger: { amount: 0.42, from: 'random' } }, 0.06)
        .fromTo(q('.spot span'), { autoAlpha: 0, y: -6 }, { autoAlpha: 1, y: 0, duration: 0.4, stagger: 0.02 }, 1.15);
      show.current = burst;

      const bang = () => {
        sparks(canvas.current, [car.current.offsetLeft + car.current.offsetWidth * 0.38, car.current.offsetTop + car.current.offsetHeight * 0.56]);
        gsap.fromTo(q('.shock'), { scale: 0.1, autoAlpha: 0.95 }, { scale: 3.4, autoAlpha: 0, duration: 0.85, ease: 'power3.out' });
        gsap.fromTo(q('.flash'), { autoAlpha: 0.9 }, { autoAlpha: 0, duration: 0.5, ease: 'power2.out' });
        gsap.fromTo(car.current, { x: 0, y: 0 }, { keyframes: { x: [0, -11, 9, -6, 4, 0], y: [0, 7, -8, 5, -2, 0] }, duration: 0.45, ease: 'none' });
      };
      const done = () => {
        setSettled(true);
        spots.forEach((s, i) => gsap.to(s.firstChild, { y: i % 2 ? 7 : -7, rotation: i % 3 ? 3 : -3, duration: 2.4 + (i % 5) * 0.35, ease: 'sine.inOut', repeat: -1, yoyo: true }));
      };

      if (calm()) {
        burst.progress(1);
        setSettled(true);
        return;
      }
      if (seen) {
        gsap.timeline().from(car.current, { scale: 0.92, autoAlpha: 0, duration: 0.35 }).call(bang).add(burst.tweenFromTo(0, burst.duration(), { duration: burst.duration() * 0.8, ease: 'none' })).call(done);
        return;
      }
      seen = true;
      const reach = window.innerWidth;
      gsap.timeline()
        .set(layers, { autoAlpha: 0 })
        .fromTo(car.current, { x: reach * 0.95, rotation: 1.4 }, { x: 0, rotation: -1.6, duration: 1.15, ease: 'power3.out' })
        .fromTo(q('.streaks i'), { scaleX: 0, autoAlpha: 0.7 }, { scaleX: 1, autoAlpha: 0, duration: 0.7, stagger: 0.05, ease: 'power2.out' }, 0.1)
        .to(car.current, { rotation: 0, duration: 0.45, ease: 'back.out(2.4)' }, '-=0.12')
        // the engine revs: shorter and harder each time
        .to(car.current, { x: '+=3', y: -2, duration: 0.035, repeat: 11, yoyo: true, ease: 'none' })
        .to(q('.headlight'), { autoAlpha: 1, duration: 0.08, repeat: 3, yoyo: true }, '<')
        .to(car.current, { x: '+=5', y: -4, duration: 0.026, repeat: 13, yoyo: true, ease: 'none' }, '+=0.05')
        .to(q('.headlight'), { autoAlpha: 1, duration: 0.12 }, '<')
        .call(bang)
        .to(q('.headlight'), { autoAlpha: 0, duration: 0.4 })
        .add(burst.tweenFromTo(0, burst.duration(), { duration: burst.duration(), ease: 'none' }), '<')
        .call(done);
    }, stage);
    return () => context.revert();
  }, [start, anchorOf]);

  // The whole scene leans with the pointer; what is closer moves more.
  useEffect(() => {
    if (!settled || calm() || !window.matchMedia('(pointer: fine)').matches) return undefined;
    const box = stage.current;
    const moves = [[car.current, 14], [box.querySelector('.spots'), 30]].map(([el, n]) => [gsap.quickTo(el, 'x', { duration: 0.9, ease: 'power3.out' }), gsap.quickTo(el, 'y', { duration: 0.9, ease: 'power3.out' }), n]);
    const lean = (e) => {
      const r = box.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5;
      const y = (e.clientY - r.top) / r.height - 0.5;
      moves.forEach(([mx, my, n]) => { mx(-x * n); my(-y * n * 0.6); });
    };
    box.addEventListener('pointermove', lean);
    return () => box.removeEventListener('pointermove', lean);
  }, [settled]);

  /** Draws a line from the part to the place on the car where it goes. */
  const point = (slug, e) => {
    if (!settled || !apart) return;
    setOn(slug);
    const box = stage.current.getBoundingClientRect();
    const img = e.currentTarget.querySelector('img').getBoundingClientRect();
    const shift = car.current.getBoundingClientRect();
    const [ax, ay] = anchorOf(slug, true);
    const from = [img.left - box.left + img.width / 2, img.top - box.top + img.height / 2];
    const to = [ax + shift.left - box.left - car.current.offsetLeft, ay + shift.top - box.top - car.current.offsetTop];
    const bend = [(from[0] + to[0]) / 2, from[1] + (to[1] - from[1]) * 0.18];
    const [line, dot] = wire.current.children;
    line.setAttribute('d', `M ${to} Q ${bend} ${from}`);
    dot.setAttribute('cx', to[0]);
    dot.setAttribute('cy', to[1]);
    gsap.killTweensOf([line, dot]);
    if (calm()) return;
    gsap.fromTo(line, { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.45, ease: 'power2.out' });
    gsap.fromTo(dot, { attr: { r: 0 } }, { attr: { r: 7 }, duration: 0.5, ease: 'back.out(3)' });
  };

  const toggle = () => {
    const burst = show.current;
    setOn(null);
    if (apart) {
      burst.timeScale(1.9).reverse();
      gsap.fromTo(car.current, { y: 0 }, { keyframes: { y: [0, 6, -2, 0] }, duration: 0.3, delay: burst.duration() / 1.9 });
    } else {
      sparks(canvas.current, [car.current.offsetLeft + car.current.offsetWidth * 0.38, car.current.offsetTop + car.current.offsetHeight * 0.56], 40);
      burst.timeScale(1).play();
    }
    setApart(!apart);
  };

  const host = on && SPOTS[on][0];
  return (
    <section className={`stage${on ? ' pointing' : ''}`} ref={stage} aria-label="The car, taken apart">
      <div className="hero-words">{children}</div>
      <div className="streaks" aria-hidden="true"><i /><i /><i /><i /><i /></div>
      <div className="carbox" ref={car} aria-hidden="true" style={{ aspectRatio: 1 / data.ratio }}>
        <i className="car-shadow" />
        <img className="whole" src="/car/whole.webp" alt="" style={{ left: `${data.whole[0] * 100}%`, top: `${data.whole[1] * 100}%`, width: `${data.whole[2] * 100}%` }} />
        {data.pieces.map((p) => <img key={p.name} className={`piece${host === p.name ? ' lit' : ''}`} data-name={p.name} src={`/car/${p.name}.webp`} alt="" decoding="async" style={{ left: `${p.x * 100}%`, top: `${p.y * 100}%`, width: `${p.w * 100}%` }} />)}
        <i className="headlight" style={{ left: '27%', top: '74%' }} /><i className="headlight" style={{ left: '6%', top: '58%' }} />
        <i className="shock" /><i className="flash" />
      </div>
      <canvas ref={canvas} aria-hidden="true" />
      <svg className="wire" ref={wire} aria-hidden="true"><path pathLength="1" strokeDasharray="1" /><circle r="0" /></svg>
      <nav className="spots" aria-label="Parts of the car">
        {KINDS.map((kind) => {
          const [, [x, y], [px, py]] = SPOTS[kind.slug];
          const list = partsOf(kind.slug);
          return (
            <Link
              key={kind.slug} to={pathOf(kind)} viewTransition onClick={willMorph} className={`spot${on === kind.slug ? ' on' : ''}`} data-slug={kind.slug}
              style={{ '--x': `${x}%`, '--y': `${y}%`, '--px': `${px}%`, '--py': `${py}%` }}
              onPointerEnter={(e) => point(kind.slug, e)} onFocus={(e) => point(kind.slug, e)} onPointerLeave={() => setOn(null)} onBlur={() => setOn(null)}
            >
              <img src={`/parts/${kind.slug}-s.webp`} alt="" style={{ viewTransitionName: `part-${kind.slug}` }} />
              <span><b>{kind.short}</b><small>{list.length} from {rupees(Math.min(...list.map((p) => p.price)))}</small></span>
            </Link>
          );
        })}
      </nav>
      <button type="button" className="btn ghost take-apart" onClick={toggle} disabled={!settled}>{apart ? <><Wrench size={17} />Put it back together</> : <><Hammer size={17} />Take it apart</>}</button>
    </section>
  );
}
