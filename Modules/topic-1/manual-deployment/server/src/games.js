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


/* 9. Mole Rush (realtime, 20 moles, first to whack scores) */
const MR_TOTAL = 20;
function moleSpawn(s, ctx) {
  if (s.winner !== null) return;
  const id = ++s.seq;
  s.hole = rnd(9); s.phase = 'up'; s.upAt = Date.now(); s.round++;
  ctx.sync();
  ctx.schedule(900 + rnd(500), () => {
    if (s.seq === id && s.phase === 'up') { s.phase = 'down'; s.last = { by: null, hole: s.hole }; moleNext(s, ctx); }
  });
}
function moleNext(s, ctx) {
  if (s.round >= MR_TOTAL) { s.winner = byScore(s.scores); ctx.sync(); return; }
  ctx.sync();
  ctx.schedule(500 + rnd(700), () => moleSpawn(s, ctx));
}
const molerush = {
  create(_, ctx) {
    const s = { hole: null, phase: 'ready', round: 0, total: MR_TOTAL, scores: [0, 0], last: null, seq: 0, upAt: 0, winner: null };
    ctx.schedule(1500, () => moleSpawn(s, ctx));
    return s;
  },
  act(s, i, a, ctx) {
    if (a.type !== 'hit' || s.winner !== null || s.phase !== 'up' || a.idx !== s.hole) return;
    s.scores[i]++; s.last = { by: i, hole: s.hole, ms: Date.now() - s.upAt };
    s.phase = 'down'; s.seq++;
    moleNext(s, ctx);
  },
  view: (s) => s,
};

/* 10. Trivia Duel (10 questions, first correct answer scores, wrong answer locks you out) */
const TRIVIA = [
  ['Capital of Japan?', ['Tokyo', 'Kyoto', 'Osaka', 'Seoul'], 0], ['Largest planet in our solar system?', ['Jupiter', 'Saturn', 'Neptune', 'Earth'], 0],
  ['Which river flows through Paris?', ['Seine', 'Thames', 'Danube', 'Rhine'], 0], ['Who painted the Mona Lisa?', ['Leonardo da Vinci', 'Michelangelo', 'Raphael', 'Van Gogh'], 0],
  ['Fastest land animal?', ['Cheetah', 'Lion', 'Horse', 'Leopard'], 0], ['Chemical symbol for gold?', ['Au', 'Ag', 'Gd', 'Go'], 0],
  ['How many continents are there?', ['7', '5', '6', '8'], 0], ['Smallest prime number?', ['2', '1', '3', '0'], 0],
  ['Which planet is called the Red Planet?', ['Mars', 'Venus', 'Mercury', 'Jupiter'], 0], ['Capital of Australia?', ['Canberra', 'Sydney', 'Melbourne', 'Perth'], 0],
  ['How many sides does a hexagon have?', ['6', '5', '7', '8'], 0], ['Who wrote Romeo and Juliet?', ['William Shakespeare', 'Charles Dickens', 'Jane Austen', 'Mark Twain'], 0],
  ['Largest ocean on Earth?', ['Pacific', 'Atlantic', 'Indian', 'Arctic'], 0], ['Water boils at what temperature at sea level?', ['100 °C', '90 °C', '120 °C', '80 °C'], 0],
  ['Which gas do plants absorb from the air?', ['Carbon dioxide', 'Oxygen', 'Nitrogen', 'Helium'], 0], ['Capital of Bangladesh?', ['Dhaka', 'Chittagong', 'Rajshahi', 'Sylhet'], 0],
  ['National flower of Bangladesh?', ['Water lily', 'Rose', 'Lotus', 'Jasmine'], 0], ['Currency of Japan?', ['Yen', 'Won', 'Yuan', 'Ringgit'], 0],
  ['First person to walk on the Moon?', ['Neil Armstrong', 'Buzz Aldrin', 'Yuri Gagarin', 'Michael Collins'], 0], ['Binary 101 equals which decimal number?', ['5', '4', '6', '3'], 0],
  ['Which organ pumps blood around the body?', ['Heart', 'Liver', 'Lung', 'Kidney'], 0], ['Capital of Canada?', ['Ottawa', 'Toronto', 'Vancouver', 'Montreal'], 0],
  ['Which language is used to style web pages?', ['CSS', 'SQL', 'C++', 'Java'], 0], ['How many players are on the field for one football (soccer) team?', ['11', '9', '10', '12'], 0],
  ['The Great Wall is in which country?', ['China', 'Japan', 'India', 'Mongolia'], 0], ['Hardest natural substance?', ['Diamond', 'Gold', 'Iron', 'Quartz'], 0],
  ['Which planet is famous for its rings?', ['Saturn', 'Mars', 'Earth', 'Mercury'], 0], ['What does CPU stand for?', ['Central Processing Unit', 'Computer Power Unit', 'Core Program Utility', 'Central Program Unit'], 0],
  ['How many minutes are in one day?', ['1440', '1200', '1640', '2400'], 0], ['Largest mammal?', ['Blue whale', 'Elephant', 'Giraffe', 'Hippo'], 0],
  ['Square root of 144?', ['12', '14', '11', '16'], 0], ['Capital of Brazil?', ['Brasília', 'Rio de Janeiro', 'São Paulo', 'Salvador'], 0],
  ['Chemical symbol for oxygen?', ['O', 'Ox', 'Og', 'Om'], 0], ['In which year did World War II end?', ['1945', '1939', '1950', '1918'], 0],
  ['Who developed the theory of general relativity?', ['Albert Einstein', 'Isaac Newton', 'Nikola Tesla', 'Galileo'], 0], ['How many days are in a leap year?', ['366', '365', '364', '367'], 0],
];
const TV_TOTAL = 10, TV_TIME = 12000;
function triviaBuild(idx) {
  const [text, opts, c] = TRIVIA[idx];
  const order = shuffle(opts.map((_, k) => k));
  return { text, answers: order.map((k) => opts[k]), c: order.indexOf(c) };
}
function triviaAsk(s, ctx) {
  const id = ++s.seq;
  s.phase = 'ask'; s.locked = [false, false]; s.picks = [null, null]; s.last = null;
  s.deadline = Date.now() + TV_TIME; s.cur = triviaBuild(s.order[s.n]);
  ctx.sync();
  ctx.schedule(TV_TIME, () => { if (s.seq === id && s.phase === 'ask') { s.last = { by: null, timeout: true }; triviaReveal(s, ctx); } });
}
function triviaReveal(s, ctx) {
  s.phase = 'reveal';
  const id = ++s.seq;
  ctx.sync();
  ctx.schedule(1700, () => {
    if (s.seq !== id) return;
    s.n++;
    if (s.n >= TV_TOTAL) { s.winner = byScore(s.scores); ctx.sync(); } else triviaAsk(s, ctx);
  });
}
const trivia = {
  create(_, ctx) {
    const s = { order: shuffle([...TRIVIA.keys()]).slice(0, TV_TOTAL), n: 0, total: TV_TOTAL, scores: [0, 0], locked: [false, false], picks: [null, null], phase: 'ready', cur: null, deadline: 0, last: null, seq: 0, winner: null };
    ctx.schedule(1200, () => triviaAsk(s, ctx));
    return s;
  },
  act(s, i, a, ctx) {
    if (a.type !== 'answer' || s.winner !== null || s.phase !== 'ask' || s.locked[i]) return;
    if (!Number.isInteger(a.choice) || a.choice < 0 || a.choice > 3) return;
    s.picks[i] = a.choice;
    if (a.choice === s.cur.c) { s.scores[i]++; s.last = { by: i }; triviaReveal(s, ctx); }
    else { s.locked[i] = true; if (s.locked[0] && s.locked[1]) { s.last = { by: null }; triviaReveal(s, ctx); } }
  },
  view: (s, i) => ({
    ...s, order: undefined,
    cur: s.cur ? { text: s.cur.text, answers: s.cur.answers, c: s.phase === 'reveal' ? s.cur.c : null } : null,
    picks: s.phase === 'ask' ? s.picks.map((p, k) => (k === i ? p : null)) : s.picks,
  }),
};

