'use client';
import { useEffect, useRef } from 'react';
import { play } from './sound';

/* Interactive night sky on one canvas.
   Performance: fixed pools (no allocation per frame), DPR capped, ~10 fps when idle, nothing redrawn while the page
   scrolls, paused when the tab is hidden, static when the user prefers reduced motion. */
export default function Starfield() {
  const ref = useRef(null);
  useEffect(() => {
    const cv = ref.current, ctx = cv.getContext('2d');
    const lite = document.documentElement.dataset.lite === '1';
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const DPR = Math.min(window.devicePixelRatio || 1, lite ? 1 : 1.5);
    const N = lite ? 70 : 140, PN = lite ? 60 : 110, RN = 4, MN = 3;
    const F = (n) => new Float32Array(n);
    const nx = F(N), ny = F(N), rr = F(N), base = F(N), ph = F(N), sp = F(N), dp = F(N), flash = F(N), fire = F(N), dist = F(N);
    const tint = new Uint8Array(N), near = new Int16Array(7);
    for (let i = 0; i < N; i++) {
      const big = Math.random() < .12;
      nx[i] = Math.random(); ny[i] = Math.random(); rr[i] = big ? 1.5 + Math.random() * .8 : .5 + Math.random() * .9;
      base[i] = .35 + Math.random() * .45; ph[i] = Math.random() * 6.28; sp[i] = .6 + Math.random() * 1.8; dp[i] = .2 + Math.random() * .8;
      tint[i] = Math.random() < .18 ? 1 : Math.random() < .12 ? 2 : 0;
    }
    const TINT = ['#ffffff', '#bcd4ff', '#ffe2b5'], PCOL = ['#ffd166', '#ff8ac0', '#7ff3e6', '#ffffff'];
    const px = F(PN), py = F(PN), pvx = F(PN), pvy = F(PN), pl = F(PN), pc = new Uint8Array(PN);
    const rx = F(RN), ry = F(RN), rt = F(RN);
    const mx = F(MN), my = F(MN), mvx = F(MN), mvy = F(MN), ml = F(MN);
    const ptr = { x: -999, y: -999, on: false, t: 0 };
    let W = 0, H = 0, raf = 0, last = 0, lastScroll = 0, prevT = 0, nextMeteor = performance.now() + 3000, lastSY = window.scrollY, lastSYT = performance.now(), running = false, busy = false;
    const IDLE = lite ? 100 : 80;

    const size = () => {
      const w = window.innerWidth, h = window.innerHeight;
      if (Math.abs(w - W) < 2 && h < H + 150 && H) return; // ignore small mobile address-bar resizes
      W = w; H = Math.max(h, H);
      cv.width = Math.round(W * DPR); cv.height = Math.round(H * DPR);
      if (reduce) draw(performance.now());
    };
    const burst = (x, y, t) => {
      let k = lite ? 10 : 18;
      for (let i = 0; i < PN && k > 0; i++) if (pl[i] <= 0) {
        const a = Math.random() * 6.283, v = 50 + Math.random() * 190;
        px[i] = x; py[i] = y; pvx[i] = Math.cos(a) * v; pvy[i] = Math.sin(a) * v - 40; pl[i] = 1; pc[i] = (Math.random() * 4) | 0; k--;
      }
      for (let i = 0; i < RN; i++) if (rt[i] === 0) { rx[i] = x; ry[i] = y; rt[i] = t; break; }
      for (let i = 0; i < N; i++) { // stars light up in a wave rolling out from the click
        const d = Math.hypot(nx[i] * W - x, ny[i] * H - y);
        if (d < 280) fire[i] = t + d * 2.2;
      }
    };
    const spawnMeteor = () => {
      for (let i = 0; i < MN; i++) if (ml[i] <= 0) {
        const fromLeft = Math.random() < .5;
        mx[i] = fromLeft ? -40 : W + 40; my[i] = Math.random() * H * .5; mvx[i] = (fromLeft ? 1 : -1) * (420 + Math.random() * 260); mvy[i] = 160 + Math.random() * 160; ml[i] = 1; busy = true; return;
      }
    };

    function draw(t) {
      const dt = Math.min(.05, (t - prevT) / 1000 || .016); prevT = t;
      ctx.setTransform(DPR, 0, 0, DPR, 0, 0); ctx.clearRect(0, 0, W, H);
      const R = 140, R2 = R * R, ox = ptr.on ? (ptr.x - W / 2) * -.012 : 0;
      let nn = 0, b = ptr.on;
      for (let i = 0; i < N; i++) {
        const x = nx[i] * W + ox * dp[i] * 4, y = ny[i] * H;
        let r = rr[i], a = base[i] + Math.sin(t * .001 * sp[i] + ph[i]) * .25;
        if (fire[i] && t >= fire[i]) { flash[i] = 1; fire[i] = 0; }
        if (flash[i] > .02) { a += flash[i] * .7; r *= 1 + flash[i] * .9; flash[i] *= .94; b = true; } else flash[i] = 0;
        if (ptr.on) {
          const dx = x - ptr.x, dy = y - ptr.y, d2 = dx * dx + dy * dy;
          if (d2 < R2) { const k = 1 - d2 / R2; a += k * .7; r *= 1 + k * .8; if (nn < 6) { near[nn++] = i; dist[i] = d2; } }
        }
        ctx.globalAlpha = a > 1 ? 1 : a < 0 ? 0 : a; ctx.fillStyle = TINT[tint[i]];
        if (r < 1.2) ctx.fillRect(x - r, y - r, r * 2, r * 2); else { ctx.beginPath(); ctx.arc(x, y, r, 0, 6.2832); ctx.fill(); }
        if (flash[i] > .3) { ctx.globalAlpha = flash[i] * .25; ctx.beginPath(); ctx.arc(x, y, r * 4, 0, 6.2832); ctx.fill(); }
      }
      if (ptr.on) { // constellation: lines from the pointer to the nearest stars, plus a faint halo
        ctx.globalAlpha = .05; ctx.fillStyle = '#9fc4ff'; ctx.beginPath(); ctx.arc(ptr.x, ptr.y, 70, 0, 6.2832); ctx.fill();
        ctx.globalAlpha = .35; ctx.strokeStyle = '#a8c8ff'; ctx.lineWidth = 1; ctx.beginPath();
        for (let k = 0; k < nn; k++) {
          const i = near[k], x = nx[i] * W + ox * dp[i] * 4, y = ny[i] * H;
          ctx.moveTo(ptr.x, ptr.y); ctx.lineTo(x, y);
          if (k) { const j = near[k - 1]; ctx.moveTo(nx[j] * W + ox * dp[j] * 4, ny[j] * H); ctx.lineTo(x, y); }
        }
        ctx.stroke();
      }
      for (let i = 0; i < RN; i++) if (rt[i]) { // click ripple
        const age = Math.max(0, t - rt[i]), rad = age * .22;
        if (rad > 120) { rt[i] = 0; continue; }
        b = true; ctx.globalAlpha = Math.max(0, (1 - rad / 120) * .6); ctx.strokeStyle = '#b4dcff'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(rx[i], ry[i], rad, 0, 6.2832); ctx.stroke();
      }
      for (let i = 0; i < PN; i++) if (pl[i] > 0) { // sparkles
        b = true; pvx[i] *= .985; pvy[i] = pvy[i] * .985 + 70 * dt; px[i] += pvx[i] * dt; py[i] += pvy[i] * dt; pl[i] -= dt * 1.3;
        ctx.globalAlpha = pl[i] > 0 ? pl[i] : 0; ctx.fillStyle = PCOL[pc[i]]; ctx.fillRect(px[i] - 1.5, py[i] - 1.5, 3, 3);
      }
      for (let i = 0; i < MN; i++) if (ml[i] > 0) { // meteors
        b = true; mx[i] += mvx[i] * dt; my[i] += mvy[i] * dt; ml[i] -= dt / 1.4;
        const tx = mx[i] - mvx[i] * .16, ty = my[i] - mvy[i] * .16;
        ctx.globalAlpha = Math.min(1, ml[i] * 2) * .18; ctx.strokeStyle = '#9fc4ff'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(tx, ty); ctx.lineTo(mx[i], my[i]); ctx.stroke();
        ctx.globalAlpha = Math.min(1, ml[i] * 2); ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(tx, ty); ctx.lineTo(mx[i], my[i]); ctx.stroke();
      }
      ctx.globalAlpha = 1;
      if (ptr.on && t - ptr.t > 2500) ptr.on = false;
      if (t > nextMeteor) { spawnMeteor(); nextMeteor = t + (lite ? 9000 : 6000) + Math.random() * 6000; }
      return b;
    }

    const frame = (t) => {
      raf = requestAnimationFrame(frame);
      // idle: ~10-12 fps; while the page is scrolling nothing is redrawn at all (unless a meteor, sparkle or hover effect is active)
      if (!busy && (t - last < IDLE || performance.now() - lastScroll < 140)) return;
      last = t;
      const t0 = window.__ssDebug ? performance.now() : 0;
      busy = draw(t);
      if (t0) { const p = (window.__ssPerf ||= { n: 0, sum: 0, max: 0 }); const d = performance.now() - t0; p.n++; p.sum += d; if (d > p.max) p.max = d; }
    };
    const start = () => { if (running || reduce) return; running = true; prevT = performance.now(); raf = requestAnimationFrame(frame); };
    const stop = () => { running = false; cancelAnimationFrame(raf); };

    const onMove = (e) => { ptr.x = e.clientX; ptr.y = e.clientY; ptr.on = true; ptr.t = performance.now(); busy = true; };
    const onDown = (e) => {
      ptr.x = e.clientX; ptr.y = e.clientY; ptr.t = performance.now();
      if (!reduce) { burst(e.clientX, e.clientY, ptr.t); busy = true; if (!(e.target.closest && e.target.closest('button,a,input,textarea'))) play('sparkle'); }
    };
    const onUp = (e) => { if (e.pointerType === 'touch') setTimeout(() => { ptr.on = false; }, 700); };
    const onLeave = (e) => { if (!e.relatedTarget) ptr.on = false; };
    const onScroll = () => {
      const now = performance.now(); lastScroll = now;
      const v = Math.abs(window.scrollY - lastSY) / Math.max(1, now - lastSYT);
      lastSY = window.scrollY; lastSYT = now;
      if (v > 2.6 && now > nextMeteor - 4000 && !reduce) { spawnMeteor(); nextMeteor = now + 2500; }
    };
    const onVis = () => (document.hidden ? stop() : start());
    let rz; const onResize = () => { clearTimeout(rz); rz = setTimeout(size, 150); };

    size(); start();
    if (!reduce) {
      window.addEventListener('pointermove', onMove, { passive: true });
      window.addEventListener('pointerdown', onDown, { passive: true });
      window.addEventListener('pointerup', onUp, { passive: true });
      document.addEventListener('mouseout', onLeave);
      window.addEventListener('scroll', onScroll, { passive: true });
    }
    window.addEventListener('resize', onResize);
    document.addEventListener('visibilitychange', onVis);
    return () => {
      stop(); clearTimeout(rz);
      window.removeEventListener('pointermove', onMove); window.removeEventListener('pointerdown', onDown); window.removeEventListener('pointerup', onUp);
      document.removeEventListener('mouseout', onLeave); window.removeEventListener('scroll', onScroll); window.removeEventListener('resize', onResize); document.removeEventListener('visibilitychange', onVis);
    };
  }, []);
  return <canvas ref={ref} className="starfield" aria-hidden="true" />;
}
