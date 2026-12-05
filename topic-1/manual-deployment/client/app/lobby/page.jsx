'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { GAMES, gameById } from '@/lib/games';
import { api } from '@/lib/api';
import { useApp } from '@/components/Providers';
import FriendsPanel from '@/components/FriendsPanel';

export default function Lobby() {
  const { user, ready, socket, notify } = useApp();
  const router = useRouter();
  const [code, setCode] = useState('');
  const [board, setBoard] = useState([]);
  const [hist, setHist] = useState([]);

  useEffect(() => { if (ready && !user) router.replace('/auth'); }, [ready, user, router]);
  useEffect(() => {
    if (!user) return;
    api('/api/leaderboard').then((d) => setBoard(d.players)).catch(() => {});
    api('/api/me').then((d) => setHist(d.matches)).catch(() => {});
  }, [user?.wins, user?.losses, user?.draws]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!user) return null;

  const create = (gameId) => {
    if (!socket) return notify('Connecting, try again in a second', 'err');
    socket.emit('room:create', { gameId }, (r) => (r?.error ? notify(r.error, 'err') : router.push(`/room/${r.code}`)));
  };
  const join = (e) => { e.preventDefault(); if (code.trim()) router.push(`/room/${code.trim().toUpperCase()}`); };

  return (
    <main className="page lobby">
      <section>
        <h2 className="disp chrome">Pick your game</h2>
        <form className="join" onSubmit={join}>
          <input className="input" placeholder="ROOM CODE" maxLength={5} value={code} onChange={(e) => setCode(e.target.value)} />
          <button className="btn">Join room</button>
        </form>
        <div className="cards">
          {GAMES.map((g, i) => (
            <motion.button key={g.id} className="gcard" style={{ '--from': g.from, '--to': g.to }} onClick={() => create(g.id)}
              initial={{ opacity: 0, y: 50, rotateX: -15 }} animate={{ opacity: 1, y: 0, rotateX: 0 }} transition={{ delay: .08 * i, type: 'spring', damping: 16 }}>
              <span className="ic">{g.icon}</span>
              <h3>{g.name}</h3>
              <p>{g.tag}</p>
            </motion.button>
          ))}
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
  );
}
