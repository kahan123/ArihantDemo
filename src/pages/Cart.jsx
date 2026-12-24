import { useRef } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ShoppingCart, Trash2 } from 'lucide-react';
import gsap from 'gsap';
import { calm } from '../lib/calm.js';
import { GST, kindBySlug, pathOf, rupees } from '../lib/catalog.js';
import { useShop } from '../state.jsx';
import { Crumbs, Head, Page, Qty } from '../ui/bits.jsx';

export default function Cart() {
  const { lines, total, setQty, stock, toast } = useShop();
  const list = useRef();
  const drop = (part, qty, row) => {
    const gone = () => { setQty(part.id, 0); toast(`${part.no} is out of the cart`, { undo: () => setQty(part.id, qty) }); };
    if (calm()) gone();
    else gsap.timeline({ onComplete: gone }).to(row, { x: -70, rotation: -4, autoAlpha: 0, duration: 0.28, ease: 'power2.in' }).to(row, { height: 0, paddingBlock: 0, minHeight: 0, duration: 0.22 });
  };
  if (!lines.length) {
    return (
      <Page title="Cart"><Crumbs path={[['Cart']]} /><Head>My garage parts bin</Head>
        <div className="empty"><ShoppingCart size={44} strokeWidth={1.5} /><h2>Your trunk is empty</h2><p>Take the car apart and pick what you need.</p><Link className="btn" to="/">Take the car apart</Link></div></Page>
    );
  }
  return (
    <Page title="Cart">
      <Crumbs path={[['Cart']]} />
      <Head sub={`${total.pieces} ${total.pieces === 1 ? 'piece' : 'pieces'}, ${lines.length} different ${lines.length === 1 ? 'part' : 'parts'}`}>My garage parts bin</Head>
      <div className="two">
        <ul className="parts" ref={list}>
          {lines.map(({ part, qty }) => {
            const kind = kindBySlug(part.kind);
            const left = stock?.[part.id];
            return (
              <li key={part.id} className="part cart-row">
                <Link to={pathOf(kind)}><img src={`/parts/${part.kind}-s.webp`} alt="" width="72" height="72" /></Link>
                <div className="part-name"><b>{part.no}</b><Link to={pathOf(kind)}>{kind.title}, {part.size}</Link>{left !== undefined && qty > left && <span className="low">{left ? `Only ${left} left` : 'Sold out'}</span>}</div>
                <Qty value={qty} onChange={(n) => setQty(part.id, n)} label={`How many ${part.no}`} />
                <b className="part-price">{rupees((part.paise * qty) / 100)}</b>
                <button type="button" className="icon" aria-label={`Remove ${part.no}`} onClick={(e) => drop(part, qty, e.currentTarget.closest('li'))}><Trash2 size={18} /></button>
              </li>
            );
          })}
        </ul>
        <Bill total={total}><Link className="btn big wide" to="/checkout">Check out<ArrowRight size={19} /></Link><Link className="link" to="/shop">Keep shopping</Link></Bill>
      </div>
    </Page>
  );
}

export function Bill({ total, children }) {
  return (
    <aside className="bill">
      <h2>Bill</h2>
      <dl><div><dt>Parts</dt><dd>{rupees(total.net / 100)}</dd></div><div><dt>GST, {GST}%</dt><dd>{rupees(total.tax / 100)}</dd></div><div className="big"><dt>Total</dt><dd>{rupees(total.total / 100)}</dd></div></dl>
      {children}
    </aside>
  );
}
