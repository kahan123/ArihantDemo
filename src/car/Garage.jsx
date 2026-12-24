/**
 * The scene beside the sign-in form: the same 46 pieces as on the front page, but going the other way.
 * `built` runs from 0 (in pieces) to 1 (a whole car). A right answer drives the car out, a wrong one shakes it loose again.
 */
import { useEffect, useImperativeHandle, useLayoutEffect, useRef } from 'react';
import gsap from 'gsap';
import data from '../data/car.json';
import { calm } from '../lib/calm.js';

const FAR = 0.92;
const pieces = new Map(data.pieces.map((p) => [p.name, p]));

export default function Garage({ ref, built }) {
  const scene = useRef();
  const car = useRef();
  const join = useRef();

  useLayoutEffect(() => {
    const context = gsap.context((self) => {
      const at = (el) => pieces.get(el.dataset.name);
      join.current = gsap.timeline({ paused: true }).fromTo(self.selector('.piece'), {
        xPercent: (i, el) => (at(el).dx / at(el).w) * 100 * FAR,
        yPercent: (i, el) => (at(el).dy / at(el).h) * 100 * FAR,
        scale: (i, el) => at(el).s,
        rotation: (i, el) => (/wheel|badge|fan/.test(el.dataset.name) ? 24 : 0),
      }, { xPercent: 0, yPercent: 0, scale: 1, rotation: 0, duration: 1, ease: 'power2.inOut', stagger: { amount: 0.5, from: 'end' } });
      join.current.progress(0.001).progress(0);
      if (!calm()) gsap.from(car.current, { autoAlpha: 0, scale: 0.9, duration: 0.9, ease: 'power3.out' });
    }, scene);
    return () => context.revert();
  }, []);

  useEffect(() => {
    const lights = scene.current.querySelectorAll('.headlight');
    const move = gsap.timeline().to(join.current, { progress: built, duration: calm() ? 0 : 0.95, ease: 'power3.inOut' });
    if (built === 1) move.to(lights, { autoAlpha: 1, duration: 0.07, repeat: calm() ? 0 : 4, yoyo: true }, '-=0.1');
    else gsap.set(lights, { autoAlpha: 0 });
    return () => move.kill();
  }, [built]);

  useImperativeHandle(ref, () => ({
    /** The engine turns over while the server thinks. Gives back a way to stop it. */
    crank() {
      gsap.to(join.current, { progress: 1, duration: calm() ? 0 : 0.45, ease: 'power3.in', overwrite: true });
      if (calm()) return () => {};
      const shake = gsap.to(car.current, { x: 3, y: -2, duration: 0.045, repeat: -1, yoyo: true, ease: 'none' });
      return () => { shake.kill(); gsap.set(car.current, { x: 0, y: 0 }); };
    },
    /** Lights on, and out of the garage. */
    async leave() {
      if (calm()) return;
      const q = gsap.utils.selector(scene);
      await gsap.timeline()
        .set(q('.headlight'), { autoAlpha: 1 })
        .to(car.current, { x: 26, rotation: -1.4, duration: 0.2, ease: 'power2.out' })
        .to(car.current, { x: -scene.current.offsetWidth * 1.25, rotation: 1.2, duration: 0.5, ease: 'power3.in' })
        .fromTo(q('.streaks i'), { scaleX: 0, autoAlpha: 0.8 }, { scaleX: 1, autoAlpha: 0, duration: 0.45, stagger: 0.04, ease: 'power2.out' }, '-=0.4');
    },
    /** Something was wrong: a jolt, and a few pieces come loose. */
    stall() {
      gsap.set(scene.current.querySelectorAll('.headlight'), { autoAlpha: 0 });
      gsap.to(join.current, { progress: built * 0.72, duration: calm() ? 0 : 0.7, ease: 'back.out(2.2)', overwrite: true });
    },
  }), [built]);

  return (
    <div className="scene" ref={scene} aria-hidden="true" style={{ '--built': built }}>
      <i className="lamp left" /><i className="lamp right" /><i className="floor" />
      <div className="streaks"><i /><i /><i /><i /><i /></div>
      <div className="scene-car" ref={car} style={{ aspectRatio: 1 / data.ratio }}>
        <i className="car-shadow" />
        {data.pieces.map((p) => <img key={p.name} className="piece" data-name={p.name} src={`/car/${p.name}.webp`} alt="" decoding="async" style={{ left: `${p.x * 100}%`, top: `${p.y * 100}%`, width: `${p.w * 100}%` }} />)}
        <i className="headlight" style={{ left: '27%', top: '74%' }} /><i className="headlight" style={{ left: '6%', top: '58%' }} />
      </div>
    </div>
  );
}
