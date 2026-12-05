'use client';
import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { motion, useMotionValue, useScroll, useSpring, useTransform } from 'framer-motion';
import { GAMES } from '@/lib/games';
import { useApp } from '@/components/Providers';
import CreatedBy from '@/components/CreatedBy';

const GLOW = 'drop-shadow(0 4px 24px rgba(255,46,147,.55))';

/* Cinematic letterbox intro */
function Intro({ onDone }) {
  useEffect(() => { const t = setTimeout(onDone, 2700); return () => clearTimeout(t); }, [onDone]);
  const ease = [.76, 0, .24, 1];
  return (
    <div className="intro">
      <motion.div className="bar t" initial={{ y: 0 }} animate={{ y: '-100%' }} transition={{ delay: 1.8, duration: .9, ease }} />
      <motion.div className="bar b" initial={{ y: 0 }} animate={{ y: '100%' }} transition={{ delay: 1.8, duration: .9, ease }} />
      <motion.div className="title chrome" initial={{ opacity: 0, scale: 1.3, letterSpacing: '.6em' }} animate={{ opacity: [0, 1, 1, 0], scale: 1, letterSpacing: '.2em' }} transition={{ duration: 2, times: [0, .3, .8, 1] }}>
        Solo Squad
      </motion.div>
    </div>
  );
}

/* 1. Hero: the title rushes toward the camera as you scroll */
function Hero({ href, user }) {
  const ref = useRef(null);
  const { scrollYProgress: p } = useScroll({ target: ref, offset: ['start start', 'end start'] });
  const scale = useTransform(p, [0, 1], [1, 2.2]);
  const opacity = useTransform(p, [0, .65], [1, 0]);
  const y = useTransform(p, [0, 1], ['0%', '25%']);
  const filter = useTransform(p, [0, 1], ['blur(0px)', 'blur(16px)']);
  const mx = useMotionValue(0), my = useMotionValue(0);
  const sx = useSpring(mx, { stiffness: 60, damping: 18 }), sy = useSpring(my, { stiffness: 60, damping: 18 });
  const tx = useTransform(sx, (v) => v * -26), ty = useTransform(sy, (v) => v * -14);
  const move = (e) => { mx.set(e.clientX / window.innerWidth - .5); my.set(e.clientY / window.innerHeight - .5); };
  return (
    <section ref={ref} className="l-hero" onMouseMove={move}>
      <motion.div className="l-hero-in" style={{ scale, opacity, y, filter }}>
        <motion.div className="l-eyebrow" initial={{ opacity: 0, letterSpacing: '1em' }} animate={{ opacity: 1, letterSpacing: '.5em' }} transition={{ delay: 2.4, duration: 1.2 }}>The multiplayer arcade</motion.div>
        <motion.h1 className="disp chrome l-title" style={{ x: tx, y: ty }} initial={{ opacity: 0, y: 90, scale: .9 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ delay: 2.4, duration: 1.1, ease: [.2, .8, .2, 1] }}>
          Solo<br />Squad
        </motion.h1>
        <motion.p className="l-sub" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 3, duration: .8 }}>
          Eight games. Play friends with a room code, or train against bots until you are unbeatable.
        </motion.p>
        <motion.div className="row" style={{ justifyContent: 'center' }} initial={{ opacity: 0, scale: .8 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 3.2, type: 'spring' }}>
          <Link href={href} className="btn big">{user ? 'Enter the lobby' : 'Join the squad'}</Link>
          <a href="#lineup" className="btn big ghost">See the games</a>
        </motion.div>
      </motion.div>
      <motion.div className="scroll-hint" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 3.6 }}><span>Scroll</span><i /></motion.div>
    </section>
  );
}

/* 2. Manifesto: pinned scene, one huge line per scroll third */
const LINES = ['Eight games.', 'One squad.', 'Zero mercy.'];
function Phrase({ p, i, text }) {
  const a = i / 3;
  const stops = [a, a + .07, a + .26, a + .33];
  const opacity = useTransform(p, stops, [0, 1, 1, 0]);
  const y = useTransform(p, stops, [90, 0, 0, -90]);
  const scale = useTransform(p, [a, a + .33], [.85, 1.18]);
  const filter = useTransform(p, stops, [`blur(20px) ${GLOW}`, `blur(0px) ${GLOW}`, `blur(0px) ${GLOW}`, `blur(20px) ${GLOW}`]);
  return <motion.h2 className="phrase disp chrome" style={{ opacity, y, scale, filter }}>{text}</motion.h2>;
}
function Manifesto() {
  const ref = useRef(null);
  const { scrollYProgress: p } = useScroll({ target: ref, offset: ['start start', 'end end'] });
  const width = useTransform(p, [0, 1], ['0%', '100%']);
  return (
    <section ref={ref} className="seq" style={{ height: '340vh' }}>
      <div className="stick">
        <div className="seqnum">Chapter 01</div>
        {LINES.map((t, i) => <Phrase key={t} p={p} i={i} text={t} />)}
        <div className="seqbar"><motion.i style={{ width }} /></div>
      </div>
    </section>
  );
}

