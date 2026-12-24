import { useEffect, useRef, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { Check, ListPlus, MapPin, Ruler, ShoppingCart } from 'lucide-react';
import gsap from 'gsap';
import { calm, willMorph } from '../lib/calm.js';
import { bill, familyBySlug, kindBySlug, KINDS, pathOf, rupees } from '../lib/catalog.js';
import { useShop } from '../state.jsx';
import { Crumbs, flyToCart, Head, Page, Qty, WishButton } from '../ui/bits.jsx';
import { CarSpots } from '../ui/Fitment.jsx';
import { Board, grow, MANY, SizePick, sizesOf, startAt } from '../ui/Sizes.jsx';
import Lost from './Lost.jsx';
import '../shop.css';

const FEW = 24; // sizes on the board before "show all"

export default function Kind() {
  const { family, kind: slug } = useParams();
  const kind = kindBySlug(slug);
  return kind?.family === family ? <Counter key={slug} kind={kind} /> : <Lost />;
}

/** One kind of part, laid on the counter: slide to a size, see what it costs, and take it. */
function Counter({ kind }) {
  const [params] = useSearchParams();
  const { add, cart, stock } = useShop();
  const parts = sizesOf(kind.slug);
  const [at, setAt] = useState(() => { const i = parts.findIndex((p) => p.id === params.get('part')); return i >= 0 ? i : startAt(parts); });
  const [qty, setQty] = useState(1);
  const [counts, setCounts] = useState(null); // how many of each size, while ordering several at once
  const [all, setAll] = useState(parts.length <= FEW + 6);
  const picture = useRef();
  const part = parts[at];
  const family = familyBySlug(kind.family);
  const left = stock?.[part.id];
  const others = KINDS.filter((k) => k.family === kind.family && k.slug !== kind.slug);

  // The part turns a little towards the pointer, like something in your hand.
  useEffect(() => {
    const box = picture.current;
    if (calm() || !window.matchMedia('(pointer: fine)').matches) return undefined;
    const [x, y] = ['rotationY', 'rotationX'].map((p) => gsap.quickTo(box.firstChild, p, { duration: 0.7, ease: 'power3.out' }));
    const move = (e) => { const r = box.getBoundingClientRect(); x(((e.clientX - r.left) / r.width - 0.5) * 34); y(-((e.clientY - r.top) / r.height - 0.5) * 26); };
    const back = () => { x(0); y(0); };
    box.addEventListener('pointermove', move);
    box.addEventListener('pointerleave', back);
    return () => { box.removeEventListener('pointermove', move); box.removeEventListener('pointerleave', back); };
  }, []);

  const several = counts ? parts.filter((p) => counts[p.id] > 0).map((p) => ({ part: p, qty: counts[p.id] })) : [];
  const sum = bill(several);
  const put = () => { add(part, qty); flyToCart(picture.current.querySelector('img')); setQty(1); };
  const putAll = () => { several.forEach((l) => add(l.part, l.qty)); flyToCart(picture.current.querySelector('img')); setCounts(null); };
  const state = left === undefined ? '' : left === 0 ? 'Sold out' : left < 20 ? `Only ${left} left` : 'In stock';
  const buy = (
    <>
      <Qty value={qty} onChange={setQty} label={`How many ${part.no}`} />
      <button type="button" className="btn big" disabled={left === 0} onClick={put}><ShoppingCart size={18} />{left === 0 ? 'Sold out' : `Add ${rupees(part.price * qty)}`}</button>
    </>
  );
  // On the board the picked size always shows, also when most of it is folded away.
  const from = all ? 0 : Math.max(0, Math.min(parts.length - FEW, at - FEW / 2));
  const board = all ? parts : parts.slice(from, from + FEW);
  return (
    <Page title={kind.title} className="kind-page">
      <Crumbs path={[['Shop', '/shop'], [family.title, `/${kind.family}`], [kind.short]]} />
      <section className="counter">
        <div className="counter-pic" ref={picture}>
          <span><img src={`/parts/${kind.slug}.webp`} alt={kind.title} width="640" height="640" style={{ viewTransitionName: `part-${kind.slug}`, scale: grow(parts, at) }} /></span>
          {part.mm && <p className="span" aria-hidden="true" style={{ '--wide': `${grow(parts, at) * 62}%` }}><b>{part.mm} mm</b></p>}
        </div>
        <div className="counter-words">
          <Head>{kind.title}</Head>
          <p className="lead">{kind.about}</p>
        </div>
        <div className="counter-pick">
          <div className="picked">
            <p><b>{part.size}</b><span>{part.no}</span></p>
            <p><b>{rupees(part.price)}</b><span className={left < 20 ? 'low' : ''}>{state || `plus 18% GST`}</span></p>
            <WishButton id={part.id} name={part.no} />
          </div>
          <SizePick parts={parts} at={at} onPick={setAt} label="Size" />
          {parts.length > MANY && <p className="hint">{part.mm ? <>Slide to the size of your hose. <Link className="link" to="/measure">Not sure? Measure it</Link></> : 'Slide to your size.'}</p>}
          <div className="counter-buy">{buy}</div>
        </div>
      </section>
      <section className="where"><CarSpots slugs={[kind.slug]} /><p><MapPin size={18} /><b>{kind.where}</b><Link className="link" to="/">See it on the car</Link></p></section>
      {parts.length > 1 && (
        <section>
          <div className="list-head">
            <h2>{parts.length} sizes</h2>
            <button type="button" className="btn ghost small" aria-pressed={!!counts} onClick={() => { setCounts(counts ? null : {}); setAll(true); }}><ListPlus size={18} />{counts ? 'Stop ordering several' : 'Order several sizes'}</button>
          </div>
          <Board parts={board} picked={at - from} inCart={cart} counts={counts} onCount={(id, n) => setCounts({ ...counts, [id]: n })} onPick={(i) => setAt(from + i)} />
          {!all && <button type="button" className="btn ghost more" onClick={() => setAll(true)}>Show all {parts.length} sizes</button>}
        </section>
      )}
      {others.length > 0 && <section><h2>More {family.title.toLowerCase()}</h2><ul className="others">{others.map((k) => <li key={k.slug}><Link to={pathOf(k)} viewTransition onClick={willMorph}><img src={`/parts/${k.slug}-s.webp`} alt="" width="96" height="96" loading="lazy" /><b>{k.title}</b></Link></li>)}</ul></section>}
      {counts
        ? <div className="buybar several" role="status"><p><b>{rupees(sum.net / 100)}</b><span>{several.length} {several.length === 1 ? 'size' : 'sizes'}, {sum.pieces} {sum.pieces === 1 ? 'piece' : 'pieces'}</span></p><button type="button" className="btn big" disabled={!several.length} onClick={putAll}><Check size={18} />Add all</button></div>
        : <div className="buybar">{buy}</div>}
    </Page>
  );
}
