import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { partById, totals } from './lib/parts.js';

const Ctx = createContext(null);
// eslint-disable-next-line react-refresh/only-export-components
export const useApp = () => useContext(Ctx);
const read = (k, or) => { try { return JSON.parse(localStorage.getItem(k)) ?? or; } catch { return or; } };
const clean = (o) => Object.fromEntries(Object.entries(o || {}).filter(([id, n]) => partById(id) && n > 0).map(([id, n]) => [id, Math.min(99999, Math.round(n))]));

export function AppProvider({ children }) {
  const [order, setOrder] = useState(() => clean(read('arihant:order', {}))), [saved, setSaved] = useState(() => read('arihant:lists', [])), [toast, setToast] = useState(null);
  useEffect(() => localStorage.setItem('arihant:order', JSON.stringify(order)), [order]);
  useEffect(() => localStorage.setItem('arihant:lists', JSON.stringify(saved)), [saved]);
  const say = useCallback((text, undo) => { const id = Math.random(); setToast({ id, text, undo }); setTimeout(() => setToast((t) => (t?.id === id ? null : t)), 5000); }, []);
  const add = useCallback((part, n = 1) => { setOrder((o) => ({ ...o, [part.id]: Math.min(99999, (o[part.id] || 0) + n) })); say(`Added ${n} × ${part.no}`); }, [say]);
  const addAll = useCallback((lines) => { setOrder((o) => { const x = { ...o }; for (const l of lines) x[l.part.id] = Math.min(99999, (x[l.part.id] || 0) + l.qty); return x; }); say(`Added ${lines.length} ${lines.length === 1 ? 'part' : 'parts'} to the order`); }, [say]);
  const setQty = (id, n) => setOrder((o) => { const x = { ...o }; if (n > 0) x[id] = Math.min(99999, n); else delete x[id]; return x; });
  const drop = (id) => { const was = order; setQty(id, 0); say(`Removed ${partById(id).no}`, () => setOrder(was)); };
  const clear = () => { const was = order; setOrder({}); say('The order is empty', () => setOrder(was)); };
  const keep = (name) => { setSaved((s) => [{ name, order, at: Date.now() }, ...s.filter((x) => x.name !== name)].slice(0, 30)); say(`Saved as “${name}”`); };
  const lines = Object.entries(order).map(([id, qty]) => ({ part: partById(id), qty })), sum = totals(lines);
  return <Ctx.Provider value={{ lines, sum, add, addAll, setQty, drop, clear, saved, keep, load: (s) => { setOrder(clean(s.order)); say(`Opened “${s.name}”`); }, forget: (name) => setSaved((s) => s.filter((x) => x.name !== name)), toast, setToast }}>{children}</Ctx.Provider>;
}
