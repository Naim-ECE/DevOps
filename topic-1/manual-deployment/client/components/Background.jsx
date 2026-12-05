'use client';
import { motion, useScroll, useTransform } from 'framer-motion';

function Palm({ className }) {
  const fronds = [-165, -125, -85, -45, -5, 35, 75];
  return (
    <svg className={`palm ${className}`} viewBox="0 0 240 420" fill="currentColor" aria-hidden="true">
      <path d="M112 420 C118 320 104 230 126 128 L136 130 C118 232 130 322 138 420Z" />
      <g className="fronds">
        {fronds.map((a) => (
          <path key={a} d="M130 126 C168 78 214 90 232 128 C196 106 160 112 130 132Z" transform={`rotate(${a} 130 126)`} />
        ))}
      </g>
    </svg>
  );
}

export default function Background() {
  const { scrollY } = useScroll();
  // scroll "camera move": sun sinks and swells, palms rush past the lens
  const sunY = useTransform(scrollY, [0, 2400], [0, 260]);
  const sunS = useTransform(scrollY, [0, 2400], [1, 1.35]);
  const lx = useTransform(scrollY, [0, 2000], [0, -260]);
  const rx = useTransform(scrollY, [0, 2000], [0, 260]);
  const ps = useTransform(scrollY, [0, 2000], [1, 1.7]);
  const floorY = useTransform(scrollY, [0, 2400], [0, 80]);

  return (
    <div className="bg" aria-hidden="true">
      <div className="bg-sky" />
      <motion.div className="bg-layer" style={{ y: sunY, scale: sunS, transformOrigin: '50% 80%' }}>
        <div className="bg-sun"><i /><i /><i /><i /><i /></div>
      </motion.div>
      <div className="bg-stars" />
      <motion.div className="bg-layer" style={{ y: floorY }}><div className="bg-floor" /></motion.div>
      <motion.div className="bg-layer" style={{ x: lx, scale: ps, transformOrigin: '0% 100%' }}><Palm className="palm-l" /></motion.div>
      <motion.div className="bg-layer" style={{ x: rx, scale: ps, transformOrigin: '100% 100%' }}><Palm className="palm-r" /></motion.div>
      <div className="bg-vignette" />
      <div className="bg-grain" />
    </div>
  );
}
