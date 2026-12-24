import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Cog, FileText, PackageCheck, PenTool, Ruler, Truck } from 'lucide-react';
import { api } from '../lib/api.js';
import { useShop } from '../state.jsx';
import { Crumbs, Head, Page, readForm, Reveal, useAction } from '../ui/bits.jsx';

const SERVICES = [
  [Cog, 'Custom parts', 'Need a size nobody lists? Send the drawing or the old part’s measurements.', 'Custom part'],
  [Truck, 'Fleet supply', 'One list of parts for every vehicle you run, ordered again with one tap.', 'Fleet supply'],
  [PackageCheck, 'Bulk orders', 'Clamps and bolts by the box. Ask for a price from 100 pieces.', 'Bulk price'],
  [Ruler, 'Sizing help', 'Measure the hose with a tape or a caliper, and get the clamp that fits.', null],
  [PenTool, 'Name badges', 'Your workshop’s name in stainless steel, or as single letters.', 'Custom badges'],
  [FileText, 'GST bills', 'Every order comes with a bill that has your GSTIN on it.', null],
];

export default function Services() {
  const [topic, setTopic] = useState('Question');
  const { me, toast } = useShop();
  const { busy, error, run } = useAction();
  const ask = (t) => { setTopic(t); document.getElementById('ask').scrollIntoView({ block: 'center' }); };
  const send = (e) => {
    e.preventDefault();
    const form = e.currentTarget;
    run(async () => { await api('POST', '/enquiries', { ...readForm(form), topic }); form.reset(); toast('Sent. The shop has your question.'); });
  };
  return (
    <Page title="Services">
      <Crumbs path={[['Services']]} />
      <Head sub="More than a shelf of parts.">What we do for workshops</Head>
      <Reveal as="div" className="services">
        {SERVICES.map(([Icon, title, text, t]) => <article key={title} className="card service"><span><Icon size={30} strokeWidth={1.6} /></span><h3>{title}</h3><p>{text}</p>{t ? <button type="button" className="link" onClick={() => ask(t)}>Ask about it</button> : title === 'Sizing help' ? <Link className="link" to="/measure">Find your size</Link> : <Link className="link" to="/shop">Start an order</Link>}</article>)}
      </Reveal>
      <form id="ask" className="card form ask" onSubmit={send}>
        <h2 className="wide">Ask the shop</h2>
        <label className="field"><span>Your name</span><input name="name" required maxLength={80} defaultValue={me?.name} autoComplete="name" /></label>
        <label className="field"><span>Phone or email</span><input name="contact" required maxLength={120} defaultValue={me?.email || ''} /></label>
        <label className="field wide"><span>About</span><select value={topic} onChange={(e) => setTopic(e.target.value)}>{['Question', 'Custom part', 'Fleet supply', 'Bulk price', 'Custom badges'].map((t) => <option key={t}>{t}</option>)}</select></label>
        <label className="field wide"><span>Your question</span><textarea name="message" required maxLength={1000} rows={4} /></label>
        {error && <p className="error wide" role="alert">{error}</p>}
        <button type="submit" className="btn big wide" disabled={busy}>Send the question</button>
      </form>
    </Page>
  );
}
