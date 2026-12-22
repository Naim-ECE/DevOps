'use client';
import { useEffect, useState } from 'react';

// Splash screen with the Solo Squad emblem. It is in the server HTML, so it shows before any JavaScript runs.
export default function Loader() {
  const [leaving, setLeaving] = useState(false);
  const [gone, setGone] = useState(false);

  useEffect(() => {
    const root = document.documentElement;
    if (root.dataset.loaded === '1') { setGone(true); return; }
    const min = root.dataset.lite === '1' ? 1100 : 1700;
    const t0 = performance.now();
    let done = false;
    const finish = () => {
      if (done) return;
      done = true;
      setTimeout(() => {
        setLeaving(true);
        root.dataset.loaded = '1';
        window.dispatchEvent(new Event('ss:loaded'));
        setTimeout(() => setGone(true), 800);
      }, Math.max(0, min - (performance.now() - t0)));
    };
    if (document.readyState === 'complete') finish(); else window.addEventListener('load', finish, { once: true });
    const hard = setTimeout(finish, 6000);
    return () => clearTimeout(hard);
  }, []);

  if (gone) return null;
  return (
    <div className={`loader${leaving ? ' out' : ''}`} role="status" aria-label="Loading Solo Squad">
      <div className="loader-glow" />
      <div className="loader-inner">
        <div className="loader-logo">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/logo/emblem-512.webp" alt="Solo Squad" width="512" height="343" fetchPriority="high" />
          <i className="shine" />
        </div>
        <div className="loader-bar"><i /></div>
        <div className="loader-txt">Loading the squad</div>
      </div>
    </div>
  );
}
