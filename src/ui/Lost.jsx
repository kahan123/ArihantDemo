import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import Gauge from './Gauge.jsx';

/** The page that isn't there does 404. */
export default function Lost() {
  const needle = useRef(), root = useRef(), [v, setV] = useState(0), run = useRef();
  const go = () => {
    const o = { v: 0 }, turn = () => { setV(Math.round(o.v)); needle.current?.setAttribute('transform', `rotate(${-130 + (260 * o.v) / 420} 100 100)`); }; run.current?.kill();
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) { o.v = 404; turn(); return; }
    run.current = gsap.timeline({ onUpdate: turn }).to(o, { v: 118, duration: 0.6, ease: 'power2.in' }).to(o, { v: 96, duration: 0.14 }).to(o, { v: 246, duration: 0.7, ease: 'power2.in' }).to(o, { v: 220, duration: 0.14 }).to(o, { v: 404, duration: 1.2, ease: 'power3.out' }).to('.lost .gauge', { x: 'random(-3,3)', y: 'random(-3,3)', duration: 0.05, repeat: 22, yoyo: true }, 1.7);
  };
  useEffect(() => { const c = gsap.context(go, root); return () => { run.current?.kill(); c.revert(); }; }, []);
  return <main className="lost" ref={root}><Gauge needle={needle} marks={[0, 60, 120, 180, 240, 300, 360, 420]} red={0.86} minor={4}><text x="100" y="150" className="g-read">{v}</text></Gauge><div><h1>That page went by too fast.</h1><p>There is nothing at this address.</p><div className="row"><Link className="btn" to="/">Back to the bench</Link><button type="button" className="btn plain" onClick={go}>Once more</button></div></div></main>;
}
