/** A round instrument. Whoever holds `needle` turns it, in degrees from -130 to 130. */
const point = (angle, r) => {
  const a = ((angle - 90) * Math.PI) / 180;
  return [100 + r * Math.cos(a), 100 + r * Math.sin(a)];
};
const arc = (from, to, r) => {
  const [x, y] = point(from, r);
  const [u, v] = point(to, r);
  return `M${x} ${y}A${r} ${r} 0 ${to - from > 180 ? 1 : 0} 1 ${u} ${v}`;
};
export const turn = (part) => -130 + 260 * Math.min(1.03, Math.max(0, part));

export default function Dial({ needle, marks, red = 0.75, value, unit, minor = 5 }) {
  const n = marks.length - 1;
  return (
    <svg className="dial" viewBox="0 0 200 200" aria-hidden="true">
      <defs><radialGradient id="face" cy=".35"><stop offset="0" stopColor="#1c2940" /><stop offset="1" stopColor="#070a12" /></radialGradient><linearGradient id="bezel" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#64748b" /><stop offset=".5" stopColor="#1e293b" /><stop offset="1" stopColor="#475569" /></linearGradient></defs>
      <circle cx="100" cy="100" r="98" fill="url(#bezel)" /><circle cx="100" cy="100" r="91" fill="url(#face)" />
      <path d={arc(turn(red), 130, 83)} stroke="#f97316" strokeWidth="6" fill="none" />
      {Array.from({ length: n * minor + 1 }, (_, i) => {
        const a = turn(i / (n * minor));
        const big = i % minor === 0;
        const [x, y] = point(a, 87);
        const [u, v] = point(a, big ? 74 : 80);
        return <path key={i} d={`M${x} ${y}L${u} ${v}`} stroke={i / (n * minor) >= red ? '#fb923c' : '#cbd5e1'} strokeWidth={big ? 2.6 : 1.1} />;
      })}
      {marks.map((m, i) => {
        const [x, y] = point(turn(i / n), 61);
        return <text key={m} x={x} y={y + 5} textAnchor="middle" fontSize="13" fontWeight="650" fill={i / n >= red ? '#fb923c' : '#e2e8f0'}>{m}</text>;
      })}
      <text className="dial-value" x="100" y="146" textAnchor="middle" fontSize="19" fontWeight="700" fill="#fff">{value}</text><text x="100" y="161" textAnchor="middle" fontSize="9" fill="#94a3b8">{unit}</text>
      <g ref={needle} transform="rotate(-130 100 100)"><path d="M97 120 98.800 24h2.400L103 120z" fill="#ef4444" /></g>
      <circle cx="100" cy="100" r="10" fill="url(#bezel)" stroke="#0b0f19" strokeWidth="2" />
    </svg>
  );
}
