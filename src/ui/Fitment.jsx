import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Car } from 'lucide-react';
import gsap from 'gsap';
import { calm } from '../lib/calm.js';
import { kindBySlug, pathOf } from '../lib/catalog.js';
import car from '../data/car.json';
import { Head } from './bits.jsx';

/** The kinds of parts people usually change on each car. The size still has to be checked. */
const CARS = {
  'Maruti Suzuki': { Swift: ['mswdc', 'hex', 'oil', 'radiator', 'emblem'], Baleno: ['mswdc', 'allen', 'air', 'hose', 'decal'], Brezza: ['sltb', 'flange', 'oil', 'exhaust', 'emblem'], Ertiga: ['tbolt', 'ubolt', 'fuel', 'radiator', 'custom'] },
  Tata: { Nexon: ['vtb', 'hex', 'oil', 'exhaust', 'emblem'], Harrier: ['vtb', 'flange', 'air', 'radiator', 'custom'], Altroz: ['mswdc', 'allen', 'fuel', 'hose', 'decal'], Tiago: ['sltb', 'hex', 'oil', 'radiator', 'emblem'] },
  Mahindra: { Thar: ['tbolt', 'ubolt', 'oil', 'exhaust', 'emblem'], XUV700: ['vtb', 'flange', 'air', 'radiator', 'custom'], Scorpio: ['tbolt', 'ubolt', 'fuel', 'exhaust', 'emblem'] },
  Hyundai: { Creta: ['sltb', 'flange', 'oil', 'radiator', 'emblem'], i20: ['mswdc', 'allen', 'air', 'hose', 'decal'], Verna: ['vtb', 'hex', 'fuel', 'exhaust', 'custom'] },
  Honda: { City: ['mswdc', 'hex', 'oil', 'radiator', 'emblem'], Amaze: ['sltb', 'allen', 'air', 'hose', 'decal'] },
};
const NAMES = Object.keys(CARS);

/** Pick a car, and the places where its parts go light up on the picture. */
export default function Fitment() {
  const [make, setMake] = useState(NAMES[0]);
  const [model, setModel] = useState('Swift');
  const list = CARS[make][model].map(kindBySlug);
  const box = useRef();
  useEffect(() => {
    if (calm()) return undefined;
    const context = gsap.context(() => {
      gsap.fromTo('.fit-car', { x: 60, autoAlpha: 0 }, { x: 0, autoAlpha: 1, duration: 0.6, ease: 'power3.out' });
      gsap.fromTo('.fit-dot', { scale: 0 }, { scale: 1, duration: 0.5, stagger: 0.09, delay: 0.3, ease: 'back.out(2.5)' });
      gsap.fromTo('.fit-list > *', { x: -30, autoAlpha: 0 }, { x: 0, autoAlpha: 1, duration: 0.45, stagger: 0.07, ease: 'power3.out' });
    }, box);
    return () => context.revert();
  }, [make, model]);
  const glow = (slug, on) => box.current.querySelector(`[data-dot="${slug}"]`)?.classList.toggle('on', on);
  return (
    <section className="block fit" ref={box}>
      <Head as="h2" sub="What people usually change on each car. Check the size before you order.">What does your car need?</Head>
      <div className="chips" role="group" aria-label="Make">{NAMES.map((n) => <button key={n} type="button" aria-pressed={make === n} onClick={() => { setMake(n); setModel(Object.keys(CARS[n])[0]); }}>{n}</button>)}</div>
      <div className="chips small" role="group" aria-label="Model">{Object.keys(CARS[make]).map((n) => <button key={n} type="button" aria-pressed={model === n} onClick={() => setModel(n)}><Car size={15} />{n}</button>)}</div>
      <div className="fit-both">
        <ul className="fit-list">{list.map((k) => <li key={k.slug}><Link to={pathOf(k)} onPointerEnter={() => glow(k.slug, true)} onPointerLeave={() => glow(k.slug, false)} onFocus={() => glow(k.slug, true)} onBlur={() => glow(k.slug, false)}><img src={`/parts/${k.slug}-s.webp`} alt="" width="60" height="60" loading="lazy" /><b>{k.title}</b><small>{k.where}</small></Link></li>)}</ul>
        <CarSpots className="fit-car" slugs={list.map((k) => k.slug)} />
      </div>
    </section>
  );
}

/** The closed car with a dot where each kind goes. */
export function CarSpots({ slugs, className = '' }) {
  const [x, y, w, h] = car.whole;
  const at = (v, from, size) => `${((v - from) / size) * 100}%`;
  return (
    <div className={`car-spots ${className}`} aria-hidden="true">
      <img src="/car/whole.webp" alt="" loading="lazy" />
      {slugs.map((slug) => <i key={slug} className="fit-dot" data-dot={slug} style={{ left: at(car.sold[slug][0], x, w), top: at(car.sold[slug][1], y, h) }} />)}
    </div>
  );
}