/* 3. The lineup: vertical scroll drives a horizontal reel of game posters */
function Poster({ g, i, p }) {
  const px = useTransform(p, [0, 1], [90, -90]);
  return (
    <article className="poster" style={{ '--from': g.from, '--to': g.to }}>
      <span className="num">{String(i + 1).padStart(2, '0')}</span>
      <motion.span className="pic" style={{ x: px }}>{g.icon}</motion.span>
      <h3>{g.name}</h3>
      <p>{g.tag}</p>
      <p style={{ fontSize: '.85rem', opacity: .85 }}>{g.rules}</p>
    </article>
  );
}
function Reel() {
  const ref = useRef(null), track = useRef(null);
  const [dist, setDist] = useState(0);
  const { scrollYProgress: p } = useScroll({ target: ref, offset: ['start start', 'end end'] });
  useEffect(() => {
    const measure = () => setDist(Math.max(0, (track.current?.offsetWidth || 0) - window.innerWidth));
    measure();
    const ro = new ResizeObserver(measure);
    if (track.current) ro.observe(track.current);
    window.addEventListener('resize', measure);
    return () => { ro.disconnect(); window.removeEventListener('resize', measure); };
  }, []);
  const x = useTransform(p, [0, 1], [0, -dist]);
  const width = useTransform(p, [0, 1], ['0%', '100%']);
  return (
    <section id="lineup" ref={ref} className="seq" style={{ height: '480vh' }}>
      <div className="stick reel">
        <motion.div ref={track} className="track" style={{ x }}>
          <div className="reel-title">
            <div className="l-eyebrow">Chapter 02</div>
            <h2 className="disp chrome">The<br />lineup</h2>
            <p className="muted">Keep scrolling. Every game is live, fast and built for two.</p>
          </div>
          {GAMES.map((g, i) => <Poster key={g.id} g={g} i={i} p={p} />)}
        </motion.div>
        <div className="reelbar"><motion.i style={{ width }} /></div>
      </div>
    </section>
  );
}

/* 4. Modes */
const MODES = [
  { tag: 'Online', t: 'Squad up', d: 'Create a room and share the 5-letter code or link. Invite online friends with one tap and play live.' },
  { tag: 'Solo', t: 'Beat the bots', d: 'Nobody around? Train in any game against a bot on Easy, Medium or Hard.', levels: true },
  { tag: 'Ranked', t: 'Climb the board', d: 'Wins and match history are saved to your account and ranked on the leaderboard.' },
];
function Modes() {
  return (
    <section className="l-sec">
      <div className="l-eyebrow" style={{ marginBottom: '1rem' }}>Chapter 03</div>
      <h2 className="h disp chrome">Pick your mode</h2>
      <div className="modes">
        {MODES.map((m, i) => (
          <motion.div key={m.t} className="glass mode" initial={{ opacity: 0, y: 80, rotateX: -14 }} whileInView={{ opacity: 1, y: 0, rotateX: 0 }} viewport={{ once: true, margin: '-60px' }} transition={{ delay: i * .15, duration: .8, ease: [.2, .8, .2, 1] }}>
            <span className="tag">{m.tag}</span>
            <h3>{m.t}</h3>
            <p className="muted">{m.d}</p>
            {m.levels && (
              <div className="lvls">
                {[['Easy', 33], ['Medium', 66], ['Hard', 100]].map(([n, w], k) => (
                  <div className="lvl" key={n}><span>{n}</span><div><motion.i initial={{ width: 0 }} whileInView={{ width: `${w}%` }} viewport={{ once: true }} transition={{ delay: .4 + k * .2, duration: .9 }} /></div></div>
                ))}
              </div>
            )}
          </motion.div>
        ))}
      </div>
    </section>
  );
}

/* 5. Created by */
function Creator() {
  return (
    <section className="l-sec" style={{ paddingTop: 0 }}>
      <div className="l-eyebrow" style={{ marginBottom: '1rem' }}>Chapter 04</div>
      <h2 className="h disp chrome">Created by</h2>
      <CreatedBy />
    </section>
  );
}

/* 6. Finale */
function Finale({ href, user }) {
  return (
    <section className="finale">
      <motion.h2 className="disp chrome" initial={{ opacity: 0, scale: .7, y: 60 }} whileInView={{ opacity: 1, scale: 1, y: 0 }} viewport={{ once: true, margin: '-100px' }} transition={{ duration: 1, ease: [.2, .8, .2, 1] }}>
        Join the<br />squad
      </motion.h2>
      <motion.div initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }} transition={{ delay: .5 }}>
        <Link href={href} className="btn big">{user ? 'Enter the lobby' : 'Create your account'}</Link>
      </motion.div>
    </section>
  );
}

export default function Landing() {
  const { user, ready } = useApp();
  const [intro, setIntro] = useState(true);
  const href = ready && user ? '/lobby' : '/auth';
  return (
    <main>
      {intro && <Intro onDone={() => setIntro(false)} />}
      <Hero href={href} user={user} />
      <Manifesto />
      <Reel />
      <Modes />
      <Creator />
      <Finale href={href} user={user} />
      <div className="foot">Solo Squad · 2026</div>
    </main>
  );
}
