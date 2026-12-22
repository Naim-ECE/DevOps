'use client';
import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Confetti from './Confetti';
import { play } from './sound';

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
const CELL_XY = (i) => [(i % 3) + .5, Math.floor(i / 3) + .5];
function TicTacToe({ s, you, players, send }) {
  const won = s.winner !== null && s.winner !== 'draw';
  const mine = s.winner === you;
  let line = null;
  if (won) {
    const [x1, y1] = CELL_XY(s.line[0]), [x2, y2] = CELL_XY(s.line[2]);
    const len = Math.hypot(x2 - x1, y2 - y1) || 1, ex = .3 * (x2 - x1) / len, ey = .3 * (y2 - y1) / len;
    line = { x1: x1 - ex, y1: y1 - ey, x2: x2 + ex, y2: y2 + ey };
  }
  return (
    <>
      <Scoreboard players={players} turn={s.winner === null ? s.turn : null} you={you} />
      <div className={`ttt-wrap ${s.winner === 'draw' ? 'drew' : won ? (mine ? 'won' : 'lost') : ''}`}>
        <div className="ttt">
          {s.board.map((v, i) => (
            <button key={i} className={`cell ${s.line?.includes(i) ? 'win' : ''} ${won && !s.line.includes(i) ? 'fade' : ''}`} disabled={v !== null || s.turn !== you || s.winner !== null} onClick={() => send({ type: 'move', cell: i })}>
              {v !== null && <Mark p={v} />}
            </button>
          ))}
        </div>
        {won && (
          <svg className="ttt-line" viewBox="0 0 3 3" aria-hidden="true">
            <motion.line {...line} stroke="rgba(255,255,255,.35)" strokeWidth=".22" strokeLinecap="round" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: .5, delay: .2 }} />
            <motion.line {...line} stroke={s.winner === 0 ? '#ff2e93' : '#ffd166'} strokeWidth=".12" strokeLinecap="round" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: .5, delay: .2 }} />
          </svg>
        )}
        {won && mine && <Confetti n={36} />}
      </div>
      {s.winner === null && <Status>{turnText(s.turn, you)}</Status>}
      {won && <motion.div className="status" initial={{ scale: .5, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: 'spring', delay: .6 }}>{mine ? 'Three in a row!' : `${players[s.winner]?.username} wins`}</motion.div>}
      {s.winner === 'draw' && <Status>Draw. Nobody blinked</Status>}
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

/* 9. Mole Rush */
function MoleRush({ s, you, players, send }) {
  const L = s.last;
  const msg = s.phase === 'up' ? 'Whack it!' : s.round === 0 ? 'Get ready' : !L || L.by === null ? 'Too slow, it got away' : L.by === you ? `You got it in ${L.ms} ms` : `${players[L.by]?.username} got it`;
  return (
    <>
      <Scoreboard players={players} scores={s.scores} you={you} />
      <div className="muted">Mole {Math.min(s.round, s.total)} of {s.total}</div>
      <div className="moles">
        {Array.from({ length: 9 }, (_, i) => {
          const up = s.phase === 'up' && s.hole === i;
          const popped = s.phase === 'down' && L && L.hole === i && L.by !== null;
          return (
            <button key={i} className="hole" onPointerDown={() => send({ type: 'hit', idx: i })} aria-label={`Hole ${i + 1}`}>
              <motion.div className="mole" initial={false} animate={{ y: up ? '6%' : '120%' }} transition={{ type: 'spring', damping: 13, stiffness: 320 }}><i className="eyes" /><i className="nose" /></motion.div>
              {popped && <motion.span key={s.round} className="pow" initial={{ scale: .3, opacity: 1 }} animate={{ scale: 1.5, opacity: 0 }} transition={{ duration: .55 }}>{L.by === you ? '💥' : '✖'}</motion.span>}
            </button>
          );
        })}
      </div>
      <Status>{msg}</Status>
    </>
  );
}

/* 10. Trivia Duel */
function Trivia({ s, you, players, send, now }) {
  useTick(250, s.winner === null && s.phase === 'ask');
  const q = s.cur;
  const left = Math.max(0, s.deadline - now());
  const reveal = s.phase === 'reveal';
  const msg = reveal ? (s.last?.by == null ? (s.last?.timeout ? "Time's up" : 'Nobody got it') : s.last.by === you ? 'You got it!' : `${players[s.last.by]?.username} got it`) : s.locked[you] ? 'Locked out. Waiting for your opponent' : '';
  return (
    <>
      <Scoreboard players={players} scores={s.scores} you={you} />
      <div className="muted">Question {Math.min(s.n + 1, s.total)} of {s.total}</div>
      {q ? (
        <>
          <div className="timer"><i style={{ width: `${s.phase === 'ask' ? (left / 12000) * 100 : 0}%` }} /></div>
          <motion.h3 key={s.n} className="tq" initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }}>{q.text}</motion.h3>
          <div className="tans">
            {q.answers.map((a, i) => {
              const cls = reveal ? (i === q.c ? 'ok' : s.picks[you] === i ? 'bad' : '') : s.picks[you] === i ? 'bad' : '';
              return <button key={`${s.n}-${i}`} className={`tbtn ${cls}`} disabled={s.phase !== 'ask' || s.locked[you]} onClick={() => send({ type: 'answer', choice: i })}>{a}</button>;
            })}
          </div>
        </>
      ) : <Status>Get ready</Status>}
      {msg && <Status>{msg}</Status>}
    </>
  );
}

