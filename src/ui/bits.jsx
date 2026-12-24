import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight, Heart, Minus, Plus, ShoppingCart, X } from 'lucide-react';
import gsap from 'gsap';
import { SplitText } from 'gsap/SplitText';
import { calm, morph } from '../lib/calm.js';
import { kindBySlug, pathOf, rupees } from '../lib/catalog.js';
import { useShop } from '../state.jsx';

gsap.registerPlugin(SplitText);

/** A page: sets the title, and lets its parts drive in one after another. */
export function Page({ title, className = '', children }) {
  const page = useRef();
  useEffect(() => {
    document.title = `${title}: Arihant Auto Mobiles`;
    const morphing = morph.next;
    morph.next = false;
    if (calm() || morphing) return undefined;
    const move = gsap.fromTo(page.current.children, { y: 34, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.6, stagger: 0.07, ease: 'power3.out', clearProps: 'all' });
    return () => move.revert();
  }, [title]);
  return <main className={`page ${className}`} ref={page}>{children}</main>;
}

/** Headline whose words shift into place like gears. */
export function Head({ children, sub, as: Tag = 'h1' }) {
  const head = useRef();
  useEffect(() => {
    if (calm()) return undefined;
    const context = gsap.context(() => {
      const split = SplitText.create(head.current.firstChild, { type: 'words', mask: 'words', aria: 'none' });
      gsap.from(split.words, { yPercent: 110, skewX: -14, duration: 0.65, stagger: 0.05, ease: 'power4.out', scrollTrigger: undefined, onComplete: () => split.revert() });
    });
    return () => context.revert();
  }, [children]);
  return <header className="head" ref={head}><Tag>{children}</Tag>{sub && <p>{sub}</p>}</header>;
}

/** Runs its children in when they are scrolled into view, once. */
export function Reveal({ children, className = '', as: Tag = 'section', ...rest }) {
  const box = useRef();
  useEffect(() => {
    if (calm()) return undefined;
    const items = box.current.children;
    gsap.set(items, { y: 46, autoAlpha: 0 });
    const watch = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      watch.disconnect();
      gsap.to(items, { y: 0, autoAlpha: 1, duration: 0.7, stagger: 0.08, ease: 'power3.out', clearProps: 'all' });
    }, { rootMargin: '0px 0px -12% 0px' });
    watch.observe(box.current);
    return () => { watch.disconnect(); gsap.killTweensOf(items); gsap.set(items, { clearProps: 'all' }); };
  }, []);
  return <Tag className={className} ref={box} {...rest}>{children}</Tag>;
}

export function Crumbs({ path }) {
  return <nav className="crumbs" aria-label="Where you are"><Link to="/">Home</Link>{path.map(([name, to]) => <span key={name}><ChevronRight size={14} />{to ? <Link to={to}>{name}</Link> : <b>{name}</b>}</span>)}</nav>;
}

export function Qty({ value, onChange, label, max = 99_999 }) {
  const [text, setText] = useState(null);
  const set = (n) => onChange(Math.max(1, Math.min(max, n)));
  return (
    <span className="qty">
      <button type="button" aria-label="One less" disabled={value <= 1} onClick={() => set(value - 1)}><Minus size={15} /></button>
      <input inputMode="numeric" aria-label={label || 'How many'} value={text ?? value} onFocus={(e) => e.target.select()} onChange={(e) => setText(e.target.value.replace(/\D/g, ''))} onBlur={() => { if (text) set(Number(text)); setText(null); }} onKeyDown={(e) => e.key === 'Enter' && e.currentTarget.blur()} />
      <button type="button" aria-label="One more" onClick={() => set(value + 1)}><Plus size={15} /></button>
    </span>
  );
}

