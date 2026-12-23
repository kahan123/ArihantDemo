/** The catalogue, made from the price data, with real diameters read out of the part numbers. */
import clamps from '../data/clamps_data.json' with { type: 'json' };
import bolts from '../data/bolts_data.json' with { type: 'json' };
import filters from '../data/filters_data.json' with { type: 'json' };
import pipes from '../data/pipes_data.json' with { type: 'json' };
import logos from '../data/logos_data.json' with { type: 'json' };

export const FAMILIES = [
  { id: 'tbolt', group: 'Clamps', name: 'T-bolt clamps', about: 'One bolt pulls a wide band closed. For turbo, intake and coolant hoses under pressure.', img: 'tbolt', from: clamps.TBOLT, mm: true, band: '19 mm band' },
  { id: 'sltb', group: 'Clamps', name: 'Self-locking T-bolt clamps', about: 'Holds its tension when everything around it shakes.', img: 'sltb', from: clamps.SLTB, mm: true },
  { id: 'vtb', group: 'Clamps', name: 'V-band clamps', about: 'Joins two flanged pipes without bolts through them. For exhausts and turbochargers.', img: 'vtb', from: clamps.VTB, mm: true },
  { id: 'mswdc', group: 'Clamps', name: 'Worm drive clamps, mild steel', about: 'The everyday hose clamp, by J size.', img: 'mswdc', from: clamps.MSWDC },
  { id: 'sswd', group: 'Clamps', name: 'Worm drive clamps, stainless', about: 'The same clamp for water, salt and weather.', img: 'sswd', from: clamps.SSWD },
  { id: 'hex', group: 'Bolts', name: 'Hex bolts', img: 'bolts', from: bolts.HEX }, { id: 'allen', group: 'Bolts', name: 'Socket head bolts', img: 'bolts', from: bolts.ALLEN }, { id: 'flange', group: 'Bolts', name: 'Flange bolts', img: 'bolts', from: bolts.FLANGE }, { id: 'ubolt', group: 'Bolts', name: 'U-bolts', img: 'bolts', from: bolts.UBOLT },
  { id: 'oil', group: 'Filters', name: 'Oil filters', img: 'filters', from: filters.OIL }, { id: 'air', group: 'Filters', name: 'Air filters', img: 'filters', from: filters.AIR }, { id: 'fuel', group: 'Filters', name: 'Fuel filters', img: 'filters', from: filters.FUEL },
  { id: 'radiator', group: 'Hoses', name: 'Radiator hoses', img: 'pipes', from: pipes.RADIATOR }, { id: 'exhaust', group: 'Hoses', name: 'Exhaust pipes', img: 'pipes', from: pipes.EXHAUST }, { id: 'hose', group: 'Hoses', name: 'Air, fuel and vacuum hoses', img: 'pipes', from: pipes.HOSE },
  { id: 'emblem', group: 'Badges', name: 'Emblems', img: 'logos', from: logos.EMBLEM }, { id: 'decal', group: 'Badges', name: 'Decals', img: 'logos', from: logos.DECAL }, { id: 'custom', group: 'Badges', name: 'Custom lettering', img: 'logos', from: logos.CUSTOM },
].map(({ from, ...f }) => ({ ...f, rows: from }));
export const GROUPS = [...new Set(FAMILIES.map((f) => f.group))];

const tidy = (s) => String(s).replace(/\s+/g, ' ').trim();
/** "TX M05 B06 62 WH" is a 62 mm clamp. */
export const diameter = (no) => { const m = tidy(no).match(/ (\d+(?:\.\d+)?)(?: WH| \(TB\))?$/); return m ? +m[1] : null; };
const jolly = (s) => tidy(s).match(/\b(J\d+[A-Z]*)\b/)?.[1];

const seen = new Map();
export const PARTS = FAMILIES.flatMap((f) => f.rows.map((r) => {
  const listed = tidy(r.part_no), size = tidy(r.size), j = f.id === 'mswdc' || f.id === 'sswd' ? jolly(size) || jolly(listed) : null, mm = f.mm ? diameter(listed) ?? diameter(' ' + size.replace(/\D+/g, ' ').trim()) : null;
  const no = f.mm ? listed : j ? size : listed, base = `${f.id}:${no}`, n = seen.get(base) || 0; seen.set(base, n + 1); // a few numbers are listed twice at different prices
  return { id: n ? `${base}#${n + 1}` : base, no, family: f.id, mm, size: mm ? `${mm} mm` : j ? j : size, price: Math.round(r.price * 100) / 100, img: f.img };
}));
const byId = new Map(PARTS.map((p) => [p.id, p]));
export const partById = (id) => byId.get(id);
export const familyOf = (p) => FAMILIES.find((f) => f.id === p.family);

