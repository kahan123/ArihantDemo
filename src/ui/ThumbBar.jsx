import { NavLink } from 'react-router-dom';
import { Gauge, House, LayoutGrid, LogIn, Ruler, ShoppingCart, UserRound } from 'lucide-react';
import { useShop } from '../state.jsx';

/** On a phone the main places sit at the bottom, where a thumb already is. */
export default function ThumbBar() {
  const { total, me } = useShop();
  const [to, name, Icon] = !me ? ['/login', 'Sign in', LogIn] : me.role === 'owner' ? ['/admin', 'Your shop', Gauge] : ['/account', 'Orders', UserRound];
  return (
    <nav className="thumbs" aria-label="Quick links">
      <NavLink to="/" end><House size={21} />Home</NavLink>
      <NavLink to="/shop"><LayoutGrid size={21} />Parts</NavLink>
      <NavLink to="/measure"><Ruler size={21} />Size</NavLink>
      <NavLink to="/cart" data-cart aria-label={`Cart, ${total.pieces} pieces`}><span className="thumbs-cart"><ShoppingCart size={21} />{total.pieces > 0 && <b>{total.pieces > 999 ? '999+' : total.pieces}</b>}</span>Cart</NavLink>
      <NavLink to={to}><Icon size={21} />{name}</NavLink>
    </nav>
  );
}
