import { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { RotateCcw, Wrench } from 'lucide-react';
import gsap from 'gsap';
import { calm } from '../lib/calm.js';
import Dial, { turn } from '../ui/Dial.jsx';

/** The needle climbs to 404 and trembles there. */
export default function Lost() {
  const needle = useRef();
  const page = useRef();
  useEffect(() => {
    document.title = 'Page not found: Arihant Auto Mobiles';
    const speed = { v: 0 };
    const digits = page.current.querySelector('.dial-value');
    const paint = () => { needle.current?.setAttribute('transform', `rotate(${turn(speed.v / 450)} 100 100)`); digits.textContent = Math.round(speed.v); };
    const move = gsap.timeline({ onUpdate: paint }).to(speed, { v: 404, duration: calm() ? 0 : 1.7, ease: 'power3.inOut' });
    if (!calm()) move.to(speed, { v: 400, duration: 0.07, repeat: 14, yoyo: true, ease: 'none' }).to(speed, { v: 404, duration: 0.2 });
    return () => move.kill();
  }, []);
  return (
    <main className="lost" ref={page}>
      <Dial needle={needle} marks={['0', '90', '180', '270', '360', '450']} red={0.8} unit="km/h" value="0" />
      <div><h1>Out of bounds</h1><p>You drove off the map at 404 km/h. This page doesn’t exist, or it has moved.</p><p className="row"><Link className="btn big" to="/"><RotateCcw size={19} />Back to the car</Link><Link className="btn ghost big" to="/shop"><Wrench size={19} />To the shop</Link></p></div>
    </main>
  );
}
