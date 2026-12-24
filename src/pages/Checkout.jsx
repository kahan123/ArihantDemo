import { useEffect, useRef, useState } from 'react';
import { Link, Navigate, useLocation } from 'react-router-dom';
import { CheckCircle2, Package } from 'lucide-react';
import gsap from 'gsap';
import { api } from '../lib/api.js';
import { calm } from '../lib/calm.js';
import { rupees } from '../lib/catalog.js';
import { useShop } from '../state.jsx';
import { Crumbs, Head, Page, readForm, useAction } from '../ui/bits.jsx';
import { Bill } from './Cart.jsx';

export default function Checkout() {
  const { me, ready, lines, total, emptyCart, refreshStock } = useShop();
  const at = useLocation();
  const [placed, setPlaced] = useState(null);
  const { busy, error, run } = useAction();
  if (placed) return <Placed order={placed} />;
  if (!ready) return <main className="page" />;
  if (!me) return <Navigate to="/login" state={{ from: at.pathname }} replace />;
  if (!lines.length) return <Navigate to="/cart" replace />;
  const was = me.details || {};
  const send = (e) => {
    e.preventDefault();
    const form = readForm(e.currentTarget);
    run(async () => {
      const order = await api('POST', '/orders', { ...form, lines: lines.map((l) => ({ id: l.part.id, qty: l.qty })) });
      emptyCart();
      refreshStock();
      setPlaced(order);
    });
  };
  const field = (name, label, more = {}) => <label className={`field${more.wide ? ' wide' : ''}`}><span>{label}</span><input name={name} defaultValue={was[name] || ''} maxLength={more.max || 80} required={!more.optional} autoComplete={more.auto} inputMode={more.mode} /></label>;
  return (
    <Page title="Check out">
      <Crumbs path={[['Cart', '/cart'], ['Check out']]} />
      <Head sub="This is a demo store: no payment is taken and nothing is shipped.">Where should it go?</Head>
      <div className="two">
        <form id="checkout" className="card form" onSubmit={send}>
          {field('name', 'Name or workshop', { auto: 'name', wide: true })}
          {field('phone', 'Phone', { auto: 'tel', mode: 'tel', max: 20, optional: true })}
          {field('gstin', 'GSTIN, for the bill', { max: 15, optional: true })}
          {field('address', 'Address', { auto: 'street-address', max: 200, wide: true })}
          {field('city', 'City', { auto: 'address-level2', max: 60 })}
          {field('pin', 'PIN code', { auto: 'postal-code', mode: 'numeric', max: 6, optional: true })}
          {field('job', 'Which car or job is it for?', { max: 120, wide: true, optional: true })}
          {error && <p className="error wide" role="alert">{error}</p>}
        </form>
        <Bill total={total}>
          <ul className="mini">{lines.slice(0, 5).map((l) => <li key={l.part.id}><img src={`/parts/${l.part.kind}-s.webp`} alt="" width="38" height="38" /><span>{l.part.no}</span><b>× {l.qty}</b></li>)}{lines.length > 5 && <li>and {lines.length - 5} more</li>}</ul>
          <button type="submit" form="checkout" className="btn big wide" disabled={busy}><Package size={19} />{busy ? 'Packing' : 'Place the order'}</button>
        </Bill>
      </div>
    </Page>
  );
}

/** The parts drop into a box, the box shuts, and the truck takes it away. */
function Placed({ order }) {
  const scene = useRef();
  useEffect(() => {
    if (calm()) return undefined;
    const context = gsap.context(() => {
      gsap.timeline()
        .from('.crate', { y: 60, autoAlpha: 0, duration: 0.4, ease: 'back.out(1.6)' })
        .from('.drop', { y: -230, rotation: () => gsap.utils.random(-120, 120), autoAlpha: 0, duration: 0.55, stagger: 0.14, ease: 'bounce.out' }, 0.3)
        .to('.drop', { autoAlpha: 0, duration: 0.1 }, '+=0.05')
        .to('.flap-l', { rotation: 0, duration: 0.3, ease: 'back.out(2)' }, '<')
        .to('.flap-r', { rotation: 0, duration: 0.3, ease: 'back.out(2)' }, '<0.08')
        .from('.truck', { x: '-60vw', duration: 0.9, ease: 'power3.out' }, '-=0.2')
        .to('.crate', { x: 0, y: -44, scale: 0.6, duration: 0.45, ease: 'power2.inOut' })
        .to(['.truck', '.crate'], { x: '70vw', duration: 1.1, ease: 'power2.in' }, '+=0.15')
        .from('.placed-words > *', { y: 26, autoAlpha: 0, duration: 0.5, stagger: 0.08, ease: 'power3.out' }, '-=0.45');
    }, scene);
    return () => context.revert();
  }, []);
  return (
    <main className="page placed" ref={scene}>
      <div className="dock" aria-hidden="true">
        <svg className="truck" viewBox="0 0 320 170"><g stroke="#0b0f19" strokeWidth="4"><path d="M6 124V96h206v28z" fill="#1e293b" /><path d="M214 124V46h52l40 40v38z" fill="#f97316" /><path d="M226 58h34l26 28h-60z" fill="#dbeafe" /><circle cx="60" cy="130" r="24" fill="#0f172a" /><circle cx="262" cy="130" r="24" fill="#0f172a" /></g><circle cx="60" cy="130" r="10" fill="#94a3b8" /><circle cx="262" cy="130" r="10" fill="#94a3b8" /></svg>
        <div className="crate">{[...new Set(order.lines?.map((l) => l.kind) || ['oil', 'tbolt', 'hex'])].slice(0, 4).map((k, i) => <img key={k} className="drop" src={`/parts/${k}-s.webp`} alt="" style={{ left: `${12 + i * 18}%` }} />)}<svg viewBox="0 0 200 140"><path d="M10 40h180v96H10z" fill="#c08a4e" stroke="#7c5427" strokeWidth="4" /><path d="M86 40h28v96H86z" fill="#e0b27c" /><path className="flap-l" d="M10 40h90v-9H10z" fill="#d49e60" stroke="#7c5427" strokeWidth="3" style={{ transformOrigin: '10px 40px', transform: 'rotate(-125deg)' }} /><path className="flap-r" d="M100 40h90v-9h-90z" fill="#d49e60" stroke="#7c5427" strokeWidth="3" style={{ transformOrigin: '190px 40px', transform: 'rotate(125deg)' }} /></svg></div>
        <i className="road" />
      </div>
      <div className="placed-words">
        <CheckCircle2 size={46} className="tick" />
        <h1>Order {order.number} is placed</h1>
        <p>{rupees(order.total / 100)} with GST. You can follow it under your orders.</p>
        <p className="row"><Link className="btn big" to="/account">Follow the order</Link><Link className="btn ghost big" to="/">Back to the car</Link></p>
      </div>
    </main>
  );
}
