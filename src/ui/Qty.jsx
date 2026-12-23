import { useState } from 'react';
import { Minus, Plus } from 'lucide-react';
export default function Qty({ value, onChange, label, min = 1 }) {
  const [text, setText] = useState(null), done = () => { if (text !== null) { onChange(Math.max(min, parseInt(text, 10) || min)); setText(null); } };
  return <div className="qty"><button type="button" aria-label="One less" disabled={value <= min} onClick={() => onChange(value - 1)}><Minus size={15} /></button><input inputMode="numeric" aria-label={label} value={text ?? value} onChange={(e) => setText(e.target.value.replace(/\D/g, '').slice(0, 5))} onBlur={done} onKeyDown={(e) => e.key === 'Enter' && (done(), e.currentTarget.blur())} /><button type="button" aria-label="One more" onClick={() => onChange(value + 1)}><Plus size={15} /></button></div>;
}
