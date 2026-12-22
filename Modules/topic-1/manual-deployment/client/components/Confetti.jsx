'use client';
import { useMemo } from 'react';

const COLORS = ['#ff2e93', '#ffd166', '#19e3d1', '#8f3bff', '#3dff9a', '#ff8a3d'];
// Lightweight DOM confetti: a fixed number of elements animated with transform and opacity only.
export default function Confetti({ n = 28, big = false }) {
  const bits = useMemo(() => Array.from({ length: n }, (_, i) => {
    const a = Math.random() * Math.PI * 2, d = (big ? 220 : 130) + Math.random() * (big ? 240 : 150);
    return { x: Math.cos(a) * d, y: Math.sin(a) * d - 90, r: Math.random() * 720 - 360, c: COLORS[i % 6], w: 6 + Math.random() * 6, dl: Math.random() * 0.15 };
  }), [n, big]);
  return (
    <div className="confetti" aria-hidden="true">
      {bits.map((b, i) => <i key={i} style={{ '--x': `${b.x}px`, '--y': `${b.y}px`, '--r': `${b.r}deg`, background: b.c, width: b.w, height: b.w * 1.6, animationDelay: `${b.dl}s` }} />)}
    </div>
  );
}