export const SIZED = PARTS.filter((p) => p.mm).sort((a, b) => a.mm - b.mm);
export const MIN_MM = SIZED[0].mm, MAX_MM = SIZED.at(-1).mm;
/** For each kind of clamp: the closest size, and its neighbours. Cheapest first when a size exists twice. */
export function around(mm) {
  return FAMILIES.filter((f) => f.mm).map((f) => {
    const all = SIZED.filter((p) => p.family === f.id), sizes = [...new Set(all.map((p) => p.mm))], best = sizes.reduce((a, b) => (Math.abs(b - mm) < Math.abs(a - mm) ? b : a)), i = sizes.indexOf(best);
    return { family: f, off: Math.round((best - mm) * 10) / 10, part: all.filter((p) => p.mm === best).sort((a, b) => a.price - b.price)[0], prev: sizes[i - 1], next: sizes[i + 1], covers: mm >= sizes[0] - 2 && mm <= sizes.at(-1) + 2 };
  }).sort((a, b) => b.covers - a.covers || Math.abs(a.off) - Math.abs(b.off));
}

const key = (s) => String(s).toUpperCase().replace(/[^A-Z0-9.]/g, '');
const KEYS = new Map(); for (const p of PARTS) for (const k of new Set([key(p.no), key(p.no.replace(/ WH$/, ''))])) KEYS.set(k, [...(KEYS.get(k) || []), p]);
const pairs = (s) => { const o = new Map(); for (let i = 0; i < s.length - 1; i++) { const p = s.slice(i, i + 2); o.set(p, (o.get(p) || 0) + 1); } return o; };
const alike = (a, b) => { const x = pairs(a), y = pairs(b); let n = 0; for (const [k, v] of x) n += Math.min(v, y.get(k) || 0); return (2 * n) / Math.max(1, a.length + b.length - 2); };

/** Reads an order the way people write one: "TX M05 B06 62 x 10", "10 x HB-M8-25", one part to a line. */
export function readOrder(text) {
  return text.split(/\n|;/).map((l) => l.trim()).filter(Boolean).map((line) => {
    let part = line, qty = 1, m;
    if ((m = line.match(/^(.*?\S)(?:\s*[,\t]\s*|\s+[x×*]\s*|\s*[×*]\s*|\s+(?=\d+\s*(?:pcs?|nos?|pieces)\b))(\d{1,5})\s*(?:pcs?|nos?|pieces)?\.?$/i))) [, part, qty] = m;
    else if ((m = line.match(/^(\d{1,5})\s*(?:x|×|\*|pcs?|nos?|pieces)\s+(.+)$/i))) [, qty, part] = m;
    const k = key(part), hit = KEYS.get(k);
    if (hit) return { line, qty: +qty, part: [...hit].sort((a, b) => a.price - b.price)[0] };
    const maybe = [...KEYS].map(([x, ps]) => [alike(k, x) + (x.endsWith(k) && k.length > 2 ? 0.4 : 0), ps[0]]).sort((a, b) => b[0] - a[0]).filter(([s]) => s > 0.45);
    return { line, qty: +qty, part: null, maybe: [...new Set(maybe.map(([, p]) => p))].slice(0, 3) };
  });
}
export function find(q, { group = '', family = '' } = {}) {
  const w = q.toUpperCase().split(/\s+/).filter(Boolean);
  return PARTS.filter((p) => { const f = familyOf(p); if ((group && f.group !== group) || (family && f.id !== family)) return false; const hay = `${p.no} ${p.size} ${f.name} ${f.group}`.toUpperCase(), tight = key(hay); return w.every((x) => hay.includes(x) || (key(x).length > 2 && tight.includes(key(x)))); });
}
export const GST = 0.18;
export const totals = (lines) => { const net = lines.reduce((s, l) => s + Math.round(l.part.price * 100) * l.qty, 0), tax = Math.round(net * GST); return { net: net / 100, tax: tax / 100, all: (net + tax) / 100, pieces: lines.reduce((s, l) => s + l.qty, 0) }; };
export const rupees = (n) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', minimumFractionDigits: Number.isInteger(n) ? 0 : 2 }).format(n);
