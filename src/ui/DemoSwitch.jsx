import { useNavigate } from 'react-router-dom';
import { ArrowLeftRight } from 'lucide-react';
import { api } from '../lib/api.js';
import { useShop } from '../state.jsx';
import { useAction } from './bits.jsx';

/** In the demo you can stand on both sides of the counter. */
export default function DemoSwitch() {
  const { me, enter } = useShop();
  const go = useNavigate();
  const { busy, run } = useAction();
  if (!me?.is_demo) return null;
  const toOwner = me.role === 'buyer';
  return (
    <p className="demo"><span>This is a demo shop of your own. {toOwner ? 'See your order arrive on the other side of the counter.' : 'Order something yourself, then come back and pack it.'}</span>
      <button type="button" className="btn small" disabled={busy} onClick={() => run(async () => { enter(await api('POST', '/auth/switch')); go(toOwner ? '/admin' : '/shop'); })}><ArrowLeftRight size={16} />{toOwner ? 'Be the owner' : 'Be a customer'}</button></p>
  );
}