/** Throws a copy of a picture into the cart in the header, and the cart catches it. */
export function flyToCart(img) {
  const cart = [...document.querySelectorAll('[data-cart]')].find((el) => el.offsetParent !== null || el.getClientRects().length); // the one that shows: top or bottom
  if (!img || !cart || calm()) return;
  const from = img.getBoundingClientRect();
  const to = cart.getBoundingClientRect();
  const copy = img.cloneNode();
  Object.assign(copy.style, { position: 'fixed', left: `${from.left}px`, top: `${from.top}px`, width: `${from.width}px`, height: `${from.height}px`, zIndex: 95, pointerEvents: 'none', objectFit: 'contain', viewTransitionName: 'none' });
  document.body.append(copy);
  const x = to.left + to.width / 2 - from.left - from.width / 2;
  const y = to.top + to.height / 2 - from.top - from.height / 2;
  gsap.timeline({ onComplete: () => copy.remove() })
    .to(copy, { x, duration: 0.65, ease: 'power1.in' }, 0)
    .to(copy, { y, duration: 0.65, ease: 'back.in(1.4)' }, 0)
    .to(copy, { scale: Math.min(0.2, 26 / from.width), rotation: 320, duration: 0.65, ease: 'power2.in' }, 0)
    .fromTo(cart, { scale: 1 }, { keyframes: { scale: [1, 1.35, 0.9, 1], rotation: [0, -12, 8, 0] }, duration: 0.45, ease: 'none' }, 0.6);
}

export function WishButton({ id, name }) {
  const { wishlist, toggleWish } = useShop();
  const on = wishlist.includes(id);
  const heart = useRef();
  const click = () => {
    toggleWish(id);
    if (!on && !calm()) gsap.fromTo(heart.current, { scale: 0.4 }, { scale: 1, duration: 0.6, ease: 'elastic.out(1.2, 0.4)' });
  };
  return <button type="button" className={`icon wish${on ? ' on' : ''}`} aria-pressed={on} aria-label={`${on ? 'Take' : 'Put'} ${name} ${on ? 'off' : 'on'} the wish list`} onClick={click}><span ref={heart}><Heart size={18} fill={on ? 'currentColor' : 'none'} /></span></button>;
}

/** One line of a parts table. */
export function PartRow({ part, withKind }) {
  const { add, stock, cart } = useShop();
  const [qty, setQty] = useState(1);
  const row = useRef();
  const kind = kindBySlug(part.kind);
  const left = stock?.[part.id];
  const put = () => { add(part, qty); flyToCart(row.current.querySelector('img') || document.querySelector('.kind-hero img')); setQty(1); };
  return (
    <li className="part" ref={row}>
      {withKind && <Link to={pathOf(kind)} tabIndex={-1} aria-hidden="true"><img src={`/parts/${part.kind}-s.webp`} alt="" width="64" height="64" loading="lazy" /></Link>}
      <div className="part-name"><b>{part.no}</b>{withKind ? <Link to={pathOf(kind)}>{kind.title}</Link> : left !== undefined && <span className={left < 20 ? 'low' : ''}>{left === 0 ? 'Sold out' : left < 20 ? `Only ${left} left` : 'In stock'}</span>}</div>
      <span className="part-size">{part.size}</span>
      <b className="part-price">{rupees(part.price)}</b>
      <div className="part-buy">
        <WishButton id={part.id} name={part.no} />
        <Qty value={qty} onChange={setQty} label={`How many ${part.no}`} />
        <button type="button" className="btn small" disabled={left === 0} onClick={put}><ShoppingCart size={16} /><span>{cart[part.id] ? `Add (${cart[part.id]})` : 'Add'}</span></button>
      </div>
    </li>
  );
}

/** A real <dialog>: Escape closes it and focus stays inside. */
export function Sheet({ label, className = '', onClose, children }) {
  const box = useRef();
  useEffect(() => {
    const dialog = box.current;
    dialog.showModal();
    dialog.querySelector('input')?.focus();
    if (!calm()) gsap.fromTo(dialog, { y: 46, opacity: 0 }, { y: 0, opacity: 1, duration: 0.4, ease: 'power3.out', clearProps: 'all' });
    return () => dialog.close();
  }, []);
  return (
    <dialog className={`sheet ${className}`} ref={box} aria-label={label} onCancel={(e) => { e.preventDefault(); onClose(); }} onPointerDown={(e) => e.target === box.current && onClose()}>
      {children}
      <button type="button" className="icon sheet-close" aria-label="Close" onClick={onClose}><X size={20} /></button>
    </dialog>
  );
}

/** Runs something that can fail, and remembers whether it is busy and what went wrong. */
export function useAction() {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const run = async (work) => {
    setBusy(true);
    setError('');
    try {
      return await work();
    } catch (e) {
      setError(e.message);
      return undefined;
    } finally {
      setBusy(false);
    }
  };
  return { busy, error, setError, run };
}
export const readForm = (form) => Object.fromEntries(new FormData(form));
