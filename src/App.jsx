import { useEffect, useRef } from 'react';
import { Link, NavLink, Route, Routes, useLocation } from 'react-router-dom';
import gsap from 'gsap';
import { useApp } from './state.jsx';
import Home from './ui/Home.jsx';
import Shop from './ui/Shop.jsx';
import Order from './ui/Order.jsx';
import Lost from './ui/Lost.jsx';

export default function App() {
  const { sum, toast, setToast } = useApp(), at = useLocation(), n = useRef();
  useEffect(() => { if (!at.hash) scrollTo(0, 0); }, [at.pathname, at.hash]);
  useEffect(() => { if (sum.pieces && n.current) gsap.fromTo(n.current, { scale: 1.7 }, { scale: 1, duration: 0.5, ease: 'elastic.out(1,.4)' }); }, [sum.pieces]);
  return (
    <>
      <header className="top"><Link to="/" className="brand"><img src="/img/logo.webp" alt="" width="46" height="45" />Arihant Auto Mobiles</Link>
        <nav aria-label="Main"><NavLink to="/" end>Measure</NavLink><NavLink to="/parts">All parts</NavLink><NavLink to="/order">Order<b ref={n} data-on={sum.pieces > 0 || undefined}>{sum.pieces}</b></NavLink></nav></header>
      <Routes><Route path="/" element={<Home />} /><Route path="/parts" element={<Shop />} /><Route path="/order" element={<Order />} /><Route path="*" element={<Lost />} /></Routes>
      <footer><p>A demo store made for Arihant Auto Mobiles. Prices come from an older list, and orders aren’t sent anywhere.</p><p>Made by <a href="https://kahan-sanghani.me">Kahan Sanghani</a>. <a href="https://github.com/kahan123/ArihantDemo">Read the code</a></p></footer>
      <div className="toasts" role="status" aria-live="polite">{toast && <div key={toast.id} className="toast">{toast.text}{toast.undo && <button type="button" onClick={() => { toast.undo(); setToast(null); }}>Undo</button>}</div>}</div>
    </>
  );
}