/* 11. Five in a Row */
function Gomoku({ s, you, players, send }) {
  return (
    <>
      <Scoreboard players={players} turn={s.winner === null ? s.turn : null} you={you} />
      <div className="gm">
        {s.board.map((v, i) => (
          <button key={i} className={`gcell ${s.line?.includes(i) ? 'win' : ''}`} disabled={v !== null || s.turn !== you || s.winner !== null} onClick={() => send({ type: 'place', cell: i })} aria-label={`Cell ${i + 1}`}>
            {v !== null && <motion.i className={`stone p${v} ${i === s.lastMove ? 'last' : ''}`} initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring', damping: 10, stiffness: 260 }} />}
          </button>
        ))}
      </div>
      {s.winner === null && <Status>{turnText(s.turn, you)}</Status>}
    </>
  );
}

/* 12. High or Low */
const RANK = (v) => (v === 1 ? 'A' : v === 11 ? 'J' : v === 12 ? 'Q' : v === 13 ? 'K' : String(v));
const SUIT = ['♠', '♥', '♦', '♣'];
function PCard({ v, hidden }) {
  const red = !hidden && (v % 4 === 1 || v % 4 === 2);
  return (
    <motion.div key={hidden ? 'h' : v} className={`pcard ${hidden ? 'back' : ''} ${red ? 'red' : ''}`} initial={{ rotateY: 90, opacity: 0 }} animate={{ rotateY: 0, opacity: 1 }} transition={{ duration: .35 }}>
      {hidden ? '?' : <><b>{RANK(v)}</b><span>{SUIT[v % 4]}</span></>}
    </motion.div>
  );
}
function HighLow({ s, you, players, send }) {
  const mine = s.turn === you && s.winner === null;
  const L = s.last;
  return (
    <>
      <Scoreboard players={players} scores={s.scores} turn={s.winner === null ? s.turn : null} you={you} />
      <div className="muted">First to 7 correct calls</div>
      <div className="hlrow"><PCard v={s.cur} /><span className="hlarrow">→</span><PCard hidden /></div>
      {L && <motion.div key={s.seq} className="status" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} style={{ color: L.res === 'win' ? '#3dff9a' : L.res === 'tie' ? '#ffd166' : '#ff8fa8' }}>
        {`${players[L.by]?.username} called ${L.guess}: ${RANK(L.from)} → ${RANK(L.to)} · ${L.res === 'win' ? 'correct' : L.res === 'tie' ? 'tie' : 'wrong'}`}
      </motion.div>}
      <div className="row" style={{ justifyContent: 'center' }}>
        <button className="btn big" disabled={!mine} onClick={() => send({ type: 'higher' })}>Higher ▲</button>
        <button className="btn big ghost" disabled={!mine} onClick={() => send({ type: 'lower' })}>Lower ▼</button>
      </div>
      {s.winner === null && <Status>{turnText(s.turn, you)}</Status>}
    </>
  );
}

// Sound effects driven by state changes (compares the previous and the new game state).
function useGameSfx(gameId, s, you) {
  const prev = useRef(null);
  useEffect(() => {
    const p = prev.current; prev.current = s;
    if (!p) return;
    try {
      switch (gameId) {
        case 'tictactoe': case 'connect4': case 'gomoku': {
          const k = s.board.findIndex((v, i) => v !== null && p.board[i] === null);
          if (k >= 0) play('place', s.board[k] === you);
          break;
        }
        case 'rps': if (s.last && (!p.last || s.last.round !== p.last.round)) play(s.last.result === 'draw' ? 'tick' : s.last.result === you ? 'correct' : 'wrong'); break;
        case 'numbermatch':
          if (s.scores[0] + s.scores[1] > p.scores[0] + p.scores[1]) play('correct');
          else if (s.lock && !p.lock) play('wrong');
          else if (s.flipped.length > p.flipped.length) play('flip');
          break;
        case 'reaction':
          if (s.phase !== p.phase) { if (s.phase === 'go') play('go'); else if (s.phase === 'result') play(s.last?.by === you ? 'correct' : 'wrong'); }
          break;
        case 'mathblitz': if (s.seq !== p.seq && s.last) play(s.last.ok ? 'correct' : 'wrong'); break;
        case 'pig': if (s.seq !== p.seq) play(s.busted ? 'wrong' : s.total === 0 && p.total > 0 ? 'correct' : 'dice'); break;
        case 'molerush':
          if (s.phase === 'up' && p.phase !== 'up') play('pop');
          else if (s.last && s.last !== p.last && s.last.by !== null) play(s.last.by === you ? 'whack' : 'tick');
          break;
        case 'trivia':
          if (s.phase === 'ask' && (p.phase !== 'ask' || s.n !== p.n)) play('tick');
          else if (s.phase === 'reveal' && p.phase !== 'reveal') play(s.last?.by === you ? 'correct' : 'wrong');
          break;
        case 'highlow': if (s.seq !== p.seq) { play('flip'); if (s.last?.res === 'win') setTimeout(() => play('correct'), 180); else if (s.last?.res === 'lose') setTimeout(() => play('wrong'), 180); } break;
        default:
      }
    } catch {}
  }, [gameId, s, you]);
}

const VIEWS = { tictactoe: TicTacToe, rps: RPS, numbermatch: NumberMatch, connect4: Connect4, reaction: Reaction, typing: Typing, mathblitz: MathBlitz, pig: Pig, molerush: MoleRush, trivia: Trivia, gomoku: Gomoku, highlow: HighLow };

export default function GameView({ gameId, s, you, players, send, skew }) {
  useGameSfx(gameId, s, you);
  const V = VIEWS[gameId];
  return <V s={s} you={you} players={players} send={send} now={() => Date.now() + skew} />;
}