/* 11. Five in a Row (9x9) */
const GN = 9;
function gomokuWin(b, cell, p) {
  const r0 = Math.floor(cell / GN), c0 = cell % GN;
  for (const [dr, dc] of [[0, 1], [1, 0], [1, 1], [1, -1]]) {
    const line = [cell];
    for (const sg of [1, -1]) {
      let r = r0 + dr * sg, c = c0 + dc * sg;
      while (r >= 0 && r < GN && c >= 0 && c < GN && b[r * GN + c] === p) { line.push(r * GN + c); r += dr * sg; c += dc * sg; }
    }
    if (line.length >= 5) return line;
  }
  return null;
}
const gomoku = {
  create: () => ({ board: Array(GN * GN).fill(null), turn: 0, winner: null, line: null, lastMove: null }),
  act(s, i, a) {
    if (a.type !== 'place' || s.winner !== null || s.turn !== i) return;
    const c = a.cell;
    if (!Number.isInteger(c) || c < 0 || c >= GN * GN || s.board[c] !== null) return;
    s.board[c] = i; s.lastMove = c;
    const line = gomokuWin(s.board, c, i);
    if (line) { s.winner = i; s.line = line; }
    else if (s.board.every((x) => x !== null)) s.winner = 'draw';
    else s.turn = 1 - i;
  },
  view: (s) => s,
};

/* 12. High or Low (first to 7 correct calls; the next card stays hidden) */
const highlow = {
  create: () => ({ cur: 1 + rnd(13), next: 1 + rnd(13), turn: 0, scores: [0, 0], last: null, seq: 0, winner: null }),
  act(s, i, a) {
    if (s.winner !== null || s.turn !== i || (a.type !== 'higher' && a.type !== 'lower')) return;
    const { cur, next } = s;
    const res = next === cur ? 'tie' : (next > cur) === (a.type === 'higher') ? 'win' : 'lose';
    if (res === 'win') s.scores[i]++;
    s.last = { by: i, guess: a.type, from: cur, to: next, res };
    s.seq++; s.cur = next; s.next = 1 + rnd(13);
    if (s.scores[i] >= 7) s.winner = i; else s.turn = 1 - i;
  },
  view: (s) => ({ ...s, next: undefined }),
};

const META = {
  tictactoe: { name: 'Tic Tac Toe' }, rps: { name: 'Rock Paper Scissors' }, numbermatch: { name: 'Number Match' },
  connect4: { name: 'Connect Four' }, reaction: { name: 'Reaction Duel' }, typing: { name: 'Typing Race' },
  mathblitz: { name: 'Math Blitz' }, pig: { name: 'Pig Dice' },
  molerush: { name: 'Mole Rush' }, trivia: { name: 'Trivia Duel' }, gomoku: { name: 'Five in a Row' }, highlow: { name: 'High or Low' },
};
const GAMES = { tictactoe, rps, numbermatch, connect4, reaction, typing, mathblitz, pig, molerush, trivia, gomoku, highlow };
Object.keys(GAMES).forEach((k) => (GAMES[k].meta = META[k]));

module.exports = { GAMES };
