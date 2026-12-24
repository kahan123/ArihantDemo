import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { Gauge, Heart, LogIn, Menu, Moon, Search, ShoppingCart, Sun, UserRound, X } from 'lucide-react';
import gsap from 'gsap';
import { calm } from '../lib/calm.js';
import { useShop } from '../state.jsx';
import Finder from './Finder.jsx';

const LINKS = [['/', 'Home'], ['/shop', 'Shop parts'], ['/measure', 'Find your size'], ['/services', 'Services'], ['/about', 'About']];

export default function Header() {
  const { total, wishlist, me, theme, setTheme } = useShop();
  const at = useLocation();
  const [finding, setFinding] = useState(false);
  const [menu, setMenu] = useState(false);
  const mark = useRef();
  const nav = useRef();
  const moved = useRef(false);

  useEffect(() => {
    const key = (e) => {
      if ((e.key === 'k' && (e.ctrlKey || e.metaKey)) || (e.key === '/' && !/INPUT|TEXTAREA|SELECT/.test(e.target.tagName))) { e.preventDefault(); setFinding(true); }
    };
    window.addEventListener('keydown', key);
    return () => window.removeEventListener('keydown', key);
  }, []);
  // One pill slides from link to link.
  useEffect(() => {
    const place = (smooth) => {
      const on = nav.current?.querySelector('a.active');
      gsap.to(mark.current, on ? { x: on.offsetLeft, width: on.offsetWidth, autoAlpha: 1, duration: smooth && !calm() ? 0.55 : 0, ease: 'back.out(1.4)' } : { autoAlpha: 0, duration: 0.2 });
    };
    place(moved.current);
    moved.current = true;
    const again = () => place(false);
    window.addEventListener('resize', again);
    document.fonts?.ready.then(again);
    return () => window.removeEventListener('resize', again);
  }, [at.pathname]);
  const account = !me ? ['/login', 'Sign in', LogIn] : me.role === 'owner' ? ['/admin', 'Your shop', Gauge] : ['/account', 'Your orders', UserRound];
  const [to, name, Icon] = account;
  return (
    <>
      <header className={`top${menu ? ' open' : ''}`}>
        <Link to="/" className="brand" aria-label="Arihant Auto Mobiles, home" onClick={() => setMenu(false)}><img src="/img/logo.webp" alt="" width="52" height="51" /><span>Arihant<small>Auto Mobiles</small></span></Link>
        <nav aria-label="Main" ref={nav}><i ref={mark} aria-hidden="true" />{LINKS.map(([path, label]) => <NavLink key={path} to={path} end={path === '/'} onClick={() => setMenu(false)}>{label}</NavLink>)}</nav>
        <div className="tools">
          <button type="button" className="icon" aria-label="Search (Ctrl K)" title="Search (Ctrl K)" onClick={() => setFinding(true)}><Search size={20} /></button>
          <Link className="icon" to="/wishlist" aria-label={`Wish list, ${wishlist.length} parts`}><Heart size={20} />{wishlist.length > 0 && <b>{wishlist.length}</b>}</Link>
          <Link className="icon" to="/cart" data-cart aria-label={`Cart, ${total.pieces} pieces`}><ShoppingCart size={20} />{total.pieces > 0 && <b>{total.pieces > 999 ? '999+' : total.pieces}</b>}</Link>
          <button type="button" className="icon" aria-label={theme === 'dark' ? 'Light theme' : 'Dark theme'} onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}>{theme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}</button>
          <Link className="icon account" to={to} aria-label={name} title={name}><Icon size={20} /></Link>
          <button type="button" className="icon burger" aria-label={menu ? 'Close menu' : 'Menu'} aria-expanded={menu} onClick={() => setMenu(!menu)}>{menu ? <X size={22} /> : <Menu size={22} />}</button>
        </div>
      </header>
      {finding && <Finder onClose={() => setFinding(false)} />}
    </>
  );
}
