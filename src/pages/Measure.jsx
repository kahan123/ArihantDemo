import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ShoppingCart } from 'lucide-react';
import gsap from 'gsap';
import { calm } from '../lib/calm.js';
import { clampsFor, kindBySlug, partsOf, pathOf, readList, rupees } from '../lib/catalog.js';
import { useShop } from '../state.jsx';
import Bench from '../ui/Bench.jsx';
import { Crumbs, flyToCart, Head, Page, Qty } from '../ui/bits.jsx';

const SAMPLE = 'TX M05 B06 62 WH x 10\n25 x HB-M8-25\nOF-8001, 4\nHB-M8-26 x 5';

export default function Measure() {
  const [mm, setMm] = useState(62);
  const [picked, setPicked] = useState(null);
  const fits = useMemo(() => clampsFor(mm), [mm]);
  const on = fits.find((f) => f.kind.slug === picked) || fits[0];
  // The jaw closes on the hose by itself once, so it is clear that it moves.
  useEffect(() => {
    if (calm()) return undefined;
    const from = { v: 34 };
    const move = gsap.to(from, { v: 62, duration: 1.4, delay: 0.4, ease: 'power3.inOut', onUpdate: () => setMm(Math.round(from.v * 10) / 10) });
    const stop = () => move.kill();
    window.addEventListener('pointerdown', stop, { once: true });
    return () => { stop(); window.removeEventListener('pointerdown', stop); };
  }, []);
  return (
    <Page title="Find your size">
      <Crumbs path={[['Find your size']]} />
      <Head sub="Drag the caliper onto your hose, or type what you measured. These clamps fit it best.">Measure it, we have the clamp</Head>
      <div className="measure">
        <Bench mm={mm} onChange={setMm} size={on.part.mm} />
        <ul className="fits">{fits.map((f) => <Fit key={f.kind.slug} fit={f} on={f === on} choose={() => setPicked(f.kind.slug)} jump={(v) => { setPicked(f.kind.slug); setMm(v); }} />)}</ul>
      </div>
      <Paste />
    </Page>
  );
}

function Fit({ fit: { kind, part, off }, on, choose, jump }) {
  const { add } = useShop();
  const [qty, setQty] = useState(1);
  const sizes = [...new Set(partsOf(kind.slug).map((p) => p.mm))].sort((a, b) => a - b);
  const i = sizes.indexOf(part.mm);
  const far = Math.abs(off) > 6;
  return (
    <li className={`card fit-row${on ? ' on' : ''}`} onPointerEnter={(e) => e.pointerType === 'mouse' && choose()} onFocus={choose}>
      <img src={`/parts/${kind.slug}-s.webp`} alt="" width="84" height="84" />
      <div><Link to={pathOf(kind)}><b>{kind.title}</b></Link><span className="dim">{part.no}</span>
        <span className="sizes">{sizes[i - 1] && <button type="button" aria-label={`The size below, ${sizes[i - 1]} mm`} onClick={() => jump(sizes[i - 1])}>{sizes[i - 1]}</button>}<strong className={far ? 'low' : ''}>{part.mm} mm</strong>{sizes[i + 1] && <button type="button" aria-label={`The size above, ${sizes[i + 1]} mm`} onClick={() => jump(sizes[i + 1])}>{sizes[i + 1]}</button>}</span>
        {far && <small className="low">{Math.abs(off)} mm away. The nearest we have.</small>}</div>
      <div className="fit-buy"><b>{rupees(part.price)}</b><Qty value={qty} onChange={setQty} label={`How many ${part.no}`} /><button type="button" className="btn small" onClick={(e) => { add(part, qty); flyToCart(e.currentTarget.closest('li').querySelector('img')); setQty(1); }}><ShoppingCart size={16} />Add</button></div>
    </li>
  );
}

/** Paste a list from WhatsApp or a notebook, and it becomes a cart. */
function Paste() {
  const { add, toast } = useShop();
  const [text, setText] = useState('');
  const rows = useMemo(() => readList(text), [text]);
  const good = rows.filter((r) => r.part);
  const swap = (row, part) => setText(text.split('\n').map((l) => (l.trim() === row.line ? `${part.no} x ${row.qty}` : l)).join('\n'));
  const put = () => { good.forEach((r) => add(r.part, r.qty)); setText(rows.filter((r) => !r.part).map((r) => r.line).join('\n')); toast(`${good.length} ${good.length === 1 ? 'part' : 'parts'} added to the cart`); };
  return (
    <section className="paste card">
      <div><h2>Already have a list?</h2><p className="dim">Paste it as you would write it: a part number and how many, one to a line.</p>
        <label className="field"><span className="sr">Your list</span><textarea rows={7} value={text} spellCheck={false} placeholder={SAMPLE} onChange={(e) => setText(e.target.value)} /></label>
        {!text && <button type="button" className="link" onClick={() => setText(SAMPLE)}>Try it with this example</button>}</div>
      <div aria-live="polite">
        <ul className="mini">{rows.map((r, i) => (r.part
          ? <li key={i}><img src={`/parts/${r.part.kind}-s.webp`} alt="" width="38" height="38" /><span>{r.part.no}<small>{kindBySlug(r.part.kind).short}, {r.part.size}</small></span><b>× {r.qty}</b></li>
          : <li key={i} className="unknown"><b>?</b><span>{r.line}<small>{r.maybe.length ? 'Not on the list. Did you mean' : 'Not on the list. Check the number.'} {r.maybe.map((p) => <button key={p.id} type="button" className="link" onClick={() => swap(r, p)}>{p.no}</button>)}</small></span></li>))}</ul>
        {rows.length > 0 && <button type="button" className="btn wide" disabled={!good.length} onClick={put}><ShoppingCart size={18} />Add {good.length} to the cart</button>}
      </div>
    </section>
  );
}
