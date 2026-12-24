import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search } from 'lucide-react';
import { KINDS, kindBySlug, pathOf, rupees, search } from '../lib/catalog.js';
import { Sheet } from './bits.jsx';

/** Search from anywhere: kinds first, then single parts. Arrow keys and Enter work. */
export default function Finder({ onClose }) {
  const go = useNavigate();
  const [words, setWords] = useState('');
  const [at, setAt] = useState(0);
  const results = useMemo(() => {
    const w = words.trim().toLowerCase();
    const kinds = KINDS.filter((k) => !w || `${k.title} ${k.short} ${k.family} ${k.about}`.toLowerCase().includes(w)).slice(0, w ? 4 : 6);
    const parts = w ? search(words).slice(0, 8) : [];
    return [...kinds.map((k) => ({ key: k.slug, img: k.slug, name: k.title, side: k.where, to: pathOf(k) })), ...parts.map((p) => ({ key: p.id, img: p.kind, name: p.no, side: `${p.size}, ${rupees(p.price)}`, to: `${pathOf(kindBySlug(p.kind))}?part=${encodeURIComponent(p.id)}` }))];
  }, [words]);
  const open = (r) => { onClose(); go(r.to); };
  const key = (e) => {
    if (e.key === 'ArrowDown') { e.preventDefault(); setAt((at + 1) % results.length); }
    if (e.key === 'ArrowUp') { e.preventDefault(); setAt((at - 1 + results.length) % results.length); }
    if (e.key === 'Enter' && results[at]) open(results[at]);
  };
  return (
    <Sheet label="Search" className="finder" onClose={onClose}>
      <label className="find"><Search size={20} /><input value={words} onChange={(e) => { setWords(e.target.value); setAt(0); }} onKeyDown={key} placeholder="Part number, size or name" aria-label="Search the shop" autoFocus /></label>
      <ul>
        {results.map((r, i) => <li key={r.key}><button type="button" className={i === at ? 'on' : ''} onPointerMove={() => setAt(i)} onClick={() => open(r)}><img src={`/parts/${r.img}-s.webp`} alt="" width="46" height="46" /><b>{r.name}</b><span>{r.side}</span></button></li>)}
        {!results.length && <li className="none">Nothing matches “{words}”. Try a size, like 62 mm or M8.</li>}
      </ul>
    </Sheet>
  );
}
