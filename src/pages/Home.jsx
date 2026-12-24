import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Boxes, ReceiptText, Ruler, Truck } from 'lucide-react';
import Exploded from '../car/Exploded.jsx';
import { FAMILIES, LARGEST, PARTS, SMALLEST } from '../lib/catalog.js';
import { willMorph } from '../lib/calm.js';
import { Head, Reveal } from '../ui/bits.jsx';
import Fitment from '../ui/Fitment.jsx';

const WHY = [
  [Ruler, `${SMALLEST} to ${LARGEST} mm`, 'Clamps in every size between a fuel line and a truck’s intake.'],
  [Boxes, `${PARTS.length} parts`, 'Eighteen kinds, all with a number, a size and a price. No “call for price”.'],
  [ReceiptText, 'GST on every bill', 'Workshops get a proper invoice, with their GSTIN on it.'],
  [Truck, 'You see it move', 'New, packed, shipped, delivered: every order shows where it is.'],
];

export default function Home({ open }) {
  useEffect(() => { document.title = 'Arihant Auto Mobiles: parts for every corner of the car'; }, []);
  return (
    <main className="home">
      <Exploded start={open}>
        <h1>Your trusted partner for <em>quality auto parts</em></h1>
        <p>Every part we sell, in the place where it works. Tap one to see its sizes.</p>
        <p className="row"><Link className="btn big" to="/shop">Explore the shop<ArrowRight size={19} /></Link><Link className="btn ghost big" to="/measure">Find your size</Link></p>
      </Exploded>

      <section className="block">
        <Head as="h2" sub="Five families, eighteen kinds.">Shop by category</Head>
        <Reveal as="div" className="families">
          {FAMILIES.map((f) => (
            <Link key={f.slug} to={`/${f.slug}`} className="family">
              <span className="fan">{f.kinds.slice(0, 3).map((k) => <img key={k.slug} src={`/parts/${k.slug}.webp`} alt="" loading="lazy" />)}</span>
              <b>{f.title}</b><small>{f.line}</small>
            </Link>
          ))}
        </Reveal>
      </section>

      <Fitment />

      <Reveal className="block why">
        {WHY.map(([Icon, title, text]) => <div key={title}><Icon size={28} strokeWidth={1.7} /><b>{title}</b><p>{text}</p></div>)}
      </Reveal>

      <Reveal className="block ready">
        <h2>Ready to find the right part?</h2>
        <p>Measure the hose, pick the size, and it is in your cart.</p>
        <Link className="btn big" to="/shop" onClick={() => willMorph()}>Start shopping<ArrowRight size={19} /></Link>
      </Reveal>
    </main>
  );
}
