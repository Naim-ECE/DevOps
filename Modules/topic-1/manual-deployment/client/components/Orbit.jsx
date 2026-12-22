'use client';
import { useState } from 'react';
import Link from 'next/link';
import { AnimatePresence, motion, useInView, useScroll, useTransform } from 'framer-motion';
import { GAMES, WORDS } from '@/lib/games';
import { useScene } from './useScene';
import { play } from './sound';
import Earth from './Earth';

// Every game is a moon orbiting the Earth. Hover (or tap) a moon to see how it plays; hovering pauses the orbit.
export default function Orbit({ href }) {
  const ref = useScene('deep');
  const [sel, setSel] = useState(null);
  const live = useInView(ref, { margin: '150px 0px' });
  const { scrollYProgress: p } = useScroll({ target: ref, offset: ['start start', 'end end'] });
  const ringS = useTransform(p, [0, .4], [.4, 1]);
  const ringO = useTransform(p, [0, .15], [0, 1]);
  const earthS = useTransform(p, [0, .5], [.65, 1]);
  const bar = useTransform(p, [0, 1], [0, 1]);
  const n = GAMES.length;
  return (
    <section ref={ref} className="seq" data-live={live ? 1 : 0} style={{ height: '300vh' }}>
      <div className="stick">
        <div className="stage-title">
          <div className="l-eyebrow">Chapter 02</div>
          <h2 className="disp chrome">{WORDS[n] || n} games{' '}<br />in orbit</h2>
        </div>
        <motion.div className="orbit-wrap" style={{ scale: ringS, opacity: ringO }} onClick={(e) => { if (!e.target.closest('.moon')) setSel(null); }}>
          <motion.div style={{ scale: earthS }}><Earth /></motion.div>
          <div className={`orbit${sel ? ' picked' : ''}`}>
            {GAMES.map((g, i) => (
              <button key={g.id} className="moon" style={{ '--a': `${(360 / n) * i}deg`, '--from': g.from, '--to': g.to }}
                onMouseEnter={() => { setSel(g); play('hover'); }} onFocus={() => setSel(g)} onClick={() => { setSel(g); play('pop'); }} aria-label={g.name}>
                <span>{g.icon}</span>
              </button>
            ))}
          </div>
        </motion.div>
        <div className="orbit-card">
          <AnimatePresence mode="wait">
            {sel ? (
              <motion.div key={sel.id} className="glass" initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: .2 }}>
                <b className="disp">{sel.name}</b>
                <span className="muted">{sel.time} · {sel.cat}{sel.isNew ? ' · new' : ''}</span>
                <p>{sel.rules}</p>
                <Link href={href} className="btn sm">Play it</Link>
              </motion.div>
            ) : (
              <motion.p key="hint" className="muted" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>Hover or tap a game in orbit to see how it plays.</motion.p>
            )}
          </AnimatePresence>
        </div>
        <div className="seqbar"><motion.i style={{ scaleX: bar }} /></div>
      </div>
    </section>
  );
}
