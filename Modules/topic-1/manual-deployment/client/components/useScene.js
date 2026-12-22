'use client';
import { useEffect, useRef } from 'react';

// Whichever section crosses the middle of the screen picks the background scene.
export function useScene(name) {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => { if (e.isIntersecting) document.documentElement.dataset.scene = name; }),
      { rootMargin: '-50% 0px -50% 0px' }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [name]);
  return ref;
}
