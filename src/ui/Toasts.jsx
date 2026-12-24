import { X } from 'lucide-react';
import { useShop } from '../state.jsx';

export default function Toasts() {
  const { toasts, dismiss } = useShop();
  return (
    <div className="toasts" role="status" aria-live="polite">
      {toasts.map((t) => <div key={t.id} className={`toast ${t.tone || ''}`}><span>{t.text}</span>{t.undo && <button type="button" className="link" onClick={() => { t.undo(); dismiss(t.id); }}>Undo</button>}<button type="button" aria-label="Dismiss" onClick={() => dismiss(t.id)}><X size={16} /></button></div>)}
    </div>
  );
}
