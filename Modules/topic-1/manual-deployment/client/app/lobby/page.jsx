'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { CATS, GAMES, WORDS, gameById } from '@/lib/games';
import { api } from '@/lib/api';
import { useApp } from '@/components/Providers';
import FriendsPanel from '@/components/FriendsPanel';
import CreatedBy from '@/components/CreatedBy';
import { play } from '@/components/sound';

const LEVELS = [['easy', 'Easy', 'Makes mistakes'], ['medium', 'Medium', 'Plays smart'], ['hard', 'Hard', 'Rarely slips']];

export default function Lobby() {
  const { user, ready, socket, notify } = useApp();
  const router = useRouter();
  const [code, setCode] = useState('');
  const [board, setBoard] = useState([]);
  const [hist, setHist] = useState([]);
  const [picked, setPicked] = useState(null);
  const [cat, setCat] = useState('all');

  useEffect(() => { if (ready && !user) router.replace('/auth'); }, [ready, user, router]);
  useEffect(() => {
    if (!user) return;
    api('/api/leaderboard').then((d) => setBoard(d.players)).catch(() => {});
    api('/api/me').then((d) => setHist(d.matches)).catch(() => {});
  }, [user?.wins, user?.losses, user?.draws]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    const esc = (e) => e.key === 'Escape' && setPicked(null);
    window.addEventListener('keydown', esc);
    return () => window.removeEventListener('keydown', esc);
  }, []);

  if (!user) return null;

  const create = (gameId, bot) => {
    if (!socket) return notify('Connecting, try again in a second', 'err');
    socket.emit('room:create', { gameId, bot }, (r) => (r?.error ? notify(r.error, 'err') : router.push(`/room/${r.code}`)));
  };
  const join = (e) => { e.preventDefault(); if (code.trim()) router.push(`/room/${code.trim().toUpperCase()}`); };
  const surprise = () => create(GAMES[Math.floor(Math.random() * GAMES.length)].id, 'medium');
  const game = picked ? gameById(picked) : null;
  const list = GAMES.filter((g) => cat === 'all' || g.cat === cat);

  return (
    <>
      <main className="page lobby">
        <section>
          <h2 className="disp chrome">{WORDS[GAMES.length] || GAMES.length} games. Pick one.</h2>
          <div className="quick">
            <button className="btn big" onClick={surprise}>🎲 Surprise me <small>vs bot</small></button>
            <form className="join" onSubmit={join}>
              <input className="input" placeholder="ROOM CODE" maxLength={5} value={code} onChange={(e) => setCode(e.target.value)} />
              <button className="btn">Join room</button>
            </form>
          </div>
          <div className="chips" role="tablist" aria-label="Game types">
            {CATS.map(([id, label]) => <button key={id} role="tab" aria-selected={cat === id} className={`chip2 ${cat === id ? 'on' : ''}`} onClick={() => setCat(id)}>{label}</button>)}
          </div>
          <div className="cards">
            <AnimatePresence mode="popLayout">
              {list.map((g, i) => (
                <motion.button layout key={g.id} className="gcard" style={{ '--from': g.from, '--to': g.to }} onClick={() => setPicked(g.id)} onMouseEnter={() => play('hover')}
                  initial={{ opacity: 0, y: 40, scale: .95 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, scale: .9 }} transition={{ delay: Math.min(.05 * i, .4), type: 'spring', damping: 18 }}>
                  {g.isNew && <span className="gbadge">New</span>}
                  <span className="ic">{g.icon}</span>
                  <h3>{g.name}</h3>
                  <p>{g.tag}</p>
                  <span className="gmeta"><i>{g.time}</i><i>{g.cat}</i></span>
                </motion.button>
              ))}
            </AnimatePresence>
          </div>
        </section>
        <div className="side">
          <FriendsPanel />
          <aside className="glass panel">
            <div className="tabs"><button className="on">Leaderboard</button></div>
            <ul className="list lb">
              {board.map((p, i) => <li key={p.username}><b>{i + 1}</b><span className="grow">{p.username}</span><span>{p.wins}W {p.losses}L</span></li>)}
              {board.length === 0 && <li className="empty">No matches played yet.</li>}
            </ul>
          </aside>
          <aside className="glass panel">
            <div className="tabs"><button className="on">Recent matches</button></div>
            <ul className="list hist">
              {hist.map((m) => (
                <li key={m.id}>
                  <span className="grow">{gameById(m.game_id)?.name}<small>{m.p1} vs {m.p2}</small></span>
                  <span>{m.result === 'draw' ? 'Draw' : m.winner === user.id ? 'Won' : 'Lost'}</span>
                </li>
              ))}
              {hist.length === 0 && <li className="empty">Play a game and it shows up here.</li>}
            </ul>
          </aside>
        </div>
      </main>

      <section className="l-sec" style={{ paddingTop: 0 }}>
        <h2 className="h disp chrome">Created by</h2>
        <CreatedBy />
      </section>

      <AnimatePresence>
        {game && (
          <motion.div className="modal-bg" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setPicked(null)}>
            <motion.div className="glass modal" onClick={(e) => e.stopPropagation()} initial={{ opacity: 0, y: 50, scale: .92 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 30, scale: .95 }} transition={{ type: 'spring', damping: 18 }}>
              <button className="x close" onClick={() => setPicked(null)} aria-label="Close">×</button>
              <h3 className="disp chrome">{game.name}</h3>
              <div className="gmeta"><i>{game.time}</i><i>{game.cat}</i>{game.isNew && <i>new</i>}</div>
              <p className="muted">{game.rules}</p>
              <div className="opt">
                <h4>Play a person</h4>
                <button className="btn" onClick={() => create(game.id)}>Create room (share code or invite a friend)</button>
              </div>
              <div className="opt">
                <h4>Play a bot</h4>
                <div className="lvbtns">
                  {LEVELS.map(([id, name, hint]) => (
                    <button key={id} className="lvbtn" onClick={() => create(game.id, id)}><b>{name}</b><small>{hint}</small></button>
                  ))}
                </div>
                <small className="muted">Bot games are practice and do not count toward your ranking.</small>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
