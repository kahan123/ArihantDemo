import { useState } from 'react';
import { Link } from 'react-router-dom';
import { X } from 'lucide-react';
import { useApp } from '../state.jsx';
import { familyOf, rupees } from '../lib/parts.js';
import Qty from './Qty.jsx';

export default function Order() {
  const { lines, sum, setQty, drop, clear, saved, keep, load, forget } = useApp(), [name, setName] = useState(''), [job, setJob] = useState(''), [copied, setCopied] = useState(false);
  const asText = () => [`Quote request${job ? `: ${job}` : ''}`, '', ...lines.map((l) => `${l.part.no} x ${l.qty}`), '', `Parts ${rupees(sum.net)}, GST 18% ${rupees(sum.tax)}, total ${rupees(sum.all)}`].join('\n');
  const copy = async () => { try { await navigator.clipboard.writeText(asText()); setCopied(true); setTimeout(() => setCopied(false), 2500); } catch { prompt('Copy this list', asText()); } };
  return (
    <main className="order"><h1>{lines.length ? 'Your order' : 'Nothing in the order yet'}</h1>
      {!lines.length && <div className="none"><p>Measure a hose, or paste a list you already have.</p><div className="row"><Link className="btn" to="/">Measure a hose</Link><Link className="btn plain" to="/#paste">Paste a list</Link></div></div>}
      {lines.length > 0 && <div className="split"><div><label className="job">Which job or vehicle is it for?<input value={job} onChange={(e) => setJob(e.target.value)} maxLength={80} placeholder="Swift, coolant hoses" /></label>
        <table><thead><tr><th scope="col">Part</th><th scope="col">Each</th><th scope="col">How many</th><th scope="col">Total</th><td /></tr></thead><tbody>{lines.map(({ part: p, qty }) => <tr key={p.id}><td><b>{p.no}</b><small>{familyOf(p).name}, {p.size}</small></td><td>{rupees(p.price)}</td><td><Qty value={qty} onChange={(n) => setQty(p.id, n)} label={`How many ${p.no}`} /><span className="print">{qty}</span></td><td>{rupees(Math.round(p.price * qty * 100) / 100)}</td><td><button type="button" className="ico" aria-label={`Remove ${p.no}`} onClick={() => drop(p.id)}><X size={17} /></button></td></tr>)}</tbody></table><button type="button" className="link" onClick={clear}>Empty the order</button></div>
        <aside className="sum"><dl><div><dt>{sum.pieces} {sum.pieces === 1 ? 'piece' : 'pieces'}</dt><dd>{rupees(sum.net)}</dd></div><div><dt>GST, 18%</dt><dd>{rupees(sum.tax)}</dd></div><div className="big"><dt>Total</dt><dd>{rupees(sum.all)}</dd></div></dl><button type="button" className="btn" onClick={() => print()}>Print or save as PDF</button><button type="button" className="btn plain" onClick={copy}>{copied ? 'Copied' : 'Copy as text'}</button><p>Send it to the shop. The copied text can be pasted back into the list box.</p>
          <form onSubmit={(e) => { e.preventDefault(); if (name.trim()) { keep(name.trim()); setName(''); } }}><label>Save this list for next time<input value={name} onChange={(e) => setName(e.target.value)} maxLength={40} placeholder="Turbo kit" /></label><button type="submit" className="btn plain" disabled={!name.trim()}>Save list</button></form></aside></div>}
      {saved.length > 0 && <section className="saved"><h2>Saved lists</h2><ul>{saved.map((s) => <li key={s.name}><button type="button" onClick={() => load(s)}><b>{s.name}</b><span>{Object.keys(s.order).length} parts</span></button><button type="button" className="ico" aria-label={`Delete the list ${s.name}`} onClick={() => forget(s.name)}><X size={16} /></button></li>)}</ul></section>}
    </main>
  );
}
