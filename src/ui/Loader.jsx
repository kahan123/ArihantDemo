import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import data from '../data/car.json';
import { calm } from '../lib/calm.js';

const PICTURES = ['/car/whole.webp', '/img/logo.webp', ...data.pieces.map((p) => `/car/${p.name}.webp`), ...Object.keys(data.sold).map((k) => `/parts/${k}-s.webp`)];
const WORDS = ['Mounting drivetrain systems', 'Tightening the clamps', 'Changing the filters', 'Torquing the bolts'];

/** The alloy wheel. It spins up while the pictures load, the caliper bites, and it rolls off the screen leaving its track. */
export default function Loader({ needed, onGone }) {
  const page = useRef();
  const count = useRef();
  useEffect(() => {
    if (!needed) { onGone(); return undefined; } // only the front page has much to load
    let left = false;
    const shown = { value: 0 };
    const context = gsap.context(() => {
      const spin = gsap.to('.wheel-spin', { rotation: 360, svgOrigin: '100 100', duration: 1.1, ease: 'none', repeat: -1 });
      gsap.fromTo(spin, { timeScale: 0.1 }, { timeScale: 2.6, duration: 1.5, ease: 'power2.in' });
      gsap.from('.loader-text > *', { y: 26, autoAlpha: 0, duration: 0.6, stagger: 0.1, ease: 'power3.out' });
      const say = gsap.timeline({ repeat: -1 });
      WORDS.forEach((w) => say.call(() => { page.current.querySelector('.loader-say').textContent = `${w}…`; }).to({}, { duration: 0.75 }));

      const go = () => {
        if (left) return;
        left = true;
        if (calm()) { onGone(); return; }
        const distance = window.innerWidth * 0.75;
        const size = page.current.querySelector('.wheel').offsetWidth;
        gsap.timeline()
          // the brake: the pads close, sparks of light, and it stops
          .to('.caliper', { rotation: -9, svgOrigin: '100 100', duration: 0.12, ease: 'power2.in' })
          .to(spin, { timeScale: 0, duration: 0.42, ease: 'power3.out' }, '<')
          .fromTo('.brake-glow', { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.12, yoyo: true, repeat: 1, repeatDelay: 0.14 }, '<')
          .to('.loader-text', { autoAlpha: 0, y: -18, duration: 0.25 }, '-=0.1')
          .to('.caliper', { rotation: 0, autoAlpha: 0, duration: 0.15 })
          // and it rolls away: the turn matches the distance, so the tyre never slips
          .to('.wheel', { x: -distance, duration: 0.8, ease: 'power2.in' })
          .to('.wheel-spin', { rotation: `-=${(distance / (Math.PI * size)) * 360}`, svgOrigin: '100 100', duration: 0.8, ease: 'power2.in' }, '<')
          .fromTo('.tyre-track', { scaleX: 0 }, { scaleX: 1, duration: 0.8, ease: 'power2.in' }, '<')
          .call(onGone, null, '-=0.28')
          .to(page.current, { clipPath: 'inset(0% 100% 0% 0%)', duration: 0.6, ease: 'power3.inOut' }, '-=0.35')
          .set(page.current, { display: 'none' });
      };
      const pictures = PICTURES;
      let done = 0;
      const tick = () => {
        done += 1;
        gsap.to(shown, { value: (done / pictures.length) * 100, duration: 0.4, onUpdate: () => { if (count.current) count.current.textContent = `${Math.round(shown.value)}%`; } });
      };
      const load = (src) => new Promise((resolve) => {
        const im = new Image();
        im.onload = im.onerror = () => { tick(); resolve(); };
        im.src = src;
        im.decode?.().catch(() => {});
      });
      // At least long enough to see the wheel, at most eight seconds on a bad line.
      const least = new Promise((r) => { setTimeout(r, 1700); });
      Promise.race([Promise.all([least, ...pictures.map(load)]), new Promise((r) => { setTimeout(r, 8000); })]).then(() => context.add(go));
    }, page);
    return () => { left = true; context.revert(); };
  }, [needed, onGone]);
  if (!needed) return null;
  return (
    <div className="loader" ref={page} role="status" aria-label="Loading">
      <i className="tyre-track" />
      <div className="wheel">
        <Wheel />
      </div>
      <div className="loader-text"><b>Arihant <em>AutoMobiles</em></b><p className="loader-say">{WORDS[0]}…</p><small ref={count}>0%</small></div>
    </div>
  );
}

/** A ten-spoke alloy with a tyre, a drilled disc, and an orange caliper that stays still. */
export function Wheel() {
  return (
    <svg viewBox="0 0 200 200" aria-hidden="true">
      <defs>
        <linearGradient id="alloy" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#f1f5f9" /><stop offset=".45" stopColor="#94a3b8" /><stop offset="1" stopColor="#475569" /></linearGradient>
        <radialGradient id="hot"><stop offset=".55" stopColor="#f97316" stopOpacity="0" /><stop offset=".78" stopColor="#ff7a1a" stopOpacity=".95" /><stop offset="1" stopColor="#f97316" stopOpacity="0" /></radialGradient>
      </defs>
      <g className="wheel-spin">
        <circle cx="100" cy="100" r="88" fill="none" stroke="#1b2436" strokeWidth="22" />
        <circle cx="100" cy="100" r="98" fill="none" stroke="#2b374d" strokeWidth="3.500" strokeDasharray="7.200 3.066" />
        <circle cx="100" cy="100" r="52" fill="none" stroke="#334155" strokeWidth="24" />
        {Array.from({ length: 20 }, (_, i) => <circle key={i} cx={100 + 52 * Math.cos((i * Math.PI) / 10)} cy={100 + 52 * Math.sin((i * Math.PI) / 10)} r="2.300" fill="#0b0f19" />)}
      </g>
      <g className="caliper"><path d="M 44.500 70 A 64 64 0 0 1 78 40 L 85 54 A 48 48 0 0 0 58.500 77 Z" fill="#ea580c" stroke="#fb923c" strokeWidth="2" strokeLinejoin="round" /><circle cx="62" cy="58" r="3.500" fill="#fff" opacity=".8" /></g>
      <circle className="brake-glow" cx="100" cy="100" r="70" fill="url(#hot)" opacity="0" />
      <g className="wheel-spin">
        <circle cx="100" cy="100" r="76" fill="none" stroke="url(#alloy)" strokeWidth="5" /><circle cx="100" cy="100" r="79.500" fill="none" stroke="#f97316" strokeWidth="1.800" />
        {Array.from({ length: 10 }, (_, i) => <path key={i} d="M97 88 L95.500 26 Q100 23.500 104.500 26 L103 88 Z" fill="url(#alloy)" transform={`rotate(${i * 36} 100 100)`} />)}
        <circle cx="100" cy="100" r="15" fill="url(#alloy)" stroke="#334155" strokeWidth="1.500" /><circle cx="100" cy="100" r="6.500" fill="#f97316" />
        {Array.from({ length: 5 }, (_, i) => <circle key={i} cx={100 + 10.8 * Math.cos((i * Math.PI) / 2.5)} cy={100 + 10.8 * Math.sin((i * Math.PI) / 2.5)} r="1.500" fill="#1e293b" />)}
      </g>
    </svg>
  );
}
