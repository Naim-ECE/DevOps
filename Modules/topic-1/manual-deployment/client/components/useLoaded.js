'use client';
import { useEffect, useState } from 'react';

// true once the loading screen has finished (or immediately on client-side navigation)
export function useLoaded() {
  const [ok, setOk] = useState(false);
  useEffect(() => {
    if (document.documentElement.dataset.loaded === '1') { setOk(true); return; }
    const f = () => setOk(true);
    window.addEventListener('ss:loaded', f);
    return () => window.removeEventListener('ss:loaded', f);
  }, []);
  return ok;
}
