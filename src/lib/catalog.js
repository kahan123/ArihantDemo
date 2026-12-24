/** Everything the shop sells: five families, eighteen kinds, one list of parts. The server prices orders with this same file. */
import bolts from '../data/bolts_data.json' with { type: 'json' };
import clamps from '../data/clamps_data.json' with { type: 'json' };
import filters from '../data/filters_data.json' with { type: 'json' };
import logos from '../data/logos_data.json' with { type: 'json' };
import pipes from '../data/pipes_data.json' with { type: 'json' };

/** `mm`: every part of this kind is made for one diameter. `short`: the name on the exploded car. */
export const FAMILIES = [
  {
    slug: 'clamps', title: 'Clamps', line: 'Hold a hose on its pipe, whatever the pressure.',
    kinds: [
      { slug: 'tbolt', short: 'T-bolt clamp', title: 'T-bolt clamps', where: 'On the turbo pipes', about: 'One long bolt pulls a wide band closed, evenly all the way round. For turbo, intake and coolant hoses under pressure.', rows: clamps.TBOLT, mm: true },
      { slug: 'sltb', short: 'Spring T-bolt', title: 'Self-locking T-bolt clamps', where: 'On the intercooler pipe', about: 'A spring on the bolt takes up the slack when hoses heat, cool and shake, so it never works loose.', rows: clamps.SLTB, mm: true },
      { slug: 'vtb', short: 'V-band clamp', title: 'V-band clamps', where: 'Between turbo and exhaust', about: 'Squeezes two flanged pipes together without a bolt through either. One nut to open, for exhausts and turbochargers.', rows: clamps.VTB, mm: true },
      { slug: 'mswdc', short: 'Worm clamp', title: 'Worm drive clamps, mild steel', where: 'On the radiator hose', about: 'The everyday hose clamp: turn the screw and the band tightens. Zinc plated.', rows: clamps.MSWDC },
      { slug: 'sswd', short: 'Stainless clamp', title: 'Worm drive clamps, stainless', where: 'On the top hose', about: 'The same clamp in stainless steel, for water, salt and weather.', rows: clamps.SSWD },
    ],
  },
  {
    slug: 'bolts', title: 'Bolts', line: 'Metric, from M5 to M12, and U-bolts for pipes and springs.',
    kinds: [
      { slug: 'hex', short: 'Hex bolt', title: 'Hex head bolts', where: 'Holding the cylinder head', about: 'Six sides, any spanner. The bolt for almost everything on a car.', rows: bolts.HEX },
      { slug: 'allen', short: 'Allen bolt', title: 'Allen (socket head) bolts', where: 'On the valve cover', about: 'A round head with a hex socket, for tight places where a spanner can’t turn.', rows: bolts.ALLEN },
      { slug: 'flange', short: 'Flange bolt', title: 'Flange bolts', where: 'On the exhaust manifold', about: 'A built-in washer with teeth spreads the load and grips, so it doesn’t shake loose.', rows: bolts.FLANGE },
      { slug: 'ubolt', short: 'U-bolt', title: 'U-bolts', where: 'Holding the exhaust pipe', about: 'Bends around a pipe or a leaf spring and pulls it to a plate.', rows: bolts.UBOLT },
    ],
  },
  {
    slug: 'filters', title: 'Filters', line: 'Clean oil, clean air, clean fuel.',
    kinds: [
      { slug: 'oil', short: 'Oil filter', title: 'Oil filters', where: 'On the side of the engine', about: 'Catches metal dust and soot before the oil reaches the bearings. Change it with every oil change.', rows: filters.OIL },
      { slug: 'air', short: 'Air filter', title: 'Air filters', where: 'In the airbox', about: 'Pleated paper that keeps road dust out of the cylinders.', rows: filters.AIR },
      { slug: 'fuel', short: 'Fuel filter', title: 'Fuel filters', where: 'In the fuel line', about: 'Protects the injectors from dirt in the tank. The arrow shows which way the fuel flows.', rows: filters.FUEL },
    ],
  },
  {
    slug: 'pipes', title: 'Pipes', line: 'Coolant in, exhaust out, and everything between.',
    kinds: [
      { slug: 'radiator', short: 'Radiator hose', title: 'Radiator hoses', where: 'From radiator to engine', about: 'Rubber and silicone hoses that carry hot coolant for years.', rows: pipes.RADIATOR },
      { slug: 'exhaust', short: 'Exhaust pipe', title: 'Exhaust pipes', where: 'Under the floor', about: 'Stainless and aluminised steel, with a flexible piece where the engine moves.', rows: pipes.EXHAUST },
      { slug: 'hose', short: 'Fuel & air hose', title: 'Fuel, air and vacuum hoses', where: 'All around the engine', about: 'By the metre, for fuel lines, vacuum lines and workshop air.', rows: pipes.HOSE },
    ],
  },
  {
    slug: 'logos', title: 'Logos', line: 'Emblems, stripes, and your own name in chrome.',
    kinds: [
      { slug: 'emblem', short: 'Emblem', title: 'Brand emblems', where: 'On the grille', about: 'Front and rear badges that clip or stick where the old one was.', rows: logos.EMBLEM },
      { slug: 'decal', short: 'Decal', title: 'Decals and stickers', where: 'On the doors', about: 'Vinyl stripes and graphics that survive the car wash.', rows: logos.DECAL },
      { slug: 'custom', short: 'Name plate', title: 'Custom badges', where: 'Under the grille', about: 'Your name or your workshop’s, in stainless steel or as single letters.', rows: logos.CUSTOM },
    ],
  },
];

