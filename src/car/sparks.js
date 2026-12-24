/** A burst of sparks on a canvas: little streaks that fly out, fall, and burn away. */
import { calm } from '../lib/calm.js';

export function sparks(canvas, [x, y], count = 110) {
  if (!canvas || calm()) return;
  const scale = Math.min(2, window.devicePixelRatio);
  const pen = canvas.getContext('2d');
  canvas.width = canvas.clientWidth * scale;
  canvas.height = canvas.clientHeight * scale;
  const power = Math.min(1, canvas.clientWidth / 1100) * 0.5 + 0.5;
  const list = Array.from({ length: count }, () => {
    const angle = Math.random() * Math.PI * 2;
    const speed = (5 + Math.random() * 19) * power;
    return { x, y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed - 4, life: 1, fade: 0.012 + Math.random() * 0.022, width: 1 + Math.random() * 2, hue: 14 + Math.random() * 32 };
  });
  let last = performance.now();
  const draw = (now) => {
    const t = Math.min(2.5, (now - last) / 16.7);
    last = now;
    pen.setTransform(scale, 0, 0, scale, 0, 0);
    pen.clearRect(0, 0, canvas.clientWidth, canvas.clientHeight);
    let alive = false;
    for (const s of list) {
      if (s.life <= 0) continue;
      alive = true;
      s.vx *= 0.965 ** t;
      s.vy = s.vy * 0.965 ** t + 0.42 * t;
      s.x += s.vx * t;
      s.y += s.vy * t;
      s.life -= s.fade * t;
      pen.strokeStyle = `hsl(${s.hue} 100% ${48 + s.life * 34}% / ${Math.max(0, s.life)})`;
      pen.lineWidth = s.width;
      pen.beginPath();
      pen.moveTo(s.x, s.y);
      pen.lineTo(s.x - s.vx * 1.7, s.y - s.vy * 1.7);
      pen.stroke();
    }
    if (alive) requestAnimationFrame(draw);
    else pen.clearRect(0, 0, canvas.clientWidth, canvas.clientHeight);
  };
  requestAnimationFrame(draw);
}
