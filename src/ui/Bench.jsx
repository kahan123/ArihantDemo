import { useCallback, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { MAX_MM, MIN_MM } from '../lib/parts.js';
import Gauge from './Gauge.jsx';

const C = 400, CY = 372, calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const rad = (mm) => 82 + ((mm - MIN_MM) / (MAX_MM - MIN_MM)) * 168; // what fits on the bench: 24 mm looks small, 316 mm fills it
const back = (r) => MIN_MM + ((r - 82) / 168) * (MAX_MM - MIN_MM), clamp = (v) => Math.min(MAX_MM, Math.max(MIN_MM, v));
const ring = (r, a, b) => { const p = (d) => [C + r * Math.sin((d * Math.PI) / 180), CY - r * Math.cos((d * Math.PI) / 180)], [x, y] = p(a), [u, v] = p(b); return `M${x} ${y}A${r} ${r} 0 1 1 ${u} ${v}`; };

/** The workbench: a hose in a caliper. Drag the jaw, type a number, then hold the key to pull the clamp tight. */
export default function Bench({ mm, onChange, size }) {
  const svg = useRef(), grab = useRef(0), needle = useRef(), key = useRef(), slack = useRef({ v: 1 }), [, paint] = useState(0), [text, setText] = useState(null), [held, setHeld] = useState(false), pull = useRef();
  const redraw = useCallback(() => paint((n) => n + 1), []);
  const shown = useRef({ mm: MIN_MM + 8, size: MIN_MM + 8 });
  useEffect(() => { const t = gsap.to(shown.current, { mm, duration: calm() || grab.current ? 0 : 0.6, ease: 'power3.out', onUpdate: redraw }); if (calm() || grab.current) { shown.current.mm = mm; redraw(); } return () => t.kill(); }, [mm, redraw]);
  useEffect(() => { // a new clamp drops on loose, then springs to size
    const t = gsap.timeline({ onUpdate: redraw }).to(shown.current, { size, duration: calm() ? 0 : 0.7, ease: 'elastic.out(1,.55)' }, 0); return () => t.kill();
  }, [size, redraw]);
  const x = (e) => { const p = svg.current.createSVGPoint(); p.x = e.clientX; p.y = e.clientY; return p.matrixTransform(svg.current.getScreenCTM().inverse()).x; };
  const set = (v) => onChange(Math.round(clamp(v) * 10) / 10);
  const turn = (on) => {
    setHeld(on); pull.current?.kill(); const s = slack.current;
    pull.current = gsap.timeline({ onUpdate: () => { redraw(); if (needle.current) needle.current.setAttribute('transform', `rotate(${-130 + 260 * Math.min(1, 1 - s.v)} 100 100)`); if (key.current) gsap.set(key.current, { rotation: (1 - s.v) * 1080, transformOrigin: '50% 50%' }); } });
    if (on) pull.current.to(s, { v: 0.12, duration: calm() ? 0.01 : 1.5 * s.v, ease: 'power1.in' }).to(s, { v: 0.2, duration: 0.07, yoyo: true, repeat: -1, ease: 'none' }); else pull.current.to(s, { v: 1, duration: 0.9, ease: 'power3.out' });
  };
  const typed = () => { if (text === null) return; const v = parseFloat(text.replace(',', '.')); if (Number.isFinite(v)) set(v); setText(null); };
  const { mm: d, size: sz } = shown.current, r = rad(d), k = slack.current.v, br = Math.max(r + 5, rad(sz) + 5) + 7 * k, gap = 5 + 9 * k + Math.max(0, (rad(sz) - r) * 0.08), L = C - r, R = C + r;
  return (
    <div className="bench">
      <svg ref={svg} viewBox="0 0 800 760" className="bench-svg" role="group" aria-label="Hose in a caliper">
        <defs>
          <linearGradient id="steel" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#fbfcfd" /><stop offset=".35" stopColor="#a9b0b6" /><stop offset=".55" stopColor="#eef1f3" /><stop offset="1" stopColor="#7f878e" /></linearGradient>
          <linearGradient id="beam" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#f4f6f7" /><stop offset="1" stopColor="#b4bbc1" /></linearGradient><radialGradient id="hole"><stop offset=".6" stopColor="#0b0c0d" /><stop offset="1" stopColor="#2a2c2f" /></radialGradient>
          <pattern id="braid" width="14" height="14" patternUnits="userSpaceOnUse"><path d="M0 14 14 0M-3 3 3-3M11 17l6-6" stroke="#d8542f" strokeWidth="2.400" /><path d="M0 0l14 14" stroke="#e9ecee" strokeWidth="1" opacity=".5" /></pattern>
        </defs>
        <ellipse cx={C} cy={CY + r + 26} rx={r * 0.95} ry="16" fill="#000" opacity=".16" />
        <circle cx={C} cy={CY} r={r} fill="#1b1d1f" /><circle cx={C} cy={CY} r={r - 15} fill="url(#braid)" stroke="#1b1d1f" strokeWidth="3" /><circle cx={C} cy={CY} r={r - 25} fill="#232628" /><circle cx={C} cy={CY} r={Math.max(12, r - 42)} fill="url(#hole)" />
        <path d={ring(br, gap, 360 - gap)} fill="none" stroke="#5d656c" strokeWidth="19" /><path d={ring(br, gap, 360 - gap)} fill="none" stroke="url(#steel)" strokeWidth="15" /><path d={ring(br + 3, gap + 4, 356 - gap)} fill="none" stroke="#fff" strokeWidth="1.600" opacity=".8" />
        <g transform={`translate(${C} ${CY - br - 20})`}>
          <rect x={-gap * br * 0.0175 - 34} y="-17" width="26" height="44" rx="5" fill="url(#steel)" stroke="#5d656c" /><rect x={gap * br * 0.0175 + 8} y="-17" width="26" height="44" rx="5" fill="url(#steel)" stroke="#5d656c" />
          <rect x={-gap * br * 0.0175 - 52} y="-5" width={gap * br * 0.035 + 146} height="11" fill="#c89a2b" stroke="#7d5c10" /><path d={Array.from({ length: Math.floor((gap * br * 0.035 + 70) / 6) }, (_, i) => `M${gap * br * 0.0175 + 90 - i * 6} -5l-3 11`).join('')} stroke="#7d5c10" strokeWidth="1.200" opacity=".6" />
          <g transform={`translate(${gap * br * 0.0175 + 46} 0)`}><g ref={key}><path d="M0-19 16.500-9.500v19L0 19-16.500 9.500v-19z" fill="url(#steel)" stroke="#5d656c" strokeWidth="1.500" /><circle r="7" fill="#c89a2b" stroke="#7d5c10" /></g></g>
        </g>
        <g className="caliper">
          <rect x="24" y="652" width="752" height="46" fill="url(#beam)" stroke="#8a9299" />{Array.from({ length: 73 }, (_, i) => <path key={i} d={`M${40 + i * 10} 652v${i % 10 === 0 ? 22 : i % 5 === 0 ? 15 : 9}`} stroke="#23272a" strokeWidth={i % 10 ? 1 : 1.800} />)}
          <path d={`M${L - 66} 640h66V${CY - 8}l-13 26v196h-53z`} fill="url(#beam)" stroke="#8a9299" transform={`translate(0 0)`} /><rect x={L - 74} y="636" width="74" height="78" rx="4" fill="url(#beam)" stroke="#8a9299" />
          <g className="jaw" onPointerDown={(e) => { grab.current = x(e) - R; e.currentTarget.setPointerCapture(e.pointerId); grab.current ||= 0.01; }} onPointerMove={(e) => { if (grab.current && e.buttons & 1) set(back(x(e) - grab.current - C)); }} onPointerUp={() => { grab.current = 0; }} onPointerCancel={() => { grab.current = 0; }}>
            <rect x={R - 10} y={CY - 30} width="260" height="400" fill="transparent" /><path d={`M${R + 66} 640h-66V${CY - 8}l13 26v196h53z`} fill="url(#beam)" stroke="#8a9299" /><rect x={R} y="622" width="168" height="104" rx="9" fill="#24282b" /><rect x={R + 13} y="635" width="142" height="54" rx="4" fill="#c5d0b4" /><text x={R + 147} y="676" className="lcd">{d.toFixed(1)}</text><text x={R + 22} y="654" className="lcd-u">mm</text><path d={`M${R + 60} 706h48M${R + 60} 714h48`} stroke="#6d757c" strokeWidth="3" />
          </g>
        </g>
      </svg>
      <div className="bench-ui">
        <label className="mm">Outside diameter<span><input inputMode="decimal" value={text ?? mm} onFocus={(e) => e.target.select()} onChange={(e) => setText(e.target.value)} onBlur={typed} onKeyDown={(e) => { if (e.key === 'Enter') typed(); const s = { ArrowUp: 1, ArrowDown: -1 }[e.key]; if (s) { e.preventDefault(); setText(null); set(mm + s * (e.shiftKey ? 10 : 0.5)); } }} />mm</span></label>
        <label className="mm">No caliper? Tape around it<span><input inputMode="decimal" placeholder={(mm * Math.PI).toFixed(0)} aria-label="Distance around the hose in millimetres" onChange={(e) => { const v = parseFloat(e.target.value.replace(',', '.')); if (v / Math.PI >= MIN_MM && v / Math.PI <= MAX_MM) set(v / Math.PI); }} />mm</span></label>
      </div>
      <button type="button" className="torque" data-held={held || undefined} aria-label="Hold to tighten the clamp" onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); turn(true); }} onPointerUp={() => turn(false)} onPointerCancel={() => turn(false)} onKeyDown={(e) => { if (e.key === ' ' && !e.repeat) { e.preventDefault(); turn(true); } }} onKeyUp={(e) => e.key === ' ' && turn(false)} onContextMenu={(e) => e.preventDefault()}><Gauge needle={needle} marks={[0, 2, 4, 6, 8, 10]} /><span>{held ? 'Tight' : 'Hold to tighten'}</span></button>
    </div>
  );
}
