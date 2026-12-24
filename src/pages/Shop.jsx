import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { LayoutGrid, Search, SearchX, Table2, X } from 'lucide-react';
import { calm } from '../lib/calm.js';
import { FAMILIES, KINDS, PARTS, pathOf, search } from '../lib/catalog.js';
import { useShop } from '../state.jsx';
import Bay from '../ui/Bay.jsx';
import { Head, Page, PartRow } from '../ui/bits.jsx';
import { CarSpots } from '../ui/Fitment.jsx';
import { Board, sizesOf } from '../ui/Sizes.jsx';
import '../shop.css';

const kindsOf = (family) => KINDS.filter((k) => k.family === family);

/** The whole catalogue on one page: five shelves, and a rail that shows where you are and where those parts sit on the car. */
export default function Shop() {
  const [params, setParams] = useSearchParams();
  const [words, setWords] = useState(params.get('q') || '');
  const [shown, setShown] = useState(40);
  const wanted = params.get('family');
  const [family, setFamily] = useState(wanted || FAMILIES[0].slug);
  const { cart } = useShop();
  const go = useNavigate();
  const shelves = useRef();
  const tabs = useRef();
  const asList = params.get('view') === 'parts';
  const searching = words.trim() !== '';
  const found = useMemo(() => (searching ? search(words) : []), [words, searching]);

  const jump = (slug, smooth = true) => shelves.current?.querySelector(`#${slug}`)?.scrollIntoView({ behavior: smooth && !calm() ? 'smooth' : 'instant', block: 'start' });
  useEffect(() => {
    if (!wanted) return undefined;
    const soon = requestAnimationFrame(() => jump(wanted, false));
    return () => cancelAnimationFrame(soon);
  }, [wanted]);
  // The rail follows the shelf in the middle of the screen.
  useEffect(() => {
    if (searching) return undefined;
    const watch = new IntersectionObserver((seen) => { for (const s of seen) if (s.isIntersecting) setFamily(s.target.id); }, { rootMargin: '-34% 0px -60% 0px' });
    for (const s of shelves.current.children) watch.observe(s);
    return () => watch.disconnect();
  }, [searching, asList]);
  useEffect(() => {
    const tab = tabs.current?.querySelector('[aria-current="true"]');
    tab?.parentElement.scrollTo({ left: tab.offsetLeft - 60, behavior: calm() ? 'instant' : 'smooth' });
  }, [family]);

  const view = (list) => {
    const next = new URLSearchParams(params);
    if (list) next.set('view', 'parts');
    else next.delete('view');
    next.delete('family');
    setParams(next, { replace: true });
  };
  return (
    <Page title="Shop parts" className="shop">
      <div className="shop-top">
        <Head sub={`${PARTS.length} parts. Slide to your size and add it.`}>All parts</Head>
        <label className="find boxed"><Search size={20} /><input type="text" inputMode="search" enterKeyHint="search" value={words} onChange={(e) => { setWords(e.target.value); setShown(40); }} placeholder="Part number, size or name" aria-label="Search all parts" />{searching && <button type="button" className="icon" aria-label="Clear the search" onClick={() => setWords('')}><X size={19} /></button>}</label>
      </div>
      {searching ? (
        found.length ? (
          <section>
            <p className="shop-count" role="status">{found.length} {found.length === 1 ? 'part' : 'parts'} for “{words.trim()}”</p>
            <ul className="parts">{found.slice(0, shown).map((p) => <PartRow key={p.id} part={p} withKind />)}</ul>
            {found.length > shown && <button type="button" className="btn ghost more" onClick={() => setShown(shown + 80)}>Show more</button>}
          </section>
        ) : <div className="empty"><SearchX size={38} /><h2>Nothing matches “{words}”</h2><p>Try a size, like 62 mm or M8 x 25, or part of the number.</p><button type="button" className="btn" onClick={() => setWords('')}>Clear the search</button></div>
      ) : (
        <div className="shop-body">
          <aside className="rail">
            <CarSpots slugs={kindsOf(family).map((k) => k.slug)} />
            <nav aria-label="Families of parts" ref={tabs}>{FAMILIES.map((f) => <button key={f.slug} type="button" aria-current={family === f.slug} onClick={() => { setFamily(f.slug); jump(f.slug); }}>{f.title}<small>{kindsOf(f.slug).reduce((n, k) => n + sizesOf(k.slug).length, 0)}</small></button>)}</nav>
            <button type="button" className="rail-view" onClick={() => view(!asList)} aria-label={asList ? 'Show the shelves' : 'Show the price list'}>{asList ? <LayoutGrid size={18} /> : <Table2 size={18} />}<span>{asList ? 'Shelves' : 'Price list'}</span></button>
          </aside>
          <div className="shelves" ref={shelves}>
            {FAMILIES.map((f) => (
              <section key={f.slug} id={f.slug}>
                <header><h2>{f.title}</h2><p>{f.line}</p></header>
                {asList
                  ? kindsOf(f.slug).map((k) => <div className="listed" key={k.slug}><h3><img src={`/parts/${k.slug}-s.webp`} alt="" width="44" height="44" loading="lazy" />{k.title}</h3><Board parts={sizesOf(k.slug)} inCart={cart} onPick={(i) => go(`${pathOf(k)}?part=${encodeURIComponent(sizesOf(k.slug)[i].id)}`)} /></div>)
                  : <ul className="bays">{kindsOf(f.slug).map((k) => <Bay key={k.slug} kind={k} />)}</ul>}
              </section>
            ))}
          </div>
        </div>
      )}
    </Page>
  );
}
