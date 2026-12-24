import { Navigate, useNavigate } from 'react-router-dom';
import { LogOut, PackageOpen, RotateCcw } from 'lucide-react';
import { kindBySlug, partById, rupees } from '../lib/catalog.js';
import { useData, useShop } from '../state.jsx';
import { Crumbs, Head, Page } from '../ui/bits.jsx';
import DemoSwitch from '../ui/DemoSwitch.jsx';

export const STEPS = ['New', 'Packed', 'Shipped', 'Delivered'];
export const dayOf = (t) => new Date(t).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });

export default function Account() {
  const { me, ready, leave, add, toast } = useShop();
  const go = useNavigate();
  const { data: orders } = useData(me ? '/orders' : null);
  if (!ready) return <main className="page" />;
  if (!me) return <Navigate to="/login" state={{ from: '/account' }} replace />;
  const again = (order) => {
    order.lines.forEach((l) => { const part = partById(l.part_id); if (part) add(part, l.qty); });
    toast('The same parts are in your cart');
    go('/cart');
  };
  return (
    <Page title="Your orders">
      <Crumbs path={[['Your orders']]} />
      <Head sub={me.email || 'Demo customer'}>Hello, {me.name}</Head>
      <DemoSwitch />
      {orders?.length === 0 && <div className="empty"><PackageOpen size={44} strokeWidth={1.5} /><h2>No orders yet</h2><p>Your orders show up here, with where they are.</p></div>}
      <div className="orders">{orders?.map((o) => <OrderCard key={o.id} order={o}><button type="button" className="btn ghost small" onClick={() => again(o)}><RotateCcw size={16} />Order again</button></OrderCard>)}</div>
      <button type="button" className="btn ghost more" onClick={() => { leave(); go('/'); }}><LogOut size={17} />Sign out</button>
    </Page>
  );
}

export function OrderCard({ order: o, children }) {
  const at = STEPS.indexOf(o.status);
  return (
    <article className="card order">
      <header><div><b>Order {o.number}</b><span>{dayOf(o.created_at)}{o.details.name && `, ${o.details.name}`}{o.details.city && `, ${o.details.city}`}</span></div><b>{rupees(o.total / 100)}</b></header>
      {at >= 0 ? <ol className="road-steps" style={{ '--at': at / 3 }} aria-label={`Status: ${o.status}`}>{STEPS.map((s, i) => <li key={s} className={i <= at ? 'done' : ''}>{s}</li>)}</ol> : <p className="low">Cancelled. The parts are back on the shelf.</p>}
      <ul className="mini">{o.lines.map((l) => <li key={l.part_id}><img src={`/parts/${l.kind}-s.webp`} alt="" width="38" height="38" loading="lazy" /><span>{l.part_no}<small>{kindBySlug(l.kind)?.short}, {l.size}</small></span><b>× {l.qty}</b></li>)}</ul>
      <footer>{o.details.job ? <span className="dim">For: {o.details.job}</span> : <span />}<div className="row">{children}</div></footer>
    </article>
  );
}
