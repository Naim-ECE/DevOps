'use client';
import { useEffect, useRef, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { gameById } from '@/lib/games';
import { useApp } from '@/components/Providers';
import FriendsPanel from '@/components/FriendsPanel';
import GameView from '@/components/GameViews';
import Confetti from '@/components/Confetti';
import { play } from '@/components/sound';

export default function Room() {
  const { code } = useParams();
  const C = String(code).toUpperCase();
  const { user, ready, socket, notify } = useApp();
  const router = useRouter();
  const [room, setRoom] = useState(null);
  const [gs, setGs] = useState(null);
  const [error, setError] = useState('');
  const [emotes, setEmotes] = useState([]);
  const leaveTimer = useRef(null);
  const [showRes, setShowRes] = useState(false);
  useEffect(() => {
    if (room?.status !== 'finished' || !user) return;
    const me = room.players.findIndex((p) => p.id === user.id);
    play(room.winner === 'draw' ? 'draw' : room.winner === me ? 'win' : 'lose');
  }, [room?.status]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (room?.status !== 'finished') { setShowRes(false); return; }
    const t = setTimeout(() => setShowRes(true), room.gameId === 'tictactoe' ? 1900 : 900);
    return () => clearTimeout(t);
  }, [room?.status, room?.gameId]);

  useEffect(() => { if (ready && !user) router.replace('/auth'); }, [ready, user, router]);

  useEffect(() => {
    if (!socket) return;
    clearTimeout(leaveTimer.current);
    const onRoom = (r) => { if (r.code === C) setRoom(r); };
    const onState = (p) => { if (p.code === C) setGs({ ...p, skew: p.now - Date.now() }); };
    const onEmote = (e) => { setEmotes((l) => [...l, e]); setTimeout(() => setEmotes((l) => l.filter((x) => x.k !== e.k)), 2200); };
    const join = () => socket.emit('room:join', { code: C }, (r) => { if (r?.error) setError(r.error); else setError(''); });
    socket.on('room:update', onRoom); socket.on('game:state', onState); socket.on('emote', onEmote); socket.on('connect', join);
    join();
    return () => {
      socket.off('room:update', onRoom); socket.off('game:state', onState); socket.off('emote', onEmote); socket.off('connect', join);
      leaveTimer.current = setTimeout(() => socket.emit('room:leave', { code: C }), 500);
    };
  }, [socket, C]);

  if (!user) return null;
  const game = gameById(room?.gameId);
  const leave = () => { socket?.emit('room:leave', { code: C }); router.push('/lobby'); };
  const copy = (txt, msg) => { navigator.clipboard?.writeText(txt); notify(msg, 'ok'); };

  if (error) {
    return (
      <main className="auth"><div className="glass" style={{ padding: '2rem', textAlign: 'center', display: 'grid', gap: '1rem' }}>
        <h2 className="disp chrome" style={{ fontSize: '2.4rem' }}>Can't join</h2>
        <p>{error}</p>
        <button className="btn" onClick={() => router.push('/lobby')}>Back to lobby</button>
      </div></main>
    );
  }
  if (!room) return <main className="page"><p className="muted">Joining room…</p></main>;

  const you = room.players.findIndex((p) => p.id === user.id);
  const isHost = room.hostId === user.id;
  const send = (action) => socket.emit('game:action', { code: C, action });
  const opponentLeft = room.players.some((p) => p.left);
  const iWantRematch = room.rematch.includes(user.id);
  const outcome = room.winner === 'draw' ? 'draw' : room.winner === you ? 'win' : 'lose';

  return (
    <main className="page">
      <div className="roomhead">
        <div>
          <h2 className="disp chrome">{game?.name}</h2>
          <p className="muted">{game?.tag}</p>
        </div>
        <div className="row">
          {room.bot ? (
            <span className="botbadge">Solo vs Bot · {room.bot[0].toUpperCase() + room.bot.slice(1)}</span>
          ) : (
            <>
              <button className="rcode" onClick={() => copy(C, 'Room code copied')} title="Copy code">{C}</button>
              <button className="btn sm ghost" onClick={() => copy(`${location.origin}/room/${C}`, 'Invite link copied')}>Copy link</button>
            </>
          )}
          <button className="btn sm ghost" onClick={leave}>Leave</button>
        </div>
      </div>

      <div className="roomgrid" style={room.bot ? { gridTemplateColumns: '1fr' } : undefined}>
        <section className="glass stage">
          {room.status === 'waiting' && (
            <>
              <div className="slots">
                {[0, 1].map((i) => {
                  const p = room.players[i];
                  return (
                    <div key={i} style={{ display: 'contents' }}>
                      {i === 1 && <div className="vs">VS</div>}
                      <motion.div className={`slot ${p ? '' : 'empty'}`} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
                        <div className="av">{p ? p.username[0].toUpperCase() : '?'}</div>
                        <b>{p ? p.username : 'Waiting for a player'}</b>
                        {p && <small className="muted" style={{ display: 'block' }}>{p.id === room.hostId ? 'Host' : 'Ready'}{!p.connected ? ' · reconnecting' : ''}</small>}
                      </motion.div>
                    </div>
                  );
                })}
              </div>
              <p className="rules">{game?.rules}</p>
              {!room.bot && <p className="muted">Share the room code, copy the link, or invite a friend from the panel.</p>}
              {isHost
                ? <button className="btn big" disabled={room.players.length < 2 || !room.players.every((p) => p.connected)} onClick={() => socket.emit('room:start', { code: C })}>{room.players.length < 2 ? 'Waiting for opponent' : 'Start game'}</button>
                : <div className="status">Waiting for the host to start</div>}
            </>
          )}

          {room.status !== 'waiting' && gs && gs.code === C && (
            <GameView gameId={room.gameId} s={gs.state} you={gs.you} players={room.players} send={send} skew={gs.skew} />
          )}

          {room.status !== 'waiting' && (
            <div className="emotes">
              {['🔥', '😂', '😎', '👏', '😡', '💀'].map((e) => <button key={e} onClick={() => socket.emit('emote', { code: C, emoji: e })}>{e}</button>)}
            </div>
          )}

          <AnimatePresence>
            {emotes.map((e) => (
              <motion.div key={e.k} className="floatemo" style={{ left: `${10 + (e.k * 1000 % 80)}%` }} initial={{ y: 0, opacity: 1, scale: .6 }} animate={{ y: -260, opacity: 0, scale: 1.4 }} transition={{ duration: 2 }}>{e.emoji}</motion.div>
            ))}
          </AnimatePresence>

          <AnimatePresence>
            {showRes && (
              <motion.div className={`result ${outcome}`} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                {outcome === 'win' && <Confetti n={52} big />}
                <motion.h3 className="disp" initial={{ scale: 3, opacity: 0, rotate: -6 }} animate={{ scale: 1, opacity: 1, rotate: 0 }} transition={{ type: 'spring', damping: 12, delay: .2 }}>
                  {outcome === 'win' ? 'Victory' : outcome === 'lose' ? 'Defeat' : 'Draw'}
                </motion.h3>
                {opponentLeft && <p className="muted">Your opponent left the game.</p>}
                <div className="row" style={{ justifyContent: 'center' }}>
                  <button className="btn big" disabled={opponentLeft || iWantRematch} onClick={() => socket.emit('room:rematch', { code: C })}>
                    {iWantRematch ? 'Waiting for opponent' : room.bot ? 'Play again' : 'Rematch'}
                  </button>
                  <button className="btn big ghost" onClick={leave}>Back to lobby</button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </section>
        {!room.bot && <FriendsPanel roomCode={C} />}
      </div>
    </main>
  );
}
