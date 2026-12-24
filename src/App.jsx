import { lazy, Suspense, useCallback, useEffect, useState } from 'react';
import { Route, Routes, useLocation, useNavigationType } from 'react-router-dom';
import Home from './pages/Home.jsx';
import Footer from './ui/Footer.jsx';
import Header from './ui/Header.jsx';
import Loader from './ui/Loader.jsx';
import Safe from './ui/Safe.jsx';
import ThumbBar from './ui/ThumbBar.jsx';
import Toasts from './ui/Toasts.jsx';

const Shop = lazy(() => import('./pages/Shop.jsx'));
const Family = lazy(() => import('./pages/Family.jsx'));
const Kind = lazy(() => import('./pages/Kind.jsx'));
const Measure = lazy(() => import('./pages/Measure.jsx'));
const Cart = lazy(() => import('./pages/Cart.jsx'));
const Checkout = lazy(() => import('./pages/Checkout.jsx'));
const Wishlist = lazy(() => import('./pages/Wishlist.jsx'));
const Services = lazy(() => import('./pages/Services.jsx'));
const About = lazy(() => import('./pages/About.jsx'));
const Login = lazy(() => import('./pages/Login.jsx'));
const Account = lazy(() => import('./pages/Account.jsx'));
const Admin = lazy(() => import('./pages/Admin.jsx'));
const Lost = lazy(() => import('./pages/Lost.jsx'));

export default function App() {
  const at = useLocation();
  const how = useNavigationType();
  const [open, setOpen] = useState(false); // the loader has rolled away
  const [first] = useState(at.pathname);
  const start = useCallback(() => setOpen(true), []);
  useEffect(() => {
    if (how !== 'POP') window.scrollTo(0, 0);
  }, [at.pathname, how]);
  // Load the product page early: most clicks on the car lead there.
  useEffect(() => {
    if (open) import('./pages/Kind.jsx');
  }, [open]);
  const bare = at.pathname === '/login';
  return (
    <>
      <Loader needed={first === '/'} onGone={start} />
      {!bare && <Header />}
      <Safe key={at.pathname}>
        <Suspense fallback={<div className="wait" role="status"><i /><span className="sr">Loading</span></div>}>
          <Routes>
            <Route path="/" element={<Home open={open} />} />
            <Route path="/shop" element={<Shop />} />
            <Route path="/measure" element={<Measure />} />
            <Route path="/cart" element={<Cart />} />
            <Route path="/checkout" element={<Checkout />} />
            <Route path="/wishlist" element={<Wishlist />} />
            <Route path="/services" element={<Services />} />
            <Route path="/about" element={<About />} />
            <Route path="/login" element={<Login />} />
            <Route path="/account" element={<Account />} />
            <Route path="/admin" element={<Admin />} />
            <Route path="/:family" element={<Family />} />
            <Route path="/:family/:kind" element={<Kind />} />
            <Route path="*" element={<Lost />} />
          </Routes>
        </Suspense>
      </Safe>
      {!bare && <Footer />}
      {!bare && <ThumbBar />}
      <Toasts />
    </>
  );
}
