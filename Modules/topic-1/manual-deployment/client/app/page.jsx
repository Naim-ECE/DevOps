'use client';
import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { motion, useMotionValue, useScroll, useSpring, useTransform } from 'framer-motion';
import { GAMES, WORDS } from '@/lib/games';
import { useApp } from '@/components/Providers';
import CreatedBy from '@/components/CreatedBy';
import Orbit from '@/components/Orbit';
import { useLoaded } from '@/components/useLoaded';
import { useScene } from '@/components/useScene';

const EASE = [.2, .8, .2, 1];
const COUNT = WORDS[GAMES.length] || GAMES.length;

/* 1. Hero: the emblem rushes toward the camera as you scroll */
function Hero({ href, user, loaded }) {
  const ref = useScene('space');
  const { scrollYProgress: p } = useScroll({ target: ref, offset: ['start start', 'end start'] });
  const scale = useTransform(p, [0, 1], [1, 1.8]);
  const opacity = useTransform(p, [0, .65], [1, 0]);
  const y = useTransform(p, [0, 1], ['0%', '22%']);
  const mx = useMotionValue(0), my = useMotionValue(0);
  const sx = useSpring(mx, { stiffness: 60, damping: 18 }), sy = useSpring(my, { stiffness: 60, damping: 18 });
  const tx = useTransform(sx, (v) => v * -26), ty = useTransform(sy, (v) => v * -14);
  const move = (e) => { mx.set(e.clientX / window.innerWidth - .5); my.set(e.clientY / window.innerHeight - .5); };
  const fade = (delay) => ({ initial: { opacity: 0, y: 24 }, animate: loaded ? { opacity: 1, y: 0 } : { opacity: 0, y: 24 }, transition: { delay, duration: .8, ease: EASE } });
  return (
    <section ref={ref} className="l-hero" onMouseMove={move}>
      <motion.div className="l-hero-in" style={{ scale, opacity, y }}>
        <motion.div className="l-eyebrow" {...fade(.1)}>The multiplayer arcade</motion.div>
        <h1 className="sr-only">Solo Squad</h1>
        <motion.div style={{ x: tx, y: ty }}>
          <motion.div className="l-logo" initial={{ opacity: 0, scale: .82 }} animate={loaded ? { opacity: 1, scale: 1 } : { opacity: 0, scale: .82 }} transition={{ duration: 1.1, ease: EASE }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/logo/emblem-1024.webp" srcSet="/logo/emblem-512.webp 512w, /logo/emblem-1024.webp 1024w" sizes="(max-width:720px) 88vw, 640px" alt="" width="1024" height="687" fetchPriority="high" />
          </motion.div>
        </motion.div>
        <motion.p className="l-sub" {...fade(.5)}>{COUNT} games. Play friends with a room code, or train against bots until you are unbeatable.</motion.p>
        <motion.div className="row" style={{ justifyContent: 'center' }} {...fade(.7)}>
          <Link href={href} className="btn big">{user ? 'Enter the lobby' : 'Join the squad'}</Link>
          <a href="#lineup" className="btn big ghost">See the games</a>
        </motion.div>
      </motion.div>
      <motion.div className="scroll-hint" initial={{ opacity: 0 }} animate={{ opacity: loaded ? 1 : 0 }} transition={{ delay: 1.2 }}><span>Scroll</span><i /></motion.div>
    </section>
  );
}

/* 2. Manifesto: pinned scene, one huge line per scroll third */
function Phrase({ p, i, text }) {
  const a = i / 3;
  const stops = [a, a + .07, a + .26, a + .33];
  const opacity = useTransform(p, stops, [0, 1, 1, 0]);
  const y = useTransform(p, stops, [90, 0, 0, -90]);
  const scale = useTransform(p, [a, a + .33], [.85, 1.18]);
  return <motion.h2 className="phrase disp chrome" style={{ opacity, y, scale }}>{text}</motion.h2>;
}
function Manifesto() {
  const ref = useScene('space');
  const { scrollYProgress: p } = useScroll({ target: ref, offset: ['start start', 'end end'] });
  const bar = useTransform(p, [0, 1], [0, 1]);
  const lines = [`${COUNT} games.`, 'One squad.', 'Zero mercy.'];
  return (
    <section ref={ref} className="seq" style={{ height: '340vh' }}>
      <div className="stick">
        <div className="seqnum">Chapter 01</div>
        {lines.map((t, i) => <Phrase key={t} p={p} i={i} text={t} />)}
        <div className="seqbar"><motion.i style={{ scaleX: bar }} /></div>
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
      {g.isNew && <span className="gbadge">New</span>}
      <motion.span className="pic" style={{ x: px }}>{g.icon}</motion.span>
      <h3>{g.name}</h3>
      <p>{g.tag}</p>
      <p style={{ fontSize: '.85rem', opacity: .85 }}>{g.rules}</p>
      <span className="gmeta"><i>{g.time}</i><i>{g.cat}</i></span>
    </article>
  );
}
function Reel() {
  const ref = useScene('deep'), track = useRef(null);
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
  const bar = useTransform(p, [0, 1], [0, 1]);
  return (
    <section id="lineup" ref={ref} className="seq" style={{ height: `${GAMES.length * 45}vh` }}>
      <div className="stick reel">
        <motion.div ref={track} className="track" style={{ x }}>
          <div className="reel-title">
            <div className="l-eyebrow">Chapter 03</div>
            <h2 className="disp chrome">The<br />lineup</h2>
            <p className="muted">Keep scrolling. Every game is live, fast and built for two.</p>
          </div>
          {GAMES.map((g, i) => <Poster key={g.id} g={g} i={i} p={p} />)}
        </motion.div>
        <div className="reelbar"><motion.i style={{ scaleX: bar }} /></div>
      </div>
    </section>
  );
}

/* 4. Modes */
const MODES = [
  { tag: 'Online', t: 'Squad up', d: 'Create a room and share the 5-letter code or link. Invite online friends with one tap and play live.' },
  { tag: 'Solo', t: 'Beat the bots', d: `No one around? Train in any of the ${GAMES.length} games against a bot on Easy, Medium or Hard.`, levels: true },
  { tag: 'Ranked', t: 'Climb the board', d: 'Wins and match history are saved to your account and ranked on the leaderboard.' },
];
function Modes() {
  const ref = useScene('deep');
  return (
    <section ref={ref} className="l-sec">
      <div className="l-eyebrow" style={{ marginBottom: '1rem' }}>Chapter 04</div>
      <h2 className="h disp chrome">Pick your mode</h2>
      <div className="modes">
        {MODES.map((m, i) => (
          <motion.div key={m.t} className="glass mode" initial={{ opacity: 0, y: 80 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '-60px' }} transition={{ delay: i * .15, duration: .8, ease: EASE }}>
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
  const ref = useScene('deep');
  return (
    <section ref={ref} className="l-sec" style={{ paddingTop: 0 }}>
      <div className="l-eyebrow" style={{ marginBottom: '1rem' }}>Chapter 05</div>
      <h2 className="h disp chrome">Created by</h2>
      <CreatedBy />
    </section>
  );
}

/* 6. Finale */
function Finale({ href, user }) {
  const ref = useScene('space');
  return (
    <section ref={ref} className="finale">
      <motion.h2 className="disp chrome" initial={{ opacity: 0, scale: .7, y: 60 }} whileInView={{ opacity: 1, scale: 1, y: 0 }} viewport={{ once: true, margin: '-100px' }} transition={{ duration: 1, ease: EASE }}>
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
  const loaded = useLoaded();
  const href = ready && user ? '/lobby' : '/auth';
  return (
    <main>
      <Hero href={href} user={user} loaded={loaded} />
      <Manifesto />
      <Orbit href={href} />
      <Reel />
      <Modes />
      <Creator />
      <Finale href={href} user={user} />
      <div className="foot">Solo Squad · 2026</div>
    </main>
  );
}
