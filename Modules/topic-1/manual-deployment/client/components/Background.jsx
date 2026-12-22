'use client';
import { useEffect } from 'react';
import { usePathname } from 'next/navigation';
import { motion, useScroll, useTransform } from 'framer-motion';
import Starfield from './Starfield';
import Earth from './Earth';

export default function Background() {
  const pathname = usePathname();
  const { scrollY } = useScroll();
  // "approaching the planet": Earth drifts and swells as you scroll (transform only)
  const y = useTransform(scrollY, [0, 2400], [0, -80]);
  const s = useTransform(scrollY, [0, 2400], [1, 1.3]);
  // while the page is scrolling, pause the Earth's spin so every frame goes to scrolling; it resumes ~150ms after you stop
  useEffect(() => {
    const root = document.documentElement; let t;
    const f = () => { if (!root.classList.contains('scrolling')) root.classList.add('scrolling'); clearTimeout(t); t = setTimeout(() => root.classList.remove('scrolling'), 150); };
    window.addEventListener('scroll', f, { passive: true });
    return () => { window.removeEventListener('scroll', f); clearTimeout(t); root.classList.remove('scrolling'); };
  }, []);
  useEffect(() => { document.documentElement.dataset.scene = pathname === '/' ? 'space' : 'deep'; }, [pathname]);
  return (
    <div className="bg" aria-hidden="true">
      <div className="bg-space" />
      <Starfield />
      <motion.div className="bg-earth" style={{ y, scale: s, transformOrigin: '50% 30%' }}><Earth /></motion.div>
      <div className="bg-vignette" />
    </div>
  );
}
