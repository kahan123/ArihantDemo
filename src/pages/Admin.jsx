import { useEffect, useRef, useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { AlertTriangle, IndianRupee, LogOut, MessageSquare, Package, PackagePlus, TrendingDown, TrendingUp, Users } from 'lucide-react';
import gsap from 'gsap';
import { api } from '../lib/api.js';
import { calm } from '../lib/calm.js';
import { kindBySlug, partById, rupees, search, PARTS } from '../lib/catalog.js';
import { useData, useShop } from '../state.jsx';
import { Head, Page, Qty } from '../ui/bits.jsx';
import DemoSwitch from '../ui/DemoSwitch.jsx';
import { dayOf, OrderCard } from './Account.jsx';

const NEXT = { New: 'Packed', Packed: 'Shipped', Shipped: 'Delivered' };
const VERB = { New: 'Mark as packed', Packed: 'Mark as shipped', Shipped: 'Mark as delivered' };

/** The owner's side of the counter. Every number here comes from the orders in the database. */
export default function Admin() {
  const { me, ready, leave } = useShop();
  const go = useNavigate();
  const [tab, setTab] = useState('overview');
  const { data: overview, reload } = useData(me?.role === 'owner' ? '/admin/overview' : null);
  const { data: enquiries, reload: reloadQuestions } = useData(me?.role === 'owner' ? '/admin/enquiries' : null);
  if (!ready) return <main className="page" />;
  if (!me) return <Navigate to="/login" state={{ from: '/admin' }} replace />;
  if (me.role !== 'owner') return <Navigate to="/account" replace />;
  const waiting = enquiries?.filter((e) => !e.answered).length;
  const tabs = [['overview', 'Overview'], ['orders', `Orders${overview?.totals.open ? ` (${overview.totals.open})` : ''}`], ['stock', `Stock${overview?.totals.low ? ` (${overview.totals.low} low)` : ''}`], ['questions', `Questions${waiting ? ` (${waiting})` : ''}`]];
  return (
    <Page title="Your shop" className="admin">
      <Head sub={`${me.name}, behind the counter`}>Your shop today</Head>
      <DemoSwitch />
      <div className="chips small" role="group" aria-label="Section">{tabs.map(([id, name]) => <button key={id} type="button" aria-pressed={tab === id} onClick={() => setTab(id)}>{name}</button>)}</div>
      {tab === 'overview' && (overview ? <Overview data={overview} open={setTab} /> : <div className="wait"><i /></div>)}
      {tab === 'orders' && <Orders changed={reload} />}
      {tab === 'stock' && <Stock changed={reload} />}
      {tab === 'questions' && <Questions list={enquiries} reload={reloadQuestions} />}
      <button type="button" className="btn ghost more" onClick={() => { leave(); go('/'); }}><LogOut size={17} />Sign out</button>
    </Page>
  );
}

function Overview({ data: { totals, daily, kinds, top }, open }) {
  const box = useRef();
  useEffect(() => {
    if (calm()) return undefined;
    const context = gsap.context(() => {
      gsap.from('.columns i', { scaleY: 0, transformOrigin: '50% 100%', duration: 0.7, stagger: 0.015, ease: 'power3.out' });
      gsap.from('.meters i', { scaleX: 0, transformOrigin: '0 50%', duration: 0.7, stagger: 0.05, ease: 'power3.out' });
      gsap.utils.toArray('[data-count]').forEach((el) => {
        const to = Number(el.dataset.count);
        const now = { v: 0 };
        gsap.to(now, { v: to, duration: 1, ease: 'power2.out', onUpdate: () => { el.textContent = el.dataset.money ? rupees(Math.round(now.v)) : Math.round(now.v); } });
      });
    }, box);
    return () => context.revert();
  }, []);
  const change = totals.before ? Math.round(((totals.sales - totals.before) / totals.before) * 100) : null;
  const most = Math.max(...daily.map((d) => d.total), 1);
  const mostKind = Math.max(...kinds.map((k) => k.total), 1);
  const card = (Icon, label, value, money, note, to) => <button type="button" className="card number" onClick={() => to && open(to)} disabled={!to}><Icon size={22} /><b data-count={value} data-money={money ? 1 : undefined}>{money ? rupees(value) : value}</b><span>{label}</span>{note}</button>;
  return (
    <div className="stacked" ref={box}>
      <div className="numbers">
        {card(IndianRupee, 'Sales in 30 days', Math.round(totals.sales / 100), true, change !== null && <small className={change < 0 ? 'low' : 'up'}>{change < 0 ? <TrendingDown size={15} /> : <TrendingUp size={15} />}{Math.abs(change)}% {change < 0 ? 'less' : 'more'} than before</small>)}
        {card(Package, 'Orders to handle', totals.open, false, null, 'orders')}
        {card(Users, 'Customers in 30 days', totals.buyers, false)}
        {card(AlertTriangle, 'Parts running low', totals.low, false, null, 'stock')}
      </div>
      <section className="card"><h2>Sales per day</h2>
        <div className="columns">{daily.map((d) => <div key={d.day} tabIndex={0} aria-label={`${dayOf(d.day)}: ${rupees(Math.round(d.total / 100))}`}><i style={{ height: `${(d.total / most) * 100}%` }} /><span>{dayOf(d.day)}<br />{rupees(Math.round(d.total / 100))}</span></div>)}</div></section>
      <div className="two even">
        <section className="card"><h2>What sells</h2><ul className="meters">{kinds.slice(0, 8).map((k) => <li key={k.kind}><span>{kindBySlug(k.kind).short}</span><div><i style={{ width: `${(k.total / mostKind) * 100}%` }} /></div><b>{rupees(Math.round(k.total / 100))}</b></li>)}</ul></section>
        <section className="card"><h2>Most ordered parts</h2><ul className="mini">{top.map((t) => <li key={t.part_id}><img src={`/parts/${t.kind}-s.webp`} alt="" width="42" height="42" /><span>{t.part_no}<small>{kindBySlug(t.kind).short}</small></span><b>{t.qty} pcs</b></li>)}</ul></section>
      </div>
    </div>
  );
}

function Orders({ changed }) {
  const { toast } = useShop();
  const [filter, setFilter] = useState('open');
  const { data, reload } = useData('/admin/orders');
  if (!data) return <div className="wait"><i /></div>;
  const list = data.filter((o) => (filter === 'open' ? NEXT[o.status] : filter === 'done' ? o.status === 'Delivered' : o.status === 'Cancelled'));
  const move = async (order, status) => {
    try {
      await api('PATCH', `/admin/orders/${order.id}`, { status });
      toast(status === 'Cancelled' ? `Order ${order.number} is cancelled, the parts are back in stock` : `Order ${order.number} is ${status.toLowerCase()}`);
    } catch (e) { toast(e.message, { tone: 'bad' }); }
    await reload();
    changed();
  };
  return (
    <div className="stacked">
      <div className="switcher" role="group" aria-label="Which orders">{[['open', 'To handle'], ['done', 'Delivered'], ['off', 'Cancelled']].map(([id, name]) => <button key={id} type="button" aria-pressed={filter === id} onClick={() => setFilter(id)}>{name}</button>)}</div>
      <div className="orders">{list.slice(0, 40).map((o) => <OrderCard key={o.id} order={o}>{['New', 'Packed'].includes(o.status) && <button type="button" className="btn danger small" onClick={() => move(o, 'Cancelled')}>Cancel</button>}{NEXT[o.status] && <button type="button" className="btn small" onClick={() => move(o, NEXT[o.status])}>{VERB[o.status]}</button>}</OrderCard>)}</div>
      {!list.length && <div className="empty"><Package size={40} strokeWidth={1.5} /><h2>Nothing here</h2></div>}
    </div>
  );
}

function Stock({ changed }) {
  const { toast, refreshStock } = useShop();
  const [words, setWords] = useState('');
  const { data, reload } = useData('/admin/stock');
  const [amounts, setAmounts] = useState({});
  if (!data) return <div className="wait"><i /></div>;
  const wanted = words.trim() ? new Set(search(words, PARTS).map((p) => p.id)) : null;
  const list = data.filter((s) => (wanted ? wanted.has(s.part_id) : true)).slice(0, 60);
  const refill = async (s) => {
    const add = amounts[s.part_id] || 100;
    try {
      const row = await api('PATCH', '/admin/stock', { id: s.part_id, add });
      toast(`${partById(s.part_id).no}: ${row.qty} in stock`);
    } catch (e) { toast(e.message, { tone: 'bad' }); }
    reload();
    refreshStock();
    changed();
  };
  return (
    <div className="stacked">
      <label className="find boxed"><input type="search" value={words} onChange={(e) => setWords(e.target.value)} placeholder="Find a part" aria-label="Find a part" /></label>
      <ul className="parts">{list.map((s) => { const p = partById(s.part_id); return <li key={s.part_id} className="part stock-row"><img src={`/parts/${p.kind}-s.webp`} alt="" width="56" height="56" loading="lazy" /><div className="part-name"><b>{p.no}</b><span>{kindBySlug(p.kind).short}, {p.size}</span></div><b className={s.qty < s.low ? 'low' : ''}>{s.qty} left</b><div className="part-buy"><Qty value={amounts[s.part_id] || 100} onChange={(n) => setAmounts({ ...amounts, [s.part_id]: n })} label={`How many ${p.no} came in`} /><button type="button" className="btn small" onClick={() => refill(s)}><PackagePlus size={16} />Add stock</button></div></li>; })}</ul>
    </div>
  );
}

function Questions({ list, reload }) {
  const { toast } = useShop();
  if (!list) return <div className="wait"><i /></div>;
  if (!list.length) return <div className="empty"><MessageSquare size={40} strokeWidth={1.5} /><h2>No questions</h2></div>;
  const mark = async (e) => {
    try { await api('PATCH', `/admin/enquiries/${e.id}`, { answered: !e.answered }); } catch (problem) { toast(problem.message, { tone: 'bad' }); }
    reload();
  };
  return <div className="orders">{list.map((e) => <article key={e.id} className={`card question${e.answered ? ' off' : ''}`}><header><b>{e.topic}</b><span className="dim">{e.name}, {e.contact}, {dayOf(e.created_at)}</span></header><p>{e.message}</p><button type="button" className="btn ghost small" onClick={() => mark(e)}>{e.answered ? 'Open it again' : 'Mark as answered'}</button></article>)}</div>;
}
