/** A hose in a caliper. Drag the jaw or type a number, then hold the wrench to pull the clamp tight. */
import { useCallback, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { calm } from '../lib/calm.js';
import { LARGEST, SMALLEST } from '../lib/catalog.js';
import Dial, { turn } from './Dial.jsx';

const X = 400; // middle of the hose, in drawing units
const Y = 372;
const SPAN = LARGEST - SMALLEST;
/** 24 mm should look small and 316 mm should still fit, so the drawing is not to scale. */
const radiusOf = (mm) => 82 + ((mm - SMALLEST) / SPAN) * 168;
const mmOf = (radius) => SMALLEST + ((radius - 82) / 168) * SPAN;
const limit = (mm) => Math.min(LARGEST, Math.max(SMALLEST, mm));

/** An almost closed ring, open for `gap` degrees on both sides of the top. */
function band(r, gap) {
  const at = (deg) => [X + r * Math.sin((deg * Math.PI) / 180), Y - r * Math.cos((deg * Math.PI) / 180)];
  const [x, y] = at(gap);
  const [u, v] = at(360 - gap);
  return `M${x} ${y}A${r} ${r} 0 1 1 ${u} ${v}`;
}

export default function Bench({ mm, onChange, size }) {
  const drawing = useRef();
  const needle = useRef();
  const nut = useRef();
  const pull = useRef();
  const grip = useRef(null); // how far from the jaw's edge it was grabbed
  // What is on screen while things move: the hose, the clamp's size, and how loose it is (1 = loose, 0 = tight).
  const [pose, setPose] = useState({ mm: SMALLEST + 8, size: SMALLEST + 8, loose: 1 });
  const live = useRef({ mm: SMALLEST + 8, size: SMALLEST + 8, loose: 1 });
  const [typed, setTyped] = useState(null);
  const [held, setHeld] = useState(false);
  const redraw = useCallback(() => setPose({ ...live.current }), []);

  useEffect(() => {
    const now = calm() || grip.current !== null;
    const move = gsap.to(live.current, { mm, duration: now ? 0 : 0.6, ease: 'power3.out', onUpdate: redraw });
    return () => move.kill();
  }, [mm, redraw]);
  useEffect(() => {
    const move = gsap.to(live.current, { size, duration: calm() ? 0 : 0.7, ease: 'elastic.out(1, 0.55)', onUpdate: redraw });
    return () => move.kill();
  }, [size, redraw]);
  useEffect(() => () => pull.current?.kill(), []);

  const set = (value) => onChange(Math.round(limit(value) * 10) / 10);
  const pointerX = (e) => {
    const p = drawing.current.createSVGPoint();
    p.x = e.clientX;
    p.y = e.clientY;
    return p.matrixTransform(drawing.current.getScreenCTM().inverse()).x;
  };
  const tighten = (on) => {
    setHeld(on);
    pull.current?.kill();
    const s = live.current;
    pull.current = gsap.timeline({
      onUpdate: () => {
        redraw();
        needle.current?.setAttribute('transform', `rotate(${turn(1 - s.loose)} 100 100)`);
        if (nut.current) gsap.set(nut.current, { rotation: (1 - s.loose) * 1080, svgOrigin: '0 0' });
      },
    });
    if (on) pull.current.to(s, { loose: 0.12, duration: calm() ? 0.01 : 1.5 * s.loose, ease: 'power1.in' }).to(s, { loose: 0.2, duration: 0.07, yoyo: true, repeat: -1, ease: 'none' });
    else pull.current.to(s, { loose: 1, duration: 0.9, ease: 'power3.out' });
  };
  const finishTyping = () => {
    const value = parseFloat((typed ?? '').replace(',', '.'));
    if (Number.isFinite(value)) set(value);
    setTyped(null);
  };

  const { mm: d, size: s, loose } = pose;
  const r = radiusOf(d);
  const ring = Math.max(r, radiusOf(s)) + 5 + 7 * loose;
  const gap = 5 + 9 * loose + Math.max(0, (radiusOf(s) - r) * 0.08);
  const half = gap * ring * 0.0175;
  const [left, right] = [X - r, X + r];
  return (
    <div className="bench">
      <svg ref={drawing} viewBox="0 0 800 740" role="group" aria-label="Hose in a caliper">
        <defs>
          <linearGradient id="steel" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#fbfcfd" /><stop offset=".35" stopColor="#a3adba" /><stop offset=".55" stopColor="#eef2f6" /><stop offset="1" stopColor="#76818f" /></linearGradient>
          <linearGradient id="beam" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#f5f8fb" /><stop offset="1" stopColor="#aeb8c5" /></linearGradient>
          <radialGradient id="hole"><stop offset=".6" stopColor="#070a12" /><stop offset="1" stopColor="#243046" /></radialGradient>
          <pattern id="braid" width="14" height="14" patternUnits="userSpaceOnUse"><path d="M0 14 14 0M-3 3 3-3M11 17l6-6" stroke="#f97316" strokeWidth="2.400" /><path d="M0 0l14 14" stroke="#e2e8f0" strokeWidth="1" opacity=".5" /></pattern>
        </defs>
        <circle cx={X} cy={Y} r={r} fill="#151c2b" /><circle cx={X} cy={Y} r={r - 15} fill="url(#braid)" stroke="#151c2b" strokeWidth="3" /><circle cx={X} cy={Y} r={r - 25} fill="#1c2638" /><circle cx={X} cy={Y} r={Math.max(12, r - 42)} fill="url(#hole)" />
        <path d={band(ring, gap)} fill="none" stroke="#526074" strokeWidth="19" /><path d={band(ring, gap)} fill="none" stroke="url(#steel)" strokeWidth="15" />
        <g transform={`translate(${X} ${Y - ring - 20})`}>
          <rect x={-half - 34} y="-17" width="26" height="44" rx="5" fill="url(#steel)" stroke="#526074" /><rect x={half + 8} y="-17" width="26" height="44" rx="5" fill="url(#steel)" stroke="#526074" />
          <rect x={-half - 52} y="-5" width={half * 2 + 146} height="11" fill="#d5a53a" stroke="#7d5c10" /><path d={Array.from({ length: Math.floor((half * 2 + 70) / 6) }, (_, i) => `M${half + 90 - i * 6} -5l-3 11`).join('')} stroke="#7d5c10" strokeWidth="1.200" opacity=".6" />
          <g transform={`translate(${half + 46} 0)`}><g ref={nut}><path d="M0-19 16.500-9.500v19L0 19-16.500 9.500v-19z" fill="url(#steel)" stroke="#526074" strokeWidth="1.500" /><circle r="7" fill="#d5a53a" stroke="#7d5c10" /></g></g>
        </g>
        <rect x="24" y="652" width="752" height="46" fill="url(#beam)" stroke="#8592a3" />
        {Array.from({ length: 73 }, (_, i) => <path key={i} d={`M${40 + i * 10} 652v${i % 10 === 0 ? 22 : i % 5 === 0 ? 15 : 9}`} stroke="#1e293b" strokeWidth={i % 10 ? 1 : 1.8} />)}
        <path d={`M${left - 66} 640h66V${Y - 8}l-13 26v196h-53z`} fill="url(#beam)" stroke="#8592a3" /><rect x={left - 74} y="636" width="74" height="78" rx="4" fill="url(#beam)" stroke="#8592a3" />
        <g className="jaw" onPointerDown={(e) => { grip.current = pointerX(e) - right; e.currentTarget.setPointerCapture(e.pointerId); }} onPointerMove={(e) => { if (grip.current !== null && e.buttons & 1) set(mmOf(pointerX(e) - grip.current - X)); }} onPointerUp={() => { grip.current = null; }} onPointerCancel={() => { grip.current = null; }}>
          <rect x={right - 10} y={Y - 30} width="260" height="400" fill="transparent" />
          <path d={`M${right + 66} 640h-66V${Y - 8}l13 26v196h53z`} fill="url(#beam)" stroke="#8592a3" />
          <rect x={right} y="622" width="168" height="104" rx="12" fill="#0f172a" /><rect x={right + 13} y="635" width="142" height="54" rx="5" fill="#fed7aa" />
          <text x={right + 146} y="676" textAnchor="end" fontSize="38" fontWeight="700" fill="#1a0d04">{d.toFixed(1)}</text><text x={right + 20} y="654" fontSize="14" fill="#7c2d12">mm</text>
          <path d={`M${right + 60} 704h48M${right + 60} 712h48`} stroke="#f97316" strokeWidth="3" />
        </g>
      </svg>
      <div className="bench-fields">
        <label className="field"><span>Outside of the hose, mm</span><input inputMode="decimal" value={typed ?? mm} onFocus={(e) => e.target.select()} onChange={(e) => setTyped(e.target.value)} onBlur={finishTyping}
          onKeyDown={(e) => { const step = { ArrowUp: 1, ArrowDown: -1 }[e.key]; if (e.key === 'Enter') finishTyping(); if (step) { e.preventDefault(); setTyped(null); set(mm + step * (e.shiftKey ? 10 : 0.5)); } }} /></label>
        <label className="field"><span>No caliper? Tape around it, mm</span><input inputMode="decimal" placeholder={(mm * Math.PI).toFixed(0)} onChange={(e) => { const around = parseFloat(e.target.value.replace(',', '.')) / Math.PI; if (around >= SMALLEST && around <= LARGEST) set(around); }} /></label>
        <button type="button" className={`wrench${held ? ' on' : ''}`} onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); tighten(true); }} onPointerUp={() => tighten(false)} onPointerCancel={() => tighten(false)} onKeyDown={(e) => { if (e.key === ' ' && !e.repeat) { e.preventDefault(); tighten(true); } }} onKeyUp={(e) => e.key === ' ' && tighten(false)} onContextMenu={(e) => e.preventDefault()}>
          <Dial needle={needle} marks={['0', '2', '4', '6', '8', '10']} unit="Nm" value="" /><span>{held ? 'Tight' : 'Hold to tighten'}</span>
        </button>
      </div>
    </div>
  );
}
