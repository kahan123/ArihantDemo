import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus } from 'lucide-react';
import { willMorph } from '../lib/calm.js';
import { pathOf, rupees } from '../lib/catalog.js';
import { useShop } from '../state.jsx';
import { flyToCart } from './bits.jsx';
import { grow, SizePick, sizesOf, startAt } from './Sizes.jsx';

/** One kind of part on the shelf. The size is picked right here, so most orders never leave this page. */
export default function Bay({ kind }) {
  const { add, cart, stock } = useShop();
  const parts = sizesOf(kind.slug);
  const [at, setAt] = useState(() => startAt(parts));
  const picture = useRef();
  const part = parts[at];
  const none = stock?.[part.id] === 0;
  const have = cart[part.id];
  return (
    <li className="bay">
      <Link className="bay-pic" to={`${pathOf(kind)}?part=${encodeURIComponent(part.id)}`} viewTransition onClick={willMorph} aria-label={kind.title}>
        <img ref={picture} src={`/parts/${kind.slug}.webp`} alt="" loading="lazy" width="320" height="320" style={{ viewTransitionName: `part-${kind.slug}`, scale: grow(parts, at) }} />
      </Link>
      <div className="bay-words"><h3><Link to={pathOf(kind)} viewTransition onClick={willMorph}>{kind.title}</Link></h3><p>{kind.where}</p></div>
      <p className="bay-price"><b>{rupees(part.price)}</b><span>{part.size}</span></p>
      <SizePick parts={parts} at={at} onPick={setAt} label={`Size of ${kind.title}`} />
      <button type="button" className={`bay-add${have ? ' has' : ''}`} disabled={none} onClick={() => { add(part, 1); flyToCart(picture.current); }} aria-label={none ? `${part.no} is sold out` : `Add ${part.no}, ${part.size}, to the cart`}>{none ? 'Sold out' : have ? <><Plus size={18} />{have} in cart</> : <><Plus size={18} />Add</>}</button>
    </li>
  );
}
