import { Link } from 'react-router-dom';
import { Heart } from 'lucide-react';
import { partById } from '../lib/catalog.js';
import { useShop } from '../state.jsx';
import { Crumbs, Head, Page, PartRow } from '../ui/bits.jsx';

export default function Wishlist() {
  const { wishlist, add, toast } = useShop();
  const parts = wishlist.map(partById);
  return (
    <Page title="Wish list">
      <Crumbs path={[['Wish list']]} />
      <Head sub="The parts for your next build.">My build blueprint</Head>
      {parts.length ? (
        <><ul className="parts">{parts.map((p) => <PartRow key={p.id} part={p} withKind />)}</ul><button type="button" className="btn more" onClick={() => { parts.forEach((p) => add(p)); toast(`${parts.length} ${parts.length === 1 ? 'part' : 'parts'} added to the cart`); }}>Add one of each to the cart</button></>
      ) : <div className="empty"><Heart size={44} strokeWidth={1.5} /><h2>Your blueprint is empty</h2><p>Tap the heart next to a part to keep it here.</p><Link className="btn" to="/shop">Explore the shop</Link></div>}
    </Page>
  );
}
