// Server-authoritative game engines.
// Each game: create(players, ctx) -> state, act(state, playerIndex, action, ctx) mutates state,
// view(state, playerIndex) -> what that player may see. state.winner: null | 0 | 1 | 'draw'.
const rnd = (n) => Math.floor(Math.random() * n);
const shuffle = (a) => {
  for (let i = a.length - 1; i > 0; i--) {
    const j = rnd(i + 1);
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};
const byScore = (s) => (s[0] === s[1] ? 'draw' : s[0] > s[1] ? 0 : 1);

/* 1. Tic Tac Toe */
const LINES = [[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
const tictactoe = {
  create: () => ({ board: Array(9).fill(null), turn: 0, winner: null, line: null }),
  act(s, i, a) {
    if (a.type !== 'move' || s.winner !== null || s.turn !== i) return;
    const c = a.cell;
    if (!Number.isInteger(c) || c < 0 || c > 8 || s.board[c] !== null) return;
    s.board[c] = i;
    const w = LINES.find((l) => l.every((x) => s.board[x] === i));
    if (w) { s.winner = i; s.line = w; }
    else if (s.board.every((x) => x !== null)) s.winner = 'draw';
    else s.turn = 1 - i;
  },
  view: (s) => s,
};

/* 2. Rock Paper Scissors (first to 3) */
const BEATS = { rock: 'scissors', paper: 'rock', scissors: 'paper' };
const rps = {
  create: () => ({ picks: [null, null], scores: [0, 0], round: 1, last: null, winner: null }),
  act(s, i, a) {
    if (a.type !== 'pick' || s.winner !== null || s.picks[i]) return;
    if (!BEATS[a.choice]) return;
    s.picks[i] = a.choice;
    if (s.picks[0] && s.picks[1]) {
      const [p, q] = s.picks;
      const result = p === q ? 'draw' : BEATS[p] === q ? 0 : 1;
      if (result !== 'draw') s.scores[result]++;
      s.last = { picks: [p, q], result, round: s.round };
      s.picks = [null, null];
      s.round++;
      if (s.scores[0] >= 3) s.winner = 0;
      else if (s.scores[1] >= 3) s.winner = 1;
    }
  },
  view: (s, i) => ({ ...s, picks: s.picks.map((p, k) => (k === i ? p : p ? 'hidden' : null)) }),
};

/* 3. Number Match - timed memory pairs, 90 seconds, extra turn on a match */
const NM_TIME = 90000;
const numbermatch = {
  create(_, ctx) {
    const vals = shuffle([...Array(99).keys()].map((x) => x + 1)).slice(0, 8);
    const cards = shuffle([...vals, ...vals]).map((v) => ({ v, by: null }));
    const s = { cards, flipped: [], turn: 0, scores: [0, 0], lock: false, winner: null, endsAt: Date.now() + NM_TIME };
    ctx.schedule(NM_TIME, () => {
      if (s.winner === null) { s.winner = byScore(s.scores); ctx.sync(); }
    });
    return s;
  },
  act(s, i, a, ctx) {
    if (a.type !== 'flip' || s.winner !== null || s.lock || s.turn !== i) return;
    const k = a.idx;
    if (!Number.isInteger(k) || !s.cards[k] || s.cards[k].by !== null || s.flipped.includes(k)) return;
    s.flipped.push(k);
    if (s.flipped.length === 2) {
      const [x, y] = s.flipped;
      if (s.cards[x].v === s.cards[y].v) {
        s.cards[x].by = s.cards[y].by = i;
        s.scores[i]++;
        s.flipped = [];
        if (s.cards.every((c) => c.by !== null)) s.winner = byScore(s.scores);
      } else {
        s.lock = true;
        ctx.schedule(1000, () => { s.flipped = []; s.lock = false; s.turn = 1 - s.turn; ctx.sync(); });
      }
    }
  },
  view: (s) => ({
    ...s,
    cards: s.cards.map((c, k) => ({ v: c.by !== null || s.flipped.includes(k) ? c.v : null, by: c.by })),
  }),
};

/* 4. Connect Four */
const connect4 = {
  create: () => ({ board: Array(42).fill(null), turn: 0, winner: null, line: null, lastMove: null }),
  act(s, i, a) {
    if (a.type !== 'drop' || s.winner !== null || s.turn !== i) return;
    const c = a.col;
    if (!Number.isInteger(c) || c < 0 || c > 6) return;
    let r = 5;
    while (r >= 0 && s.board[r * 7 + c] !== null) r--;
    if (r < 0) return;
    s.board[r * 7 + c] = i;
    s.lastMove = r * 7 + c;
    for (const [dr, dc] of [[0,1],[1,0],[1,1],[1,-1]]) {
      const line = [r * 7 + c];
      for (const sg of [1, -1]) {
        let rr = r + dr * sg, cc = c + dc * sg;
        while (rr >= 0 && rr < 6 && cc >= 0 && cc < 7 && s.board[rr * 7 + cc] === i) {
          line.push(rr * 7 + cc); rr += dr * sg; cc += dc * sg;
        }
      }
      if (line.length >= 4) { s.winner = i; s.line = line; return; }
    }
    if (s.board.every((x) => x !== null)) s.winner = 'draw';
    else s.turn = 1 - i;
  },
  view: (s) => s,
};

/* 5. Reaction Duel (first to 3, false start loses the round) */
function reactionRound(s, ctx) {
  s.round++; s.phase = 'wait'; s.goAt = null;
  ctx.schedule(1500 + rnd(3000), () => { s.phase = 'go'; s.goAt = Date.now(); ctx.sync(); });
  ctx.sync();
}
const reaction = {
  create(_, ctx) {
    const s = { phase: 'ready', scores: [0, 0], round: 0, last: null, goAt: null, winner: null };
    ctx.schedule(1500, () => reactionRound(s, ctx));
    return s;
  },
  act(s, i, a, ctx) {
    if (a.type !== 'tap' || s.winner !== null || (s.phase !== 'wait' && s.phase !== 'go')) return;
    const falseStart = s.phase === 'wait';
    const scorer = falseStart ? 1 - i : i;
    s.scores[scorer]++;
    s.last = { by: scorer, ms: falseStart ? null : Date.now() - s.goAt, falseStart, round: s.round };
    s.phase = 'result';
    if (s.scores[scorer] >= 3) { s.winner = scorer; return; }
    ctx.schedule(2000, () => reactionRound(s, ctx));
  },
  view: (s) => s,
};

/* 6. Typing Race (60s, first to finish the sentence) */
const TEXTS = [
  'The neon sun sinks behind the palm trees as the city lights flicker to life.',
  'Fast hands and a calm mind win more races than a heavy foot on the pedal.',
  'Every great player was once a beginner who refused to quit after losing.',
  'Midnight on the coast, engines humming, and nobody is slowing down tonight.',
  'Practice makes progress, and progress makes the next victory feel inevitable.',
];
const TYPE_TIME = 60000, TYPE_DELAY = 4000;
const typing = {
  create(_, ctx) {
    const s = { text: TEXTS[rnd(TEXTS.length)], progress: [0, 0], winner: null, startsAt: Date.now() + TYPE_DELAY, endsAt: Date.now() + TYPE_DELAY + TYPE_TIME };
    ctx.schedule(TYPE_DELAY + TYPE_TIME, () => {
      if (s.winner === null) { s.winner = byScore(s.progress); ctx.sync(); }
    });
    return s;
  },
  act(s, i, a) {
    if (a.type !== 'progress' || s.winner !== null || Date.now() < s.startsAt) return;
    const t = String(a.typed || '').slice(0, s.text.length);
    let n = 0;
    while (n < t.length && t[n] === s.text[n]) n++;
    s.progress[i] = n;
    if (n === s.text.length) s.winner = i;
  },
  view: (s) => s,
};

/* 7. Math Blitz (first to 7 correct answers) */
function mathQ() {
  const op = ['+', '-', '×'][rnd(3)];
  const a = op === '×' ? 2 + rnd(11) : 10 + rnd(90);
  const b = op === '×' ? 2 + rnd(11) : 5 + rnd(60);
  return { text: `${a} ${op} ${b}`, ans: op === '+' ? a + b : op === '-' ? a - b : a * b };
}
const mathblitz = {
  create: () => ({ q: mathQ(), qn: 1, scores: [0, 0], lockedUntil: [0, 0], last: null, seq: 0, winner: null }),
  act(s, i, a) {
    if (a.type !== 'answer' || s.winner !== null || Date.now() < s.lockedUntil[i]) return;
    if (a.value === '' || a.value === null || !Number.isFinite(Number(a.value))) return;
    s.seq++;
    if (Number(a.value) === s.q.ans) {
      s.scores[i]++;
      s.last = { by: i, ans: s.q.ans, ok: true };
      if (s.scores[i] >= 7) s.winner = i;
      else { s.q = mathQ(); s.qn++; }
    } else {
      s.lockedUntil[i] = Date.now() + 1200;
      s.last = { by: i, ok: false };
    }
  },
  view: (s) => ({ ...s, q: { text: s.q.text } }),
};

/* 8. Pig Dice (first to 50) */
const pig = {
  create: () => ({ scores: [0, 0], turn: 0, total: 0, roll: null, seq: 0, busted: false, winner: null }),
  act(s, i, a) {
    if (s.winner !== null || s.turn !== i) return;
    if (a.type === 'roll') {
      const d = 1 + rnd(6);
      s.roll = d; s.seq++;
      if (d === 1) { s.total = 0; s.busted = true; s.turn = 1 - i; }
      else { s.busted = false; s.total += d; }
    } else if (a.type === 'hold' && s.total > 0) {
      s.scores[i] += s.total; s.total = 0; s.busted = false; s.seq++;
      if (s.scores[i] >= 50) s.winner = i;
      else s.turn = 1 - i;
    }
  },
  view: (s) => s,
};

const META = {
  tictactoe: { name: 'Tic Tac Toe' }, rps: { name: 'Rock Paper Scissors' }, numbermatch: { name: 'Number Match' },
  connect4: { name: 'Connect Four' }, reaction: { name: 'Reaction Duel' }, typing: { name: 'Typing Race' },
  mathblitz: { name: 'Math Blitz' }, pig: { name: 'Pig Dice' },
};
const GAMES = { tictactoe, rps, numbermatch, connect4, reaction, typing, mathblitz, pig };
Object.keys(GAMES).forEach((k) => (GAMES[k].meta = META[k]));

module.exports = { GAMES };
