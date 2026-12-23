/** A round instrument. The needle is moved by whoever holds the ref, in degrees. */
const at = (a, r) => { const t = ((a - 90) * Math.PI) / 180; return [100 + r * Math.cos(t), 100 + r * Math.sin(t)]; };
const arc = (a, b, r) => { const [x, y] = at(a, r), [u, v] = at(b, r); return `M${x} ${y}A${r} ${r} 0 ${b - a > 180 ? 1 : 0} 1 ${u} ${v}`; };
export default function Gauge({ needle, marks, red = 0.8, children, minor = 5 }) {
  const n = marks.length - 1;
  return (
    <svg className="gauge" viewBox="0 0 200 200" aria-hidden="true">
      <circle cx="100" cy="100" r="98" className="g-rim" /><circle cx="100" cy="100" r="91" className="g-face" /><path d={arc(-130 + 260 * red, 130, 82)} className="g-red" />
      {Array.from({ length: n * minor + 1 }, (_, i) => { const a = -130 + (260 * i) / (n * minor), big = i % minor === 0, [x, y] = at(a, 86), [u, v] = at(a, big ? 74 : 80); return <path key={i} d={`M${x} ${y}L${u} ${v}`} className={big ? 'g-big' : 'g-tick'} />; })}
      {marks.map((m, i) => { const [x, y] = at(-130 + (260 * i) / n, 61); return <text key={i} x={x} y={y + 5}>{m}</text>; })}
      <g ref={needle} transform="rotate(-130 100 100)"><path d="M97.500 118 99 24h2l1.500 94z" className="g-needle" /></g><circle cx="100" cy="100" r="9" className="g-hub" />{children}
    </svg>
  );
}
