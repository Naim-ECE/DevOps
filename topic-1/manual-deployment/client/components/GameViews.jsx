'use client';
import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const useTick = (ms, on = true) => {
  const [, set] = useState(0);
  useEffect(() => { if (!on) return; const t = setInterval(() => set((x) => x + 1), ms); return () => clearInterval(t); }, [ms, on]);
};

function Scoreboard({ players, scores, turn, you }) {
  return (
    <div className="sb">
      {[0, 1].map((i) => (
        <div key={i} className={`p ${turn === i ? 'active' : ''} ${you === i ? 'me' : ''}`}>
          <div className="n">{players[i]?.username}</div>
          {scores && <motion.div key={scores[i]} className="sc" initial={{ scale: 1.6 }} animate={{ scale: 1 }}>{scores[i]}</motion.div>}
        </div>
      ))}
    </div>
  );
}
const Status = ({ children }) => <motion.div key={String(children)} className="status" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>{children}</motion.div>;
const turnText = (t, you) => (t === you ? 'Your turn' : "Opponent's turn");

/* 1. Tic Tac Toe */
function Mark({ p }) {
  return p === 0 ? (
    <svg viewBox="0 0 100 100" fill="none" stroke="#ff2e93" strokeWidth="12" strokeLinecap="round">
      <motion.path d="M20 20 L80 80" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: .25 }} />
      <motion.path d="M80 20 L20 80" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: .25, delay: .2 }} />
    </svg>
  ) : (
    <svg viewBox="0 0 100 100" fill="none" stroke="#ffd166" strokeWidth="12" strokeLinecap="round">
      <motion.circle cx="50" cy="50" r="30" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: .4 }} />
    </svg>
  );
}
function TicTacToe({ s, you, players, send }) {
  return (
    <>
      <Scoreboard players={players} turn={s.winner === null ? s.turn : null} you={you} />
      <div className="ttt">
        {s.board.map((v, i) => (
          <button key={i} className={`cell ${s.line?.includes(i) ? 'win' : ''}`} disabled={v !== null || s.turn !== you || s.winner !== null} onClick={() => send({ type: 'move', cell: i })}>
            {v !== null && <Mark p={v} />}
          </button>
        ))}
      </div>
      {s.winner === null && <Status>{turnText(s.turn, you)}</Status>}
    </>
  );
}

/* 2. Rock Paper Scissors */
const ICON = { rock: '🪨', paper: '📄', scissors: '✂️', hidden: '❔' };
function RPS({ s, you, players, send }) {
  const mine = s.picks[you];
  const opp = s.picks[1 - you];
  return (
    <>
      <Scoreboard players={players} scores={s.scores} you={you} />
      <AnimatePresence mode="wait">
        {s.last && (
          <motion.div key={s.last.round} className="reveal" initial={{ opacity: 0, scale: .4, rotate: -20 }} animate={{ opacity: 1, scale: 1, rotate: 0 }} exit={{ opacity: 0 }} transition={{ type: 'spring', damping: 10 }}>
            <span>{ICON[s.last.picks[you]]}</span><span className="muted" style={{ fontSize: '1.4rem' }}>vs</span><span>{ICON[s.last.picks[1 - you]]}</span>
          </motion.div>
        )}
      </AnimatePresence>
      {s.last && <Status>{s.last.result === 'draw' ? 'Draw, go again' : s.last.result === you ? 'You took the round' : 'Opponent took the round'}</Status>}
      {s.winner === null && (
        <>
          <div className="rps">
            {['rock', 'paper', 'scissors'].map((c) => (
              <button key={c} className={`rpsb ${mine === c ? 'sel' : ''}`} disabled={!!mine} onClick={() => send({ type: 'pick', choice: c })}>{ICON[c]}</button>
            ))}
          </div>
          <div className="muted">{mine ? (opp ? 'Revealing…' : 'Locked in. Waiting for opponent') : `Round ${s.round}: make your pick`}</div>
        </>
      )}
    </>
  );
}

