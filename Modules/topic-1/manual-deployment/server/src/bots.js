// Bot brains. decide(gameId, rawState, botIndex, level, botMemory) -> { key, delay, action } | null
// The bot never reads the human's hidden current choice (e.g. a pending Rock Paper Scissors pick).
const rnd = (n) => Math.floor(Math.random() * n);
const between = (a, b) => a + Math.random() * (b - a);
const pickOf = (a) => a[rnd(a.length)];
const by = (level, v) => v[{ easy: 0, medium: 1, hard: 2 }[level]];

/* ---------- Tic Tac Toe ---------- */
const LINES = [[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
function tttResult(b) {
  for (const [x, y, z] of LINES) if (b[x] !== null && b[x] === b[y] && b[y] === b[z]) return b[x];
  return b.every((c) => c !== null) ? 'draw' : null;
}
function tttMinimax(b, turn, me, depth) {
  const w = tttResult(b);
  if (w === 'draw') return 0;
  if (w !== null) return w === me ? 10 - depth : depth - 10;
  let best = turn === me ? -99 : 99;
  for (let i = 0; i < 9; i++) {
    if (b[i] !== null) continue;
    b[i] = turn;
    const sc = tttMinimax(b, 1 - turn, me, depth + 1);
    b[i] = null;
    best = turn === me ? Math.max(best, sc) : Math.min(best, sc);
  }
  return best;
}
function tttMove(s, me, level) {
  const b = [...s.board];
  const empty = b.map((_, i) => i).filter((i) => b[i] === null);
  const winning = (p) => empty.find((i) => { b[i] = p; const w = tttResult(b) === p; b[i] = null; return w; });
  if (level === 'hard') {
    let best = -99, moves = [];
    for (const i of empty) {
      b[i] = me; const sc = tttMinimax(b, 1 - me, me, 1); b[i] = null;
      if (sc > best) { best = sc; moves = [i]; } else if (sc === best) moves.push(i);
    }
    return pickOf(moves);
  }
  if (level === 'medium') {
    const w = winning(me); if (w !== undefined && Math.random() < 0.9) return w;
    const k = winning(1 - me); if (k !== undefined && Math.random() < 0.8) return k;
    if (b[4] === null && Math.random() < 0.6) return 4;
    return pickOf(empty);
  }
  const w = winning(me);
  if (w !== undefined && Math.random() < 0.4) return w;
  return pickOf(empty);
}

/* ---------- Connect Four ---------- */
const dropRow = (b, c) => { for (let r = 5; r >= 0; r--) if (b[r * 7 + c] === null) return r; return -1; };
const DIRS = [[0, 1], [1, 0], [1, 1], [1, -1]];
function c4Win(b, p) {
  for (let r = 0; r < 6; r++) for (let c = 0; c < 7; c++) {
    if (b[r * 7 + c] !== p) continue;
    for (const [dr, dc] of DIRS) {
      let k = 1;
      while (k < 4) {
        const rr = r + dr * k, cc = c + dc * k;
        if (rr < 0 || rr > 5 || cc < 0 || cc > 6 || b[rr * 7 + cc] !== p) break;
        k++;
      }
      if (k === 4) return true;
    }
  }
  return false;
}
function c4Eval(b, p) {
  const o = 1 - p; let sc = 0;
  for (let r = 0; r < 6; r++) for (let c = 0; c < 7; c++) for (const [dr, dc] of DIRS) {
    const er = r + dr * 3, ec = c + dc * 3;
    if (er < 0 || er > 5 || ec < 0 || ec > 6) continue;
    let mp = 0, mo = 0;
    for (let k = 0; k < 4; k++) { const v = b[(r + dr * k) * 7 + c + dc * k]; if (v === p) mp++; else if (v === o) mo++; }
    if (mo === 0) { if (mp === 3) sc += 6; else if (mp === 2) sc += 2; }
    else if (mp === 0) { if (mo === 3) sc -= 7; else if (mo === 2) sc -= 1; }
  }
  for (let r = 0; r < 6; r++) if (b[r * 7 + 3] === p) sc += 3;
  return sc;
}
function c4Search(b, depth, alpha, beta, turn, me) {
  if (c4Win(b, me)) return 100000 + depth;
  if (c4Win(b, 1 - me)) return -100000 - depth;
  const cols = [3, 2, 4, 1, 5, 0, 6].filter((c) => b[c] === null);
  if (!cols.length) return 0;
  if (depth === 0) return c4Eval(b, me);
  let v = turn === me ? -Infinity : Infinity;
  for (const c of cols) {
    const r = dropRow(b, c);
    b[r * 7 + c] = turn;
    const sc = c4Search(b, depth - 1, alpha, beta, 1 - turn, me);
    b[r * 7 + c] = null;
    if (turn === me) { v = Math.max(v, sc); alpha = Math.max(alpha, v); } else { v = Math.min(v, sc); beta = Math.min(beta, v); }
    if (alpha >= beta) break;
  }
  return v;
}
function c4Move(s, me, level) {
  const b = [...s.board];
  const cols = [0, 1, 2, 3, 4, 5, 6].filter((c) => b[c] === null);
  const winning = (p) => cols.find((c) => { const r = dropRow(b, c); b[r * 7 + c] = p; const w = c4Win(b, p); b[r * 7 + c] = null; return w; });
  if (level === 'easy') { const w = winning(me); if (w !== undefined && Math.random() < 0.5) return w; return pickOf(cols); }
  if (level === 'medium') {
    const w = winning(me); if (w !== undefined) return w;
    const k = winning(1 - me); if (k !== undefined && Math.random() < 0.85) return k;
    const safe = cols.filter((c) => {
      const r = dropRow(b, c); b[r * 7 + c] = me; let bad = false;
      if (r > 0) { b[(r - 1) * 7 + c] = 1 - me; bad = c4Win(b, 1 - me); b[(r - 1) * 7 + c] = null; }
      b[r * 7 + c] = null; return !bad;
    });
    const pool = safe.length ? safe : cols;
    return pickOf(pool.flatMap((c) => Array(4 - Math.abs(3 - c)).fill(c)));
  }
  let best = -Infinity, bestCol = cols[0];
  for (const c of [3, 2, 4, 1, 5, 0, 6]) {
    if (b[c] !== null) continue;
    const r = dropRow(b, c); b[r * 7 + c] = me;
    const sc = c4Search(b, 4, -Infinity, Infinity, 1 - me, me);
    b[r * 7 + c] = null;
    if (sc > best) { best = sc; bestCol = c; }
  }
  return bestCol;
}


/* ---------- Five in a Row ---------- */
const GN = 9;
const GDIR = [[0, 1], [1, 0], [1, 1], [1, -1]];
function gmScore(b, idx, p) {
  const r0 = Math.floor(idx / GN), c0 = idx % GN;
  let total = 0;
  for (const [dr, dc] of GDIR) {
    let cnt = 1, open = 0;
    for (const sg of [1, -1]) {
      let r = r0 + dr * sg, c = c0 + dc * sg;
      while (r >= 0 && r < GN && c >= 0 && c < GN && b[r * GN + c] === p) { cnt++; r += dr * sg; c += dc * sg; }
      if (r >= 0 && r < GN && c >= 0 && c < GN && b[r * GN + c] === null) open++;
    }
    total += cnt >= 5 ? 100000 : cnt === 4 ? (open === 2 ? 10000 : open === 1 ? 1500 : 0) : cnt === 3 ? (open === 2 ? 1200 : open === 1 ? 120 : 0) : cnt === 2 ? (open === 2 ? 100 : open === 1 ? 10 : 0) : 1;
  }
  return total;
}
function gmMove(s, me, level) {
  const b = s.board;
  const empty = b.map((_, i) => i).filter((i) => b[i] === null);
  if (empty.length === GN * GN) return 40;
  const near = empty.filter((i) => {
    const r = Math.floor(i / GN), c = i % GN;
    for (let dr = -2; dr <= 2; dr++) for (let dc = -2; dc <= 2; dc++) {
      const rr = r + dr, cc = c + dc;
      if (rr >= 0 && rr < GN && cc >= 0 && cc < GN && b[rr * GN + cc] !== null) return true;
    }
    return false;
  });
  const pool = near.length ? near : empty;
  if (level === 'easy') {
    const w = pool.find((i) => gmScore(b, i, me) >= 100000);
    if (w !== undefined && Math.random() < 0.5) return w;
    return pickOf(pool);
  }
  const defense = level === 'hard' ? 1.05 : 0.8, noise = level === 'hard' ? 0.05 : 0.4;
  let best = -1, pick = pool[0];
  for (const i of pool) {
    const sc = (gmScore(b, i, me) + defense * gmScore(b, i, 1 - me)) * (1 + (Math.random() - 0.5) * noise);
    if (sc > best) { best = sc; pick = i; }
  }
  return pick;
}

const COUNTER = { rock: 'paper', paper: 'scissors', scissors: 'rock' };
const topOf = (counts) => Object.keys(counts).sort((a, c) => counts[c] - counts[a])[0];

function decide(gameId, s, me, level, b) {
  switch (gameId) {
    case 'tictactoe': {
      if (s.winner !== null || s.turn !== me) return null;
      const key = 'ttt' + s.board.filter((x) => x !== null).length;
      if (b.timer && b.key === key) return { key };
      return { key, delay: between(600, 1200), action: { type: 'move', cell: tttMove(s, me, level) } };
    }
    case 'connect4': {
      if (s.winner !== null || s.turn !== me) return null;
      const key = 'c4' + s.board.filter((x) => x !== null).length;
      if (b.timer && b.key === key) return { key };
      return { key, delay: between(700, 1400), action: { type: 'drop', col: c4Move(s, me, level) } };
    }
    case 'rps': {
      if (s.winner !== null || s.picks[me]) return null;
      if (s.last && b.lastRound !== s.last.round) { b.lastRound = s.last.round; b.hist.push(s.last.picks[1 - me]); }
      const h = b.hist;
      let choice = pickOf(['rock', 'paper', 'scissors']);
      if (level === 'medium' && h.length >= 2 && Math.random() < 0.6) {
        const c = { rock: 0, paper: 0, scissors: 0 }; h.forEach((x) => c[x]++);
        choice = COUNTER[topOf(c)];
      } else if (level === 'hard' && h.length >= 2 && Math.random() < 0.8) {
        const last = h[h.length - 1];
        const next = { rock: 0, paper: 0, scissors: 0 }; let any = false;
        for (let i = 0; i < h.length - 1; i++) if (h[i] === last) { next[h[i + 1]]++; any = true; }
        const freq = { rock: 0, paper: 0, scissors: 0 }; h.forEach((x) => freq[x]++);
        choice = COUNTER[topOf(any ? next : freq)];
      }
      return { key: 'rps' + s.round, delay: between(700, 1600), action: { type: 'pick', choice } };
    }
    case 'numbermatch': {
      b.mem = b.mem || {};
      s.flipped.forEach((i) => { b.mem[i] = s.cards[i].v; });
      if (s.winner !== null || s.turn !== me || s.lock) return null;
      const recall = by(level, [0.25, 0.6, 0.95]);
      const free = s.cards.map((_, i) => i).filter((i) => s.cards[i].by === null && !s.flipped.includes(i));
      let idx;
      if (s.flipped.length === 1) {
        const f = s.flipped[0], v = s.cards[f].v;
        const k = Object.keys(b.mem).map(Number).find((i) => i !== f && s.cards[i].by === null && b.mem[i] === v);
        if (k !== undefined && Math.random() < recall) idx = k;
      } else {
        const seen = {}; let pair;
        for (const i of Object.keys(b.mem).map(Number)) {
          if (s.cards[i].by !== null) continue;
          const v = b.mem[i];
          if (seen[v] !== undefined) { pair = seen[v]; break; }
          seen[v] = i;
        }
        if (pair !== undefined && Math.random() < recall) idx = pair;
      }
      if (idx === undefined) {
        const unknown = free.filter((i) => b.mem[i] === undefined);
        idx = pickOf(unknown.length ? unknown : free);
      }
      const [lo, hi] = by(level, [[1100, 1800], [800, 1300], [500, 900]]);
      return { key: `nm${s.flipped.length}:${s.scores.join()}:${s.turn}`, delay: between(lo, hi), action: { type: 'flip', idx } };
    }
    case 'reaction': {
      if (s.winner !== null) return null;
      if (s.phase === 'go') {
        const [lo, hi] = by(level, [[550, 950], [330, 520], [210, 320]]);
        return { key: 'rxg' + s.round, delay: between(lo, hi), action: { type: 'tap' } };
      }
      if (s.phase === 'wait') {
        b.decided = b.decided || {};
        if (b.decided[s.round] === undefined) b.decided[s.round] = level === 'easy' && Math.random() < 0.15;
        if (b.decided[s.round]) return { key: 'rxw' + s.round, delay: between(700, 1300), action: { type: 'tap' } };
      }
      return null;
    }
    case 'typing': {
      if (s.winner !== null) return null;
      if (!b.cps) b.cps = by(level, [1.6, 3.3, 5.8]) * between(0.85, 1.15);
      const el = Math.max(0, Date.now() - s.startsAt) / 1000;
      const n = Math.min(s.text.length, Math.floor(el * b.cps));
      return { key: 'ty', delay: 250, action: n > 0 ? { type: 'progress', typed: s.text.slice(0, n) } : { type: 'noop' } };
    }
    case 'mathblitz': {
      if (s.winner !== null) return null;
      const [lo, hi] = by(level, [[4000, 8000], [2500, 4800], [1500, 3000]]);
      const ok = Math.random() < by(level, [0.55, 0.8, 0.95]);
      const lock = Math.max(0, s.lockedUntil[me] - Date.now());
      return { key: 'mb' + s.qn, delay: between(lo, hi) + lock, action: { type: 'answer', value: String(ok ? s.q.ans : s.q.ans + 1 + rnd(5)) } };
    }
    case 'pig': {
      if (s.winner !== null || s.turn !== me) return null;
      const my = s.scores[me], opp = s.scores[1 - me];
      let hold = false;
      if (s.total > 0) {
        if (my + s.total >= 50) hold = true;
        else if (level === 'easy') hold = s.total >= 5 + rnd(12);
        else if (level === 'medium') hold = s.total >= 20;
        else hold = s.total >= (opp >= 40 ? 30 : my - opp >= 15 ? 16 : 21);
      }
      return { key: `pig${s.seq}:${s.turn}`, delay: between(900, 1500), action: { type: hold ? 'hold' : 'roll' } };
    }

    case 'molerush': {
      if (s.winner !== null || s.phase !== 'up') return null;
      b.md = b.md || {};
      if (b.md[s.round] === undefined) b.md[s.round] = Math.random() < by(level, [0.75, 0.9, 1]);
      if (!b.md[s.round]) return null;
      const [lo, hi] = by(level, [[600, 950], [380, 600], [240, 360]]);
      return { key: 'mr' + s.round, delay: between(lo, hi), action: { type: 'hit', idx: s.hole } };
    }
    case 'trivia': {
      if (s.winner !== null || s.phase !== 'ask' || s.locked[me] || !s.cur) return null;
      const [lo, hi] = by(level, [[4000, 8000], [2500, 5000], [1500, 3000]]);
      const ok = Math.random() < by(level, [0.5, 0.75, 0.92]);
      const wrong = [0, 1, 2, 3].filter((k) => k !== s.cur.c);
      return { key: 'tv' + s.n, delay: between(lo, hi), action: { type: 'answer', choice: ok ? s.cur.c : pickOf(wrong) } };
    }
    case 'gomoku': {
      if (s.winner !== null || s.turn !== me) return null;
      const key = 'gm' + s.board.filter((x) => x !== null).length;
      if (b.timer && b.key === key) return { key };
      return { key, delay: between(700, 1400), action: { type: 'place', cell: gmMove(s, me, level) } };
    }
    case 'highlow': {
      if (s.winner !== null || s.turn !== me) return null;
      // uses only the visible current card, never the hidden next one
      const best = s.cur < 7 ? 'higher' : s.cur > 7 ? 'lower' : pickOf(['higher', 'lower']);
      const flip = Math.random() > by(level, [0.6, 0.85, 1]);
      const guess = flip ? (best === 'higher' ? 'lower' : 'higher') : best;
      return { key: `hl${s.seq}:${s.turn}`, delay: between(900, 1500), action: { type: guess } };
    }
    default: return null;
  }
}

module.exports = { decide, LEVELS: ['easy', 'medium', 'hard'] };