const tidy = (s) => String(s).replace(/\s+/g, ' ').trim();

/** "TX M05 B06 62 WH" is a 62 mm clamp. */
export function diameter(number) {
  const found = tidy(number).match(/ (\d+(?:\.\d+)?)(?: WH| \(TB\))?$/);
  return found ? Number(found[1]) : null;
}
const jollySize = (s) => tidy(s).match(/\b(J\d+[A-Z]*)\b/)?.[1];

function readPart(kind, row) {
  const listed = tidy(row.part_no);
  const size = tidy(row.size);
  const jolly = kind.slug === 'mswdc' || kind.slug === 'sswd' ? jollySize(size) || jollySize(listed) : null;
  const mm = kind.mm ? (diameter(listed) ?? diameter(` ${size.replace(/\D+/g, ' ').trim()}`)) : null;
  return { kind: kind.slug, no: !kind.mm && jolly ? size : listed, size: mm ? `${mm} mm` : jolly || size, mm, paise: Math.round(row.price * 100), price: Math.round(row.price * 100) / 100 };
}

const seen = new Map(); // a few numbers are listed twice, at different prices
export const KINDS = FAMILIES.flatMap((family) => family.kinds.map((kind) => ({ ...kind, family: family.slug })));
export const PARTS = KINDS.flatMap((kind) => kind.rows.map((row) => {
  const part = readPart(kind, row);
  const base = `${part.kind}:${part.no}`;
  const n = seen.get(base) || 0;
  seen.set(base, n + 1);
  return { id: n ? `${base}#${n + 1}` : base, ...part };
}));

const byId = new Map(PARTS.map((p) => [p.id, p]));
export const partById = (id) => byId.get(id);
export const kindBySlug = (slug) => KINDS.find((k) => k.slug === slug);
export const familyBySlug = (slug) => FAMILIES.find((f) => f.slug === slug);
export const partsOf = (slug) => PARTS.filter((p) => p.kind === slug);
export const pathOf = (kind) => `/${kind.family}/${kind.slug}`;