/* 3. Number Match */
function NumberMatch({ s, you, players, send, now }) {
  useTick(250, s.winner === null);
  const left = Math.max(0, s.endsAt - now());
  return (
    <>
      <Scoreboard players={players} scores={s.scores} turn={s.winner === null ? s.turn : null} you={you} />
      <div className="timer"><i style={{ width: `${(left / 90000) * 100}%` }} /></div>
      <div className="muted">{Math.ceil(left / 1000)}s left</div>
      <div className="nm">
        {s.cards.map((c, i) => (
          <button key={i} className={`card3d ${c.v !== null ? 'up' : ''} ${c.by !== null ? `m${c.by}` : ''}`} disabled={c.v !== null || s.turn !== you || s.lock || s.winner !== null} onClick={() => send({ type: 'flip', idx: i })}>
            <div><span className="b" /><span className="f">{c.v}</span></div>
          </button>
        ))}
      </div>
      {s.winner === null && <Status>{turnText(s.turn, you)}</Status>}
    </>
  );
}

/* 4. Connect Four */
function Connect4({ s, you, players, send }) {
  return (
    <>
      <Scoreboard players={players} turn={s.winner === null ? s.turn : null} you={you} />
      <div className="c4">
        {Array.from({ length: 7 }, (_, c) => (
          <button key={c} className="c4col" disabled={s.turn !== you || s.winner !== null || s.board[c] !== null} onClick={() => send({ type: 'drop', col: c })}>
            {Array.from({ length: 6 }, (_, r) => {
              const i = r * 7 + c, v = s.board[i];
              return v === null ? <div key={r} className="disc" /> : (
                <motion.div key={r} className={`disc p${v} ${s.line?.includes(i) ? 'win' : ''}`} initial={i === s.lastMove ? { y: -(r + 2) * 60, opacity: .4 } : false} animate={{ y: 0, opacity: 1 }} transition={{ type: 'spring', damping: 11, stiffness: 120 }} />
              );
            })}
          </button>
        ))}
      </div>
      {s.winner === null && <Status>{turnText(s.turn, you)}</Status>}
    </>
  );
}

/* 5. Reaction Duel */
function Reaction({ s, you, players, send }) {
  const pips = (n) => <div className="pips">{[0, 1, 2].map((i) => <i key={i} className={i < n ? 'on' : ''} />)}</div>;
  const msg = s.phase === 'ready' ? 'Get ready' : s.phase === 'wait' ? 'Wait…' : s.phase === 'go' ? 'Tap!' : s.last?.falseStart ? `${players[1 - s.last.by]?.username} tapped early` : `${players[s.last?.by]?.username}: ${s.last?.ms} ms`;
  return (
    <>
      <Scoreboard players={players} scores={s.scores} you={you} />
      <div className="row">{pips(s.scores[0])}<span className="muted">first to 3</span>{pips(s.scores[1])}</div>
      <motion.div className={`pad ${s.phase}`} onPointerDown={() => send({ type: 'tap' })} animate={s.phase === 'go' ? { scale: [1, 1.04, 1] } : { scale: 1 }} transition={{ duration: .25 }}>
        <div>{msg}<small>{s.phase === 'wait' ? 'Tapping now loses the round' : s.phase === 'go' ? '' : s.phase === 'result' ? 'Next round starting' : ''}</small></div>
      </motion.div>
    </>
  );
}

