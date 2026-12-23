import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import { useApp } from '../state.jsx';
import { FAMILIES, GROUPS, PARTS, around, readOrder, rupees } from '../lib/parts.js';
import Bench from './Bench.jsx';
import Qty from './Qty.jsx';

gsap.registerPlugin(ScrollTrigger, SplitText);
const SAMPLE = 'TX M05 B06 62 WH x 10\n25 x HB-M8-25\nTV M03 B06 79, 2\nHB-M8-26 x 5';
const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
export default function Home() {
  const [mm, setMm] = useState(62), fits = around(mm), root = useRef(), [pick, setPick] = useState(null), on = fits.find((f) => f.family.id === pick && f.covers) || fits[0];
  useEffect(() => { if (calm()) return; const o = { v: 34 }, t = gsap.to(o, { v: 62, duration: 1.5, delay: 0.5, ease: 'power3.inOut', onUpdate: () => setMm(Math.round(o.v * 10) / 10) }), stop = () => t.kill(); addEventListener('pointerdown', stop, { once: true }); return () => { t.kill(); removeEventListener('pointerdown', stop); }; }, []);
  useLayoutEffect(() => {
    if (calm()) return; const c = gsap.context(() => {
      const s = SplitText.create('.hero h1', { type: 'lines', mask: 'lines' }); gsap.timeline({ defaults: { ease: 'power4.out' } }).from(s.lines, { yPercent: 110, duration: 0.9, stagger: 0.09 }).from('.bench-svg', { x: 160, autoAlpha: 0, duration: 1.1 }, 0.1).from('.hero-l > :not(h1), .bench-ui, .torque', { y: 26, autoAlpha: 0, duration: 0.6, stagger: 0.07, clearProps: 'all' }, 0.45);
      gsap.utils.toArray('.shelf li').forEach((li, i) => gsap.from(li.querySelector('img'), { rotation: i % 2 ? 70 : -70, x: i % 2 ? 90 : -90, autoAlpha: 0, duration: 1, ease: 'power3.out', scrollTrigger: { trigger: li, start: 'top 90%' } }));
    }, root); return () => c.revert();
  }, []);
  return (
    <main ref={root}>
      <section className="hero"><div className="hero-l"><h1>Measure it.<br />We have the clamp.</h1><p>Drag the caliper onto your hose, or type what you measured. These are the closest of {PARTS.filter((p) => p.mm).length} clamps sold by diameter.</p>
        <ul className="fits">{fits.map((f) => <Fit key={f.family.id} f={f} mm={mm} on={f === on} choose={() => setPick(f.family.id)} jump={(v) => { setPick(f.family.id); setMm(v); }} />)}</ul></div>
        <Bench mm={mm} onChange={setMm} size={on.part.mm} /></section>
      <Paste />
      <section className="shelf"><h2>Everything else on the shelf</h2><ul>{GROUPS.map((g) => { const fs = FAMILIES.filter((f) => f.group === g), n = PARTS.filter((p) => fs.some((f) => f.id === p.family)).length; return <li key={g}><Link to={`/parts?group=${g}`}><img src={`/img/${g === 'Clamps' ? 'sswd' : fs[0].img}.webp`} alt="" loading="lazy" /><b>{g}</b><span>{n} {n === 1 ? 'part' : 'parts'}</span></Link></li>; })}</ul></section>
    </main>
  );
}

function Fit({ f, mm, on, choose, jump }) {
  const { add } = useApp(), [n, setN] = useState(1), p = f.part;
  if (!f.covers) return <li className="fit off"><b>{f.family.name}</b><span>None near {mm} mm. They run {f.prev || !f.next ? `up to ${p.mm}` : `from ${p.mm}`} mm. <button type="button" onClick={() => jump(p.mm)}>Go there</button></span></li>;
  return (
    <li className="fit" data-on={on || undefined} onPointerEnter={(e) => e.pointerType === 'mouse' && choose()} onFocus={choose}>
      <img src={`/img/${p.img}.webp`} alt="" /><div><b>{f.family.name}</b><span className="no">{p.no}</span>
        <span className="sizes">{f.prev && <button type="button" onClick={() => jump(f.prev)} aria-label={`The size below, ${f.prev} millimetres`}>{f.prev}</button>}<strong>{p.mm} mm</strong>{f.next && <button type="button" onClick={() => jump(f.next)} aria-label={`The size above, ${f.next} millimetres`}>{f.next}</button>}</span></div>
      <div className="buy"><b>{rupees(p.price)}</b><Qty value={n} onChange={setN} label={`How many ${p.no}`} /><button type="button" className="btn" onClick={() => add(p, n)}>Add</button></div>
    </li>
  );
}

function Paste() {
  const { addAll } = useApp(), [text, setText] = useState(''), rows = useMemo(() => readOrder(text), [text]), good = rows.filter((r) => r.part);
  const swap = (r, p) => setText(text.split('\n').map((l) => (l.trim() === r.line ? `${p.no} x ${r.qty}` : l)).join('\n'));
  return (
    <section className="paste" id="paste"><div><h2>Already have a list?</h2><p>Paste it as you’d write it on paper: a part number and how many, one to a line.</p><label><span className="sr">Your list</span><textarea rows={7} value={text} spellCheck={false} placeholder={SAMPLE} onChange={(e) => setText(e.target.value)} /></label>{!text && <button type="button" className="link" onClick={() => setText(SAMPLE)}>Try it with this example</button>}</div>
      <div className="slip" aria-live="polite">{rows.length ? <><ul>{rows.map((r, i) => <li key={i} data-bad={!r.part || undefined}>{r.part ? <><b>{r.qty}</b><span>{r.part.no}<small>{FAMILIES.find((f) => f.id === r.part.family).name}, {r.part.size}</small></span><em>{rupees(Math.round(r.part.price * r.qty * 100) / 100)}</em></> : <><b>?</b><span>{r.line}<small>{r.maybe.length ? 'Not in the list. Did you mean' : 'Not in the list. Check the number.'} {r.maybe.map((p) => <button key={p.id} type="button" onClick={() => swap(r, p)}>{p.no}</button>)}</small></span></>}</li>)}</ul><button type="button" className="btn" disabled={!good.length} onClick={() => { addAll(good); setText(rows.filter((r) => !r.part).map((r) => r.line).join('\n')); }}>Add {good.length} {good.length === 1 ? 'part' : 'parts'} to the order</button></> : <p className="wait">Your parts appear here as you type.</p>}</div></section>
  );
}