export const rupees = (n) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', minimumFractionDigits: Number.isInteger(n) ? 0 : 2 }).format(n);
export const GST = 18;
/** What a list of { part, qty } costs, in paise so nothing gets lost in rounding. */
export function bill(lines) {
  const net = lines.reduce((sum, l) => sum + l.part.paise * l.qty, 0);
  const tax = Math.round((net * GST) / 100);
  return { net, tax, total: net + tax, pieces: lines.reduce((sum, l) => sum + l.qty, 0) };
}

/** Every word has to appear somewhere: in the number, the size, the kind or the family. */
export function search(words, list = PARTS) {
  const wanted = words.toUpperCase().split(/\s+/).filter(Boolean);
  const plain = (s) => s.replace(/[^A-Z0-9.]/g, '');
  return list.filter((p) => {
    const kind = kindBySlug(p.kind);
    const hay = `${p.no} ${p.size} ${kind.title} ${kind.short} ${kind.family}`.toUpperCase();
    return wanted.every((w) => hay.includes(w) || plain(hay).includes(plain(w) || w));
  });
}

/** The clamp of each measured kind that fits a hose best. */
export function clampsFor(mm) {
  return KINDS.filter((k) => k.mm).map((kind) => {
    const all = partsOf(kind.slug);
    const part = all.reduce((a, b) => (Math.abs(b.mm - mm) < Math.abs(a.mm - mm) || (b.mm === a.mm && b.paise < a.paise) ? b : a));
    return { kind, part, off: Math.round((part.mm - mm) * 10) / 10 };
  }).sort((a, b) => Math.abs(a.off) - Math.abs(b.off));
}
const measured = PARTS.filter((p) => p.mm).map((p) => p.mm);
export const SMALLEST = Math.min(...measured);
export const LARGEST = Math.max(...measured);

const plainKey = (s) => String(s).toUpperCase().replace(/[^A-Z0-9.]/g, '');
const numbers = new Map(); // "TXM05B0662WH" and "TXM05B0662" -> the parts with that number
for (const p of PARTS) for (const key of new Set([plainKey(p.no), plainKey(p.no.replace(/ WH$/, ''))])) numbers.set(key, [...(numbers.get(key) || []), p]);

/** How alike two numbers are, from 0 to 1, by the pairs of letters they share. */
function likeness(a, b) {
  const count = (s) => { const pairs = new Map(); for (let i = 0; i < s.length - 1; i++) pairs.set(s.slice(i, i + 2), (pairs.get(s.slice(i, i + 2)) || 0) + 1); return pairs; };
  const [x, y] = [count(a), count(b)];
  let shared = 0;
  for (const [pair, n] of x) shared += Math.min(n, y.get(pair) || 0);
  return (2 * shared) / Math.max(1, a.length + b.length - 2);
}

/** Reads a list the way people write one: "TX M05 B06 62 x 10" or "10 x HB-M8-25", one part to a line. */
export function readList(text) {
  return text.split(/\n|;/).map((l) => l.trim()).filter(Boolean).map((line) => {
    const after = line.match(/^(.*?\S)(?:\s*[,\t]\s*|\s+[x×*]\s*|\s*[×*]\s*|\s+(?=\d+\s*(?:pcs?|nos?|pieces)\b))(\d{1,5})\s*(?:pcs?|nos?|pieces)?\.?$/i);
    const before = !after && line.match(/^(\d{1,5})\s*(?:x|×|\*|pcs?|nos?|pieces)\s+(.+)$/i);
    const [name, qty] = after ? [after[1], Number(after[2])] : before ? [before[2], Number(before[1])] : [line, 1];
    const key = plainKey(name);
    const found = numbers.get(key);
    if (found) return { line, qty, part: [...found].sort((a, b) => a.paise - b.paise)[0], maybe: [] };
    const maybe = [...numbers].map(([k, parts]) => [likeness(key, k), parts[0]]).filter(([score]) => score > 0.5).sort((a, b) => b[0] - a[0]).map(([, p]) => p);
    return { line, qty, part: null, maybe: [...new Set(maybe)].slice(0, 3) };
  });
}
