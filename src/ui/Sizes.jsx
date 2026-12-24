import { useCallback, useEffect, useLayoutEffect, useRef } from 'react';
import { calm } from '../lib/calm.js';
import { partsOf, rupees } from '../lib/catalog.js';

const STEP = 20; // pixels between two sizes on the ruler
export const MANY = 9; // from here on a ruler is quicker than buttons

const sorted = new Map();
/** Every size of one kind, smallest first where the size is a number. */
export function sizesOf(slug) {
  if (!sorted.has(slug)) {
    const list = partsOf(slug);
    sorted.set(slug, list.every((p) => p.mm) ? [...list].sort((a, b) => a.mm - b.mm) : list);
  }
  return sorted.get(slug);
}
/** A bigger size gets a bigger picture. */
export const grow = (parts, at) => (parts.length > MANY ? 0.7 + (0.3 * at) / (parts.length - 1) : 1);

/** Where a ruler starts: with sizes on both sides, so it is plain that it moves. */
export const startAt = (parts) => (parts.length > MANY ? Math.floor(parts.length / 3) : 0);

/** Picks one size: a few of them are buttons, many of them are a ruler. */
export function SizePick({ parts, at, onPick, label }) {
  if (parts.length > MANY) return <Ruler parts={parts} at={at} onPick={onPick} label={label} />;
  return <div className="sizes" role="group" aria-label={label}>{parts.map((p, i) => <button key={p.id} type="button" aria-pressed={i === at} onClick={() => onPick(i)}>{p.size}</button>)}</div>;
}

/**
 * A ruler you pull past a mark. It is an ordinary scrolling strip, so a thumb, a trackpad and momentum all feel the way
 * they should; a mouse can drag it, and the arrow keys move it one size at a time.
 */
function Ruler({ parts, at, onPick, label }) {
  const strip = useRef();
  const rest = useRef();
  const drag = useRef(null);
  const last = parts.length - 1;
  const every = Math.ceil(64 / STEP);
  const slide = useCallback((i, smooth = true) => strip.current.scrollTo({ left: Math.max(0, Math.min(last, i)) * STEP, behavior: smooth && !calm() ? 'smooth' : 'instant' }), [last]);

  useLayoutEffect(() => { slide(at, false); }, [parts]); // eslint-disable-line react-hooks/exhaustive-deps -- only when the kind changes
  // Somebody else picked a size: go there.
  useEffect(() => { if (!drag.current && Math.abs(strip.current.scrollLeft - at * STEP) > STEP) slide(at); }, [at, slide]);
  useEffect(() => () => clearTimeout(rest.current), []);

  const scrolled = () => {
    const i = Math.max(0, Math.min(last, Math.round(strip.current.scrollLeft / STEP)));
    if (i !== at) onPick(i);
    clearTimeout(rest.current);
    rest.current = setTimeout(() => { if (!drag.current && Math.abs(strip.current.scrollLeft - i * STEP) > 1) slide(i); }, 130);
  };
  const down = (e) => {
    if (e.pointerType !== 'mouse' || e.button) return;
    drag.current = { x: e.clientX, from: strip.current.scrollLeft, moved: false };
    strip.current.setPointerCapture(e.pointerId);
  };
  const move = (e) => {
    const d = drag.current;
    if (!d) return;
    if (Math.abs(e.clientX - d.x) > 3) d.moved = true;
    if (d.moved) strip.current.scrollLeft = d.from - (e.clientX - d.x);
  };
  const up = (e) => {
    const d = drag.current;
    drag.current = null;
    if (d?.moved) slide(Math.round(strip.current.scrollLeft / STEP));
    else if (d) tap(e);
  };
  const tap = (e) => { const r = strip.current.getBoundingClientRect(); slide(Math.round((strip.current.scrollLeft + e.clientX - r.left - r.width / 2) / STEP)); };
  const key = (e) => {
    const to = { ArrowRight: at + 1, ArrowUp: at + 1, ArrowLeft: at - 1, ArrowDown: at - 1, PageUp: at + 10, PageDown: at - 10, Home: 0, End: last }[e.key];
    if (to === undefined) return;
    e.preventDefault();
    onPick(Math.max(0, Math.min(last, to)));
  };
  return (
    <div className="ruler">
      <div
        className="ruler-strip" ref={strip} role="slider" tabIndex={0} aria-label={label} aria-valuemin={1} aria-valuemax={parts.length} aria-valuenow={at + 1} aria-valuetext={`${parts[at].size}, ${rupees(parts[at].price)}`}
        onScroll={scrolled} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={() => { drag.current = null; }} onClick={(e) => { if (e.nativeEvent.pointerType !== 'mouse') tap(e); }} onKeyDown={key}
      >
        <div className="ruler-marks" style={{ width: last * STEP, '--step': `${STEP}px`, '--big': `${STEP * every}px` }}>
          {parts.map((p, i) => i % every === 0 && <span key={p.id} style={{ left: i * STEP }}>{p.mm ?? p.size}</span>)}
        </div>
      </div>
      <i className="ruler-pin" aria-hidden="true" />
    </div>
  );
}

/** Every size at once, as a board. Tap one to pick it, or fill in how many you want of each. */
export function Board({ parts, picked, onPick, counts, onCount, inCart }) {
  const wide = parts.some((p) => p.size.length > 9);
  return (
    <ul className={`board${wide ? ' wide' : ''}`}>
      {parts.map((p, i) => {
        const n = counts?.[p.id];
        const words = <><b>{p.size}</b><small>{rupees(p.price)}</small></>;
        return (
          <li key={p.id}>
            {counts
              ? <label className={`cell${n ? ' on' : ''}`}>{words}<input inputMode="numeric" placeholder="0" aria-label={`How many ${p.no}`} value={n || ''} onFocus={(e) => e.target.select()} onChange={(e) => onCount(p.id, Math.min(99_999, Number(e.target.value.replace(/\D/g, ''))))} /></label>
              : <button type="button" className={`cell${i === picked ? ' on' : ''}`} aria-pressed={i === picked} title={p.no} onClick={() => onPick(i)}>{words}{inCart[p.id] > 0 && <em aria-label={`${inCart[p.id]} in the cart`}>{inCart[p.id]}</em>}</button>}
          </li>
        );
      })}
    </ul>
  );
}
