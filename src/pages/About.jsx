import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { FAMILIES, KINDS, LARGEST, PARTS, SMALLEST } from '../lib/catalog.js';
import { Crumbs, Head, Page, Reveal } from '../ui/bits.jsx';
import { CarSpots } from '../ui/Fitment.jsx';

const FACTS = [[PARTS.length, 'parts on the list'], [KINDS.length, 'kinds'], [`${SMALLEST}–${LARGEST}`, 'mm, every hose between'], [FAMILIES.length, 'families']];
const HOW = [['The part comes first', 'A clamp costs less than a cup of tea and stops an engine when it fails. So every part here has a number, a size and a price you can see.'], ['You don’t need the number', 'Take the car apart on the front page and tap what broke. Or measure the hose, and the size finds you.'], ['Workshops order in lists', 'The cart takes ten of this and fifty of that, keeps the list on every device, and repeats last month’s order.']];

export default function About() {
  return (
    <Page title="About">
      <Crumbs path={[['About']]} />
      <Head sub="Arihant Auto Mobiles sells the small parts that hold a car together.">Small parts, big job</Head>
      <Reveal as="div" className="facts">{FACTS.map(([n, t]) => <div key={t}><b>{n}</b><span>{t}</span></div>)}</Reveal>
      <Reveal as="div" className="card about-car"><CarSpots slugs={KINDS.map((k) => k.slug)} /><div><h2>One dot for every kind of part</h2><p>From the emblem on the grille to the U-bolt that holds the exhaust. If it clamps, bolts, filters or flows, it is on the list.</p><Link className="btn" to="/">Take the car apart<ArrowRight size={18} /></Link></div></Reveal>
      <Reveal as="div" className="services">{HOW.map(([title, text]) => <article key={title} className="card service"><h3>{title}</h3><p>{text}</p></article>)}</Reveal>
    </Page>
  );
}