/* 6. Typing Race */
function Typing({ s, you, players, send, now }) {
  const [typed, setTyped] = useState('');
  const ref = useRef(null);
  useTick(200, s.winner === null);
  const untilStart = s.startsAt - now();
  const started = untilStart <= 0;
  useEffect(() => { if (started) ref.current?.focus(); }, [started]);
  let n = 0;
  while (n < typed.length && typed[n] === s.text[n]) n++;
  const onChange = (e) => { const v = e.target.value.slice(0, s.text.length); setTyped(v); send({ type: 'progress', typed: v }); };
  const pct = (k) => `${(s.progress[k] / s.text.length) * 100}%`;
  return (
    <>
      <Scoreboard players={players} you={you} />
      {!started && <motion.div key={Math.ceil(untilStart / 1000)} className="count" initial={{ scale: 2, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}>{Math.ceil(untilStart / 1000)}</motion.div>}
      <div className="tt" onClick={() => ref.current?.focus()}>
        {[...s.text].map((ch, i) => <span key={i} className={i < n ? 'ok' : i < typed.length ? 'bad' : i === typed.length ? 'cur' : ''}>{ch}</span>)}
      </div>
      <input ref={ref} className="input" style={{ maxWidth: 640 }} value={typed} onChange={onChange} onPaste={(e) => e.preventDefault()} disabled={!started || s.winner !== null} placeholder={started ? 'Type here' : 'Get ready'} autoComplete="off" autoCorrect="off" spellCheck={false} />
      <div className="bar2">
        <div><i style={{ width: pct(you) }} /></div>
        <div className="o"><i style={{ width: pct(1 - you) }} /></div>
      </div>
    </>
  );
}

/* 7. Math Blitz */
function MathBlitz({ s, you, players, send, now }) {
  const [v, setV] = useState('');
  useTick(250, s.lockedUntil[you] > now());
  const locked = s.lockedUntil[you] > now();
  const ref = useRef(null);
  useEffect(() => { setV(''); ref.current?.focus(); }, [s.qn]);
  const submit = (e) => { e.preventDefault(); if (v === '') return; send({ type: 'answer', value: v }); setV(''); };
  return (
    <>
      <Scoreboard players={players} scores={s.scores} you={you} />
      <div className="muted">First to 7</div>
      <motion.div key={s.qn} className="mq" initial={{ opacity: 0, scale: .6, y: 30 }} animate={{ opacity: 1, scale: 1, y: 0 }} transition={{ type: 'spring', damping: 12 }}>{s.q.text}</motion.div>
      <form className="mathform" onSubmit={submit}>
        <input ref={ref} className="input" inputMode="numeric" value={v} onChange={(e) => setV(e.target.value.replace(/[^0-9-]/g, ''))} disabled={locked || s.winner !== null} placeholder={locked ? 'Locked' : '?'} autoFocus />
        <button className="btn" disabled={locked || s.winner !== null}>Go</button>
      </form>
      {s.last && s.last.ok !== undefined && (
        <motion.div key={s.seq} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="status" style={{ color: s.last.ok ? '#3dff9a' : '#ff8fa8' }}>
          {s.last.ok ? `${players[s.last.by]?.username} got it: ${s.last.ans}` : `${players[s.last.by]?.username} missed`}
        </motion.div>
      )}
    </>
  );
}

/* 8. Pig Dice */
function Pig({ s, you, players, send }) {
  const mine = s.turn === you && s.winner === null;
  return (
    <>
      <Scoreboard players={players} scores={s.scores} turn={s.winner === null ? s.turn : null} you={you} />
      <div className="bar2">
        <div><i style={{ width: `${Math.min(100, (s.scores[you] / 50) * 100)}%` }} /></div>
        <div className="o"><i style={{ width: `${Math.min(100, (s.scores[1 - you] / 50) * 100)}%` }} /></div>
      </div>
      <motion.div key={s.seq} className={`die ${s.busted ? 'bust' : ''}`} initial={{ rotate: -300, scale: .3, y: -60 }} animate={{ rotate: 0, scale: 1, y: 0 }} transition={{ type: 'spring', damping: 10 }}>{s.roll ?? '?'}</motion.div>
      <div className="status">{s.busted ? 'Rolled a 1. Turn total lost' : `Turn total: ${s.total}`}</div>
      <div className="row">
        <button className="btn" disabled={!mine} onClick={() => send({ type: 'roll' })}>Roll</button>
        <button className="btn ghost" disabled={!mine || s.total === 0} onClick={() => send({ type: 'hold' })}>Hold</button>
      </div>
      {s.winner === null && <Status>{turnText(s.turn, you)}</Status>}
    </>
  );
}

const VIEWS = { tictactoe: TicTacToe, rps: RPS, numbermatch: NumberMatch, connect4: Connect4, reaction: Reaction, typing: Typing, mathblitz: MathBlitz, pig: Pig };

export default function GameView({ gameId, s, you, players, send, skew }) {
  const V = VIEWS[gameId];
  return <V s={s} you={you} players={players} send={send} now={() => Date.now() + skew} />;
}
