'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion';
import { GAMES } from '@/lib/games';
import { useApp } from '@/components/Providers';

function Intro({ onDone }) {
  useEffect(() => { const t = setTimeout(onDone, 2600); return () => clearTimeout(t); }, [onDone]);
  return (
    <div className="intro">
      <motion.div className="bar t" initial={{ y: 0 }} animate={{ y: '-100%' }} transition={{ delay: 1.7, duration: .9, ease: [.76, 0, .24, 1] }} />
      <motion.div className="bar b" initial={{ y: 0 }} animate={{ y: '100%' }} transition={{ delay: 1.7, duration: .9, ease: [.76, 0, .24, 1] }} />
      <motion.div className="title chrome" initial={{ opacity: 0, scale: 1.25, letterSpacing: '.5em' }} animate={{ opacity: [0, 1, 1, 0], scale: 1, letterSpacing: '.2em' }} transition={{ duration: 1.9, times: [0, .3, .8, 1] }}>
        Neon Coast
      </motion.div>
    </div>
  );
}

export default function Landing() {
  const { user, ready } = useApp();
  const [intro, setIntro] = useState(true);
  const mx = useMotionValue(0), my = useMotionValue(0);
  const sx = useSpring(mx, { stiffness: 60, damping: 18 }), sy = useSpring(my, { stiffness: 60, damping: 18 });
  const tx = useTransform(sx, (v) => v * -24), ty = useTransform(sy, (v) => v * -14);
  const move = (e) => { mx.set(e.clientX / window.innerWidth - .5); my.set(e.clientY / window.innerHeight - .5); };
  const href = user ? '/lobby' : '/auth';
  const names = [...GAMES.map((g) => g.name), ...GAMES.map((g) => g.name)];

  return (
    <main onMouseMove={move}>
      {intro && <Intro onDone={() => setIntro(false)} />}
      <section className="hero">
        <motion.h1 className="disp chrome" style={{ x: tx, y: ty }} initial={{ opacity: 0, y: 80, scale: .9 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ delay: 2.3, duration: 1, ease: [.2, .8, .2, 1] }}>
          Neon<br />Coast
        </motion.h1>
        <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 2.9, duration: .8 }}>
          Eight multiplayer games. Share a room code or challenge a friend and settle it live.
        </motion.p>
        <motion.div initial={{ opacity: 0, scale: .8 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 3.2, type: 'spring' }}>
          <Link href={ready ? href : '/auth'} className="btn big">{user ? 'Enter the lobby' : 'Create your account'}</Link>
        </motion.div>
      </section>
      <div className="marquee"><div>{names.map((n, i) => <span key={i}>{n}</span>)}</div></div>
    </main>
  );
}
