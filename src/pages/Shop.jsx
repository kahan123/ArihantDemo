import { useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { LayoutGrid, List, SearchX, Search } from 'lucide-react';
import gsap from 'gsap';
import { Flip } from 'gsap/Flip';
import { FAMILIES, KINDS, PARTS, partsOf, pathOf, rupees, search } from '../lib/catalog.js';
import { calm, willMorph } from '../lib/calm.js';
import { Crumbs, Head, Page, PartRow } from '../ui/bits.jsx';

gsap.registerPlugin(Flip);

const SORTS = { '': 'As listed', low: 'Cheapest first', high: 'Dearest first', size: 'By size' };

export default function Shop() {
  const [params, setParams] = useSearchParams();
  const [words, setWords] = useState(params.get('q') || '');
  const [shown, setShown] = useState(60);
  const grid = useRef();
  const before = useRef(null);
  const family = params.get('family') || '';
  const view = params.get('view') || 'kinds';
  const sort = params.get('sort') || '';
  const set = (name, value) => {
    if (grid.current && !calm()) before.current = Flip.getState(grid.current.children);
    const next = new URLSearchParams(params);
    if (value) next.set(name, value);
    else next.delete(name);
    setParams(next, { replace: true });
    setShown(60);
  };
  const kinds = KINDS.filter((k) => !family || k.family === family);
  const parts = useMemo(() => {
    const slugs = new Set(KINDS.filter((k) => !family || k.family === family).map((k) => k.slug));
    const list = search(words, PARTS.filter((p) => slugs.has(p.kind)));
    if (sort === 'low') return [...list].sort((a, b) => a.paise - b.paise);
    if (sort === 'high') return [...list].sort((a, b) => b.paise - a.paise);
    if (sort === 'size') return [...list].sort((a, b) => (a.mm ?? 1e6) - (b.mm ?? 1e6) || a.size.localeCompare(b.size, undefined, { numeric: true }));
    return list;
  }, [words, family, sort]);
  const asParts = view === 'parts' || words.trim() !== '';

  useLayoutEffect(() => {
    const state = before.current;
    before.current = null;
    if (!state || !grid.current) return;
    Flip.from(state, { targets: grid.current.children, duration: 0.55, ease: 'power3.inOut', stagger: 0.012, onEnter: (els) => gsap.fromTo(els, { scale: 0.7, autoAlpha: 0 }, { scale: 1, autoAlpha: 1, duration: 0.45, ease: 'back.out(1.6)', clearProps: 'all' }) });
  }, [family]);

  return (
    <Page title="Shop parts">
      <Crumbs path={[['Shop']]} />
      <Head sub={`${KINDS.length} kinds in ${FAMILIES.length} families, ${PARTS.length} parts with a size and a price.`}>All parts</Head>
      <div className="shop-tools">
        <label className="find boxed"><Search size={20} /><input type="search" value={words} onChange={(e) => { setWords(e.target.value); setShown(60); }} placeholder="Part number, size or name" aria-label="Search all parts" /></label>
        <div className="switcher" role="group" aria-label="View"><button type="button" aria-pressed={!asParts} onClick={() => { setWords(''); set('view', ''); }}><LayoutGrid size={17} />Kinds</button><button type="button" aria-pressed={asParts} onClick={() => set('view', 'parts')}><List size={17} />Parts</button></div>
      </div>
      <div className="chips small" role="group" aria-label="Family"><button type="button" aria-pressed={!family} onClick={() => set('family', '')}>Everything</button>{FAMILIES.map((f) => <button key={f.slug} type="button" aria-pressed={family === f.slug} onClick={() => set('family', f.slug)}>{f.title}</button>)}</div>
      {!asParts ? (
        <div className="kinds" ref={grid}>{kinds.map((k) => <KindCard key={k.slug} kind={k} />)}</div>
      ) : parts.length ? (
        <>
          <div className="list-head"><b role="status">{parts.length} {parts.length === 1 ? 'part' : 'parts'}</b><label>Sort <select value={sort} onChange={(e) => set('sort', e.target.value)}>{Object.entries(SORTS).map(([v, n]) => <option key={v} value={v}>{n}</option>)}</select></label></div>
          <ul className="parts">{parts.slice(0, shown).map((p) => <PartRow key={p.id} part={p} withKind />)}</ul>
          {parts.length > shown && <button type="button" className="btn ghost more" onClick={() => setShown(shown + 100)}>Show more</button>}
        </>
      ) : <div className="empty"><SearchX size={38} /><h2>Nothing matches “{words}”</h2><p>Try a size, like 62 mm or M8 x 25, or part of the number.</p><button type="button" className="btn" onClick={() => setWords('')}>Clear the search</button></div>}
    </Page>
  );
}

export function KindCard({ kind }) {
  const list = partsOf(kind.slug);
  return (
    <Link className="kind" to={pathOf(kind)} viewTransition onClick={willMorph}>
      <span className="kind-pic"><img src={`/parts/${kind.slug}.webp`} alt="" loading="lazy" style={{ viewTransitionName: `part-${kind.slug}` }} /></span>
      <b>{kind.title}</b><p>{kind.about}</p>
      <small><span>{list.length} {list.length === 1 ? 'size' : 'sizes'}</span><span>from {rupees(Math.min(...list.map((p) => p.price)))}</span></small>
    </Link>
  );
}
