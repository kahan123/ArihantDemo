import { useEffect, useRef, useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { ArrowLeft, Eye, EyeOff, Lock, Mail, Power, Store, User, UserRound } from 'lucide-react';
import gsap from 'gsap';
import { api } from '../lib/api.js';
import { calm } from '../lib/calm.js';
import { useShop } from '../state.jsx';
import { readForm, useAction } from '../ui/bits.jsx';
import Dial, { turn } from '../ui/Dial.jsx';
import { PORTFOLIO } from '../ui/Footer.jsx';

const homeOf = (user) => (user.role === 'owner' ? '/admin' : '/account');

/** The cockpit. The rev counter follows your typing, the lights show what is filled in, and the button starts the engine. */
export default function Login() {
  const { me, enter } = useShop();
  const go = useNavigate();
  const from = useLocation().state?.from;
  const [isNew, setIsNew] = useState(false);
  const [show, setShow] = useState(false);
  const [filled, setFilled] = useState({ name: '', email: '', password: '' });
  const [starting, setStarting] = useState(false);
  const { error, setError, run } = useAction();
  const rpm = useRef();
  const boost = useRef();
  const now = useRef({ rpm: 0, boost: 0 });
  const cabin = useRef();

  const paint = () => {
    rpm.current?.setAttribute('transform', `rotate(${turn(now.current.rpm / 8000)} 100 100)`);
    boost.current?.setAttribute('transform', `rotate(${turn(now.current.boost / 30)} 100 100)`);
    const digits = cabin.current?.querySelectorAll('.dial-value');
    if (digits?.length) { digits[0].textContent = Math.round(now.current.rpm / 10) * 10; digits[1].textContent = Math.round(now.current.boost); }
  };
  useEffect(() => { document.title = `${isNew ? 'New account' : 'Sign in'}: Arihant Auto Mobiles`; }, [isNew]);
  // Every key press gives a little throttle; the engine settles back to where the form is.
  useEffect(() => {
    if (starting) return undefined;
    const done = [filled.email.includes('@'), filled.password.length >= 8, !isNew || filled.name].filter(Boolean).length;
    const idle = (isNew ? 2600 : 900) + done * 700;
    const move = gsap.timeline({ onUpdate: paint })
      .to(now.current, { rpm: idle + 900, boost: 6 + done * 7, duration: calm() ? 0 : 0.18, ease: 'power2.out' })
      .to(now.current, { rpm: idle, boost: 2 + done * 6, duration: calm() ? 0 : 0.8, ease: 'power2.out' });
    return () => move.kill();
  }, [filled, isNew, starting]);

  if (me && !starting) return <Navigate to={from || homeOf(me)} replace />;

  /** Cranks while the server answers. Right: it fires up and drives in. Wrong: it stalls. */
  const ignite = async (work) => {
    setStarting(true);
    setError('');
    const crank = gsap.timeline({ repeat: -1, onUpdate: paint }).to(now.current, { rpm: 420, duration: 0.12 }).to(now.current, { rpm: 1500, duration: 0.1 });
    const shake = calm() ? null : gsap.to(cabin.current, { x: 2, y: -1, duration: 0.045, repeat: -1, yoyo: true });
    const least = new Promise((r) => { setTimeout(r, calm() ? 0 : 650); });
    const session = await run(async () => { const s = await work(); await least; return s; });
    crank.kill();
    shake?.kill();
    gsap.set(cabin.current, { x: 0, y: 0 });
    if (!session) {
      gsap.to(now.current, { rpm: 0, boost: 0, duration: 0.7, ease: 'power3.in', onUpdate: paint, onComplete: () => setStarting(false) });
      return;
    }
    if (!calm()) {
      await gsap.timeline({ onUpdate: paint }).to(now.current, { rpm: 7900, boost: 29, duration: 0.55, ease: 'power3.in' }).to(cabin.current, { scale: 1.5, autoAlpha: 0, duration: 0.4, ease: 'power3.in' }, 0.4);
    }
    const user = enter(session);
    go(from || homeOf(user), { replace: true });
  };
  const submit = (e) => {
    e.preventDefault();
    const form = readForm(e.currentTarget);
    ignite(() => api('POST', isNew ? '/auth/signup' : '/auth/login', form));
  };
  const field = (name, label, Icon, more) => (
    <label className="dash-field"><span>{label}</span><span className="dash-input"><Icon size={18} /><input name={name} value={filled[name]} onChange={(e) => setFilled({ ...filled, [name]: e.target.value })} required {...more} />{name === 'password' && <button type="button" aria-label={show ? 'Hide password' : 'Show password'} onClick={() => setShow(!show)}>{show ? <EyeOff size={18} /> : <Eye size={18} />}</button>}</span></label>
  );
  const lamp = (on, name) => <li className={on ? 'on' : ''}><i />{name}</li>;
  return (
    <main className="cockpit">
      <Link to="/" className="cockpit-back"><ArrowLeft size={18} />Back to the shop</Link>
      <div className="cabin" ref={cabin}>
        <section className="cluster" aria-hidden="true">
          <img src="/img/logo.webp" alt="" width="92" height="90" />
          <div className="dials"><Dial needle={rpm} marks={['0', '1', '2', '3', '4', '5', '6', '7', '8']} unit="rpm" value="0" /><Dial needle={boost} marks={['0', '10', '20', '30']} unit="psi boost" value="0" red={0.8} /></div>
          <ul className="lamps">{lamp(filled.email.includes('@'), 'Email')}{lamp(filled.password.length >= 8, 'Password')}{lamp(isNew, 'Sport mode')}</ul>
        </section>
        <section className="console">
          <div className={`shifter${isNew ? ' sport' : ''}`} role="group" aria-label="Sign in or make an account"><i /><button type="button" aria-pressed={!isNew} onClick={() => { setIsNew(false); setError(''); }}><b>D</b>Sign in</button><button type="button" aria-pressed={isNew} onClick={() => { setIsNew(true); setError(''); }}><b>S</b>New account</button></div>
          <h1>{isNew ? 'Build your garage' : 'Start the engine'}</h1>
          <form onSubmit={submit}>
            {isNew && field('name', 'Your name', User, { autoComplete: 'name', maxLength: 80 })}
            {field('email', 'Email', Mail, { type: 'email', autoComplete: 'email' })}
            {field('password', isNew ? 'Password, 8 characters or more' : 'Password', Lock, { type: show ? 'text' : 'password', autoComplete: isNew ? 'new-password' : 'current-password', minLength: isNew ? 8 : undefined })}
            {error && <p className="error" role="alert">{error}</p>}
            <button type="submit" className={`start${starting ? ' on' : ''}`} disabled={starting}><Power size={26} /><span>{starting ? 'Starting' : 'Engine start'}</span></button>
          </form>
          <div className="demo-doors"><p>Just looking? Take a demo shop for a drive.</p><div><button type="button" className="btn ghost" disabled={starting} onClick={() => ignite(() => api('POST', '/auth/demo', { role: 'buyer' }))}><UserRound size={18} />As a customer</button><button type="button" className="btn ghost" disabled={starting} onClick={() => ignite(() => api('POST', '/auth/demo', { role: 'owner' }))}><Store size={18} />As the owner</button></div></div>
        </section>
      </div>
      <p className="cockpit-by">Built by <a href={PORTFOLIO} target="_blank" rel="noreferrer">Kahan Sanghani</a></p>
    </main>
  );
}
