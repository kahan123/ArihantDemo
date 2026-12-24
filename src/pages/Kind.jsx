import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { MapPin, Ruler } from 'lucide-react';
import gsap from 'gsap';
import { calm } from '../lib/calm.js';
import { familyBySlug, kindBySlug, KINDS, partsOf, rupees, search } from '../lib/catalog.js';
import { Crumbs, Head, Page, PartRow } from '../ui/bits.jsx';
import { CarSpots } from '../ui/Fitment.jsx';
import Lost from './Lost.jsx';
import { KindCard } from './Shop.jsx';

/** One kind of part: what it is, where it sits on the car, and every size with its price. */
export default function Kind() {
  const { family: familySlug, kind: slug } = useParams();
  const [params] = useSearchParams();
  const [words, setWords] = useState('');
  const picture = useRef();
  const kind = kindBySlug(slug);
  const right = kind?.family === familySlug;
  const all = useMemo(() => (right ? partsOf(slug) : []), [right, slug]);
  const wanted = params.get('part');
  const list = useMemo(() => {
    const found = search(words, all);
    return wanted ? [...found].sort((a, b) => (b.id === wanted) - (a.id === wanted)) : found;
  }, [words, all, wanted]);

  // The part turns a little towards the pointer, like something in your hand.
  useEffect(() => {
    const box = picture.current;
    if (!box || calm() || !window.matchMedia('(pointer: fine)').matches) return undefined;
    const img = box.querySelector('img');
    const [x, y, z] = ['rotationY', 'rotationX', 'rotation'].map((p) => gsap.quickTo(img, p, { duration: 0.7, ease: 'power3.out' }));
    const move = (e) => {
      const r = box.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width - 0.5;
      x(px * 34);
      y(-((e.clientY - r.top) / r.height - 0.5) * 26);
      z(px * 7);
    };
    const back = () => { x(0); y(0); z(0); };
    box.addEventListener('pointermove', move);
    box.addEventListener('pointerleave', back);
    return () => { box.removeEventListener('pointermove', move); box.removeEventListener('pointerleave', back); };
  }, [slug]);
  if (!right) return <Lost />;
  const family = familyBySlug(familySlug);
  const prices = all.map((p) => p.price);
  const sizes = all.filter((p) => p.mm).map((p) => p.mm);
  const others = KINDS.filter((k) => k.family === familySlug && k.slug !== slug);
  return (
    <Page title={kind.title} className="kind-page">
      <Crumbs path={[['Shop', '/shop'], [family.title, `/${familySlug}`], [kind.short]]} />
      <section className="kind-hero">
        <div className="kind-photo" ref={picture}><img src={`/parts/${slug}.webp`} alt={kind.title} width="640" height="640" style={{ viewTransitionName: `part-${slug}` }} /></div>
        <div className="kind-words">
          <Head>{kind.title}</Head>
          <p className="lead">{kind.about}</p>
          <dl>
            <div><dt>Sizes</dt><dd>{all.length}</dd></div>
            <div><dt>Price</dt><dd>{rupees(Math.min(...prices))}{prices.length > 1 && ` to ${rupees(Math.max(...prices))}`}</dd></div>
            {sizes.length > 0 && <div><dt>For hoses of</dt><dd>{Math.min(...sizes)} to {Math.max(...sizes)} mm</dd></div>}
          </dl>
          <div className="where"><CarSpots slugs={[slug]} /><p><MapPin size={17} /><b>{kind.where}</b><Link className="link" to="/">See the whole car</Link></p></div>
          {kind.mm && <Link className="btn ghost" to="/measure"><Ruler size={18} />Not sure? Measure your hose</Link>}
        </div>
      </section>
      <section>
        <div className="list-head"><h2>Every size</h2>{all.length > 6 && <label className="find boxed slim"><input type="search" value={words} onChange={(e) => setWords(e.target.value)} placeholder={kind.mm ? 'Size in mm, like 62' : 'Size or number'} aria-label="Search the sizes" /></label>}</div>
        {list.length ? <ul className="parts">{list.map((p) => <PartRow key={p.id} part={p} />)}</ul> : <div className="empty"><h3>No size matches “{words}”</h3><button type="button" className="btn ghost" onClick={() => setWords('')}>Show all sizes</button></div>}
      </section>
      <section className="others"><h2>More {family.title.toLowerCase()}</h2><div className="kinds">{others.map((k) => <KindCard key={k.slug} kind={k} />)}</div></section>
    </Page>
  );
}
