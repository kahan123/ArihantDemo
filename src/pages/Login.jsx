import { useEffect, useRef, useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { ArrowLeft, Check, Eye, EyeOff, LoaderCircle, Store, UserRound } from 'lucide-react';
import gsap from 'gsap';
import Garage from '../car/Garage.jsx';
import { api } from '../lib/api.js';
import { calm } from '../lib/calm.js';
import { useShop } from '../state.jsx';
import { useAction } from '../ui/bits.jsx';
import '../login.css';

const homeOf = (user) => (user.role === 'owner' ? '/admin' : '/account');
const LONG = 8;
const isEmail = (s) => /^\S+@\S+\.\S+$/.test(s.trim());

/** Signing in. The car starts in pieces, and every field you get right brings it closer to whole. */
export default function Login() {
  const { me, enter } = useShop();
  const go = useNavigate();
  const from = useLocation().state?.from;
  const [isNew, setIsNew] = useState(false);
  const [show, setShow] = useState(false);
  const [caps, setCaps] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [busy, setBusy] = useState(''); // which button was pressed
  const { error, setError, run } = useAction();
  const garage = useRef();
  const door = useRef();

  const right = { name: form.name.trim().length > 1, email: isEmail(form.email), password: isNew ? form.password.length >= LONG : form.password.length > 0 };
  const asked = isNew ? ['name', 'email', 'password'] : ['email', 'password'];
  const built = asked.filter((f) => right[f]).length / asked.length;
  const short = LONG - form.password.length;

  useEffect(() => { document.title = `${isNew ? 'New account' : 'Sign in'}: Arihant Auto Mobiles`; }, [isNew]);
  if (me && !busy) return <Navigate to={from || homeOf(me)} replace />;

  const ignite = async (which, work) => {
    setBusy(which);
    document.activeElement?.blur();
    const stop = garage.current.crank();
    const least = new Promise((r) => { setTimeout(r, calm() ? 0 : 500); });
    const session = await run(async () => { const s = await work(); await least; return s; });
    stop();
    if (!session) {
      garage.current.stall();
      setBusy('');
      if (!calm()) gsap.fromTo(door.current, { x: 0 }, { keyframes: { x: [0, -9, 8, -5, 3, 0] }, duration: 0.42, ease: 'none', clearProps: 'x' });
      if (which === 'form') { const box = door.current.querySelector('[name=password]'); box.focus(); box.select(); }
      return;
    }
    await garage.current.leave();
    const user = enter(session);
    go(from || homeOf(user), { replace: true });
  };
  const submit = (e) => {
    e.preventDefault();
    const { name, email, password } = form;
    ignite('form', () => api('POST', isNew ? '/auth/signup' : '/auth/login', isNew ? { name, email, password } : { email, password }));
  };
  const swap = (to) => { setIsNew(to); setError(''); };
  const input = (name) => ({ name, id: `in-${name}`, value: form[name], required: true, readOnly: !!busy, onChange: (e) => { setForm({ ...form, [name]: e.target.value }); setError(''); } });
  const tick = (name) => <i className={`tick${right[name] ? ' on' : ''}`} aria-hidden="true"><Check size={15} strokeWidth={3} /></i>;

  return (
    <main className={`garage${isNew ? ' new' : ''}`}>
      <Garage ref={garage} built={built} />
      <Link to="/" className="garage-back"><ArrowLeft size={19} />Shop</Link>
      <section className="door" ref={door}>
        <img className="door-logo" src="/img/logo.webp" alt="Arihant Auto Mobiles" width="92" height="90" />
        <div className="tabs" role="group" aria-label="Sign in or make an account">
          <i aria-hidden="true" />
          <button type="button" aria-pressed={!isNew} disabled={!!busy} onClick={() => swap(false)}>Sign in</button>
          <button type="button" aria-pressed={isNew} disabled={!!busy} onClick={() => swap(true)}>New account</button>
        </div>
        <header><h1>{isNew ? 'Make your account' : 'Welcome back'}</h1><p>{isNew ? 'Your orders, sizes and lists, on every device.' : 'Your orders and lists are where you left them.'}</p></header>
        <form onSubmit={submit} onKeyUp={(e) => setCaps(!!e.getModifierState?.('CapsLock'))}>
          {isNew && <div className="line"><label htmlFor="in-name">Your name</label><span><input {...input('name')} autoComplete="name" maxLength={80} enterKeyHint="next" />{tick('name')}</span></div>}
          <div className="line"><label htmlFor="in-email">Email</label><span><input {...input('email')} type="email" inputMode="email" autoComplete="email" autoCapitalize="none" spellCheck="false" enterKeyHint="next" />{tick('email')}</span></div>
          <div className="line">
            <label htmlFor="in-password">Password<small aria-live="polite">{caps ? 'Caps Lock is on' : isNew && form.password && short > 0 ? `${short} more ${short === 1 ? 'character' : 'characters'}` : isNew && !form.password ? `${LONG} characters or more` : ''}</small></label>
            <span><input {...input('password')} type={show ? 'text' : 'password'} autoComplete={isNew ? 'new-password' : 'current-password'} minLength={isNew ? LONG : undefined} enterKeyHint="go" /><button type="button" aria-label={show ? 'Hide password' : 'Show password'} aria-pressed={show} onClick={() => setShow(!show)}>{show ? <EyeOff size={20} /> : <Eye size={20} />}</button></span>
          </div>
          {error && <p className="error" role="alert">{error}</p>}
          <button type="submit" className="btn big wide" disabled={!!busy}>{busy === 'form' ? <><LoaderCircle className="turning" size={20} />One moment</> : isNew ? 'Create account' : 'Sign in'}</button>
        </form>
        <div className="guest">
          <p>Just looking? No account needed.</p>
          <button type="button" disabled={!!busy} onClick={() => ignite('buyer', () => api('POST', '/auth/demo', { role: 'buyer' }))}><UserRound size={20} /><span><b>Customer</b>Order something</span></button>
          <button type="button" disabled={!!busy} onClick={() => ignite('owner', () => api('POST', '/auth/demo', { role: 'owner' }))}><Store size={20} /><span><b>Shop owner</b>See the orders</span></button>
        </div>
      </section>
    </main>
  );
}
