import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search } from 'lucide-react';
import { useApp } from '../state.jsx';
import { FAMILIES, GROUPS, familyOf, find, rupees } from '../lib/parts.js';
import Qty from './Qty.jsx';

export default function Shop() {
  const [q, setQ] = useSearchParams(), [text, setText] = useState(q.get('q') || ''), group = q.get('group') || '', family = q.get('family') || '', [sort, setSort] = useState(''), [show, setShow] = useState(60);
  const put = (o) => { const n = new URLSearchParams(q); for (const [k, v] of Object.entries(o)) if (v) n.set(k, v); else n.delete(k); setQ(n, { replace: true }); setShow(60); };
  // the address follows a moment later, so fast typing never loses a letter
  useEffect(() => { const t = setTimeout(() => setQ((o) => { const n = new URLSearchParams(o); if (text) n.set('q', text); else n.delete('q'); return n; }, { replace: true }), 250); return () => clearTimeout(t); }, [text, setQ]);
  const list = useMemo(() => { const l = find(text, { group, family }); if (sort === 'low') l.sort((a, b) => a.price - b.price); if (sort === 'high') l.sort((a, b) => b.price - a.price); return l; }, [text, group, family, sort]);
  const fam = FAMILIES.find((f) => f.id === family);
  return (
    <main className="shop"><h1>{fam?.name || group || 'All parts'}</h1>{fam?.about && <p>{fam.about}</p>}
      <div className="tools"><label className="find"><Search size={20} aria-hidden="true" /><input value={text} onChange={(e) => { setText(e.target.value); setShow(60); }} placeholder="Part number, size or name" aria-label="Search parts" /></label><label>Order<select value={sort} onChange={(e) => setSort(e.target.value)}><option value="">As listed</option><option value="low">Cheapest first</option><option value="high">Dearest first</option></select></label></div>
      <div className="chips" role="group" aria-label="Group"><button type="button" aria-pressed={!group} onClick={() => put({ group: '', family: '' })}>Everything</button>{GROUPS.map((g) => <button key={g} type="button" aria-pressed={g === group} onClick={() => put({ group: g, family: '' })}>{g}</button>)}</div>
      {group && <div className="chips small" role="group" aria-label="Kind">{FAMILIES.filter((f) => f.group === group).map((f) => <button key={f.id} type="button" aria-pressed={f.id === family} onClick={() => put({ family: f.id === family ? '' : f.id })}>{f.name}</button>)}</div>}
      <p className="count" role="status">{list.length} {list.length === 1 ? 'part' : 'parts'}</p>
      {list.length ? <ul className="table">{list.slice(0, show).map((p) => <Row key={p.id} p={p} />)}</ul> : <div className="none"><p>No part matches “{text}”.</p><button type="button" className="btn" onClick={() => { setText(''); put({ group: '', family: '' }); }}>Show everything</button></div>}
      {list.length > show && <button type="button" className="btn plain more" onClick={() => setShow(show + 120)}>Show {Math.min(120, list.length - show)} more</button>}
    </main>
  );
}
function Row({ p }) { const { add } = useApp(), [n, setN] = useState(1); return <li><img src={`/img/${p.img}.webp`} alt="" loading="lazy" /><div><b>{p.no}</b><span>{familyOf(p).name}</span></div><span className="size">{p.size}</span><b className="price">{rupees(p.price)}</b><Qty value={n} onChange={setN} label={`How many ${p.no}`} /><button type="button" className="btn" onClick={() => { add(p, n); setN(1); }}>Add</button></li>; }
