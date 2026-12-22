const jwt = require('jsonwebtoken');
const { pool } = require('./db');
const { GAMES } = require('./games');
const BOTS = require('./bots');

const rooms = new Map(); // code -> room
const online = new Map(); // userId -> open socket count
const BOT_ID = -1;

const genCode = () => {
  const c = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let s;
  do { s = Array.from({ length: 5 }, () => c[Math.floor(Math.random() * c.length)]).join(''); } while (rooms.has(s));
  return s;
};
const cap = (s) => s[0].toUpperCase() + s.slice(1);

function attach(io) {
  const pub = (r) => ({
    code: r.code, gameId: r.gameId, status: r.status, hostId: r.hostId, winner: r.winner, rematch: [...r.rematch],
    bot: r.bot ? r.bot.level : null,
    players: r.players.map((p) => ({ id: p.id, username: p.username, connected: p.connected, left: !!p.left, isBot: !!p.isBot })),
  });
  const emitRoom = (r) => io.to('room:' + r.code).emit('room:update', pub(r));
  const emitState = (r) => {
    if (!r.state) return;
    r.players.forEach((p, i) => {
      if (p.isBot) return;
      io.to('u:' + p.id).emit('game:state', { code: r.code, you: i, now: Date.now(), state: GAMES[r.gameId].view(r.state, i) });
    });
  };
  const clearTimers = (r) => {
    r.timers.forEach(clearTimeout); r.timers = [];
    if (r.bot) { clearTimeout(r.bot.timer); r.bot.timer = null; r.bot.key = null; }
  };
  const findRoomOf = (uid) => { for (const r of rooms.values()) if (r.players.some((p) => p.id === uid && !p.left)) return r; };

  const ctxFor = (r) => ({
    schedule: (ms, fn) => {
      const t = setTimeout(() => { if (r.status === 'playing') fn(); }, ms);
      r.timers.push(t);
    },
    sync: () => sync(r),
  });

  function scheduleBot(r) {
    const b = r.bot;
    if (!b || r.status !== 'playing' || !r.state) return;
    const d = BOTS.decide(r.gameId, r.state, b.idx, b.level, b);
    if (!d) { clearTimeout(b.timer); b.timer = null; b.key = null; return; }
    if (b.timer && b.key === d.key) return; // same decision already pending
    clearTimeout(b.timer);
    b.key = d.key;
    b.timer = setTimeout(() => {
      b.timer = null;
      if (r.status !== 'playing') return;
      try { GAMES[r.gameId].act(r.state, b.idx, d.action, ctxFor(r)); } catch (e) { console.error('bot error', e); }
      sync(r);
    }, d.delay);
  }

  function sync(r) {
    emitState(r);
    if (r.status === 'playing' && r.state && r.state.winner !== null) finish(r);
    else scheduleBot(r);
  }

  async function finish(r) {
    r.status = 'finished';
    clearTimers(r);
    r.winner = r.state.winner;
    emitRoom(r);
    if (r.bot) return; // bot games are practice: no ranking or history
    const [a, b] = r.players;
    const w = r.winner;
    try {
      await pool.query('insert into matches (game_id, player1, player2, winner, result) values ($1,$2,$3,$4,$5)',
        [r.gameId, a.id, b.id, w === 'draw' ? null : r.players[w].id, w === 'draw' ? 'draw' : 'win']);
      if (w === 'draw') await pool.query('update users set draws = draws + 1 where id = any($1)', [[a.id, b.id]]);
      else {
        await pool.query('update users set wins = wins + 1 where id = $1', [r.players[w].id]);
        await pool.query('update users set losses = losses + 1 where id = $1', [r.players[1 - w].id]);
      }
    } catch (e) { console.error('record match failed', e.message); }
    r.players.forEach((p) => io.to('u:' + p.id).emit('stats:update'));
  }

  function startGame(r) {
    clearTimers(r);
    if (r.bot) Object.assign(r.bot, { mem: {}, hist: [], lastRound: null, cps: null, decided: {}, md: {} });
    r.status = 'playing'; r.winner = null; r.rematch = new Set();
    r.state = GAMES[r.gameId].create(r.players, ctxFor(r));
    emitRoom(r);
    emitState(r);
    scheduleBot(r);
  }

  function removeIfEmpty(r) {
    if (r.status !== 'playing' && !r.players.some((p) => !p.isBot && !p.left && p.connected)) {
      clearTimers(r);
      r.players.forEach((p) => clearTimeout(p.dc));
      rooms.delete(r.code);
      return true;
    }
    return false;
  }

  function leave(r, uid) {
    const i = r.players.findIndex((p) => p.id === uid);
    if (i < 0) return;
    const p = r.players[i];
    clearTimeout(p.dc);
    io.in('u:' + uid).socketsLeave('room:' + r.code);
    if (r.bot) { clearTimers(r); rooms.delete(r.code); return; } // practice room dies with its human
    if (r.status === 'playing') {
      p.left = true; p.connected = false;
      r.state.winner = 1 - i;
      sync(r);
    } else if (r.status === 'finished') {
      p.left = true; p.connected = false;
    } else {
      r.players.splice(i, 1);
      if (r.hostId === uid && r.players[0]) r.hostId = r.players[0].id;
    }
    if (!removeIfEmpty(r)) emitRoom(r);
  }

  async function notifyFriends(uid) {
    try {
      const { rows } = await pool.query(
        `select case when requester = $1 then addressee else requester end as fid
           from friendships where status = 'accepted' and (requester = $1 or addressee = $1)`, [uid]);
      rows.forEach((x) => io.to('u:' + x.fid).emit('presence'));
    } catch (e) { console.error(e.message); }
  }

  io.use((socket, next) => {
    try {
      const p = jwt.verify(socket.handshake.auth?.token, process.env.JWT_SECRET);
      socket.user = { id: p.id, username: p.username };
      next();
    } catch { next(new Error('unauthorized')); }
  });

  io.on('connection', (socket) => {
    const u = socket.user;
    socket.join('u:' + u.id);
    online.set(u.id, (online.get(u.id) || 0) + 1);
    if (online.get(u.id) === 1) notifyFriends(u.id);

    socket.on('room:create', ({ gameId, bot } = {}, ack) => {
      if (!GAMES[gameId]) return ack?.({ error: 'Unknown game' });
      if (bot && !BOTS.LEVELS.includes(bot)) return ack?.({ error: 'Unknown bot level' });
      const old = findRoomOf(u.id);
      if (old) leave(old, u.id);
      const players = [{ id: u.id, username: u.username, connected: true }];
      if (bot) players.push({ id: BOT_ID, username: `Bot · ${cap(bot)}`, connected: true, isBot: true });
      const r = {
        code: genCode(), gameId, status: 'waiting', hostId: u.id, winner: null, state: null,
        rematch: new Set(), timers: [], players,
        bot: bot ? { level: bot, idx: 1, timer: null, key: null, mem: {}, hist: [], decided: {} } : null,
      };
      rooms.set(r.code, r);
      socket.join('room:' + r.code);
      emitRoom(r);
      ack?.({ ok: true, code: r.code });
    });

    socket.on('room:join', ({ code } = {}, ack) => {
      const c = String(code || '').toUpperCase().trim();
      const r = rooms.get(c);
      if (!r) return ack?.({ error: 'Room not found. Check the code and try again.' });
      let p = r.players.find((x) => x.id === u.id && !x.left);
      if (!p) {
        if (r.status !== 'waiting') return ack?.({ error: 'That game has already started' });
        if (r.players.length >= 2) return ack?.({ error: 'Room is full' });
        const other = findRoomOf(u.id);
        if (other && other !== r) leave(other, u.id);
        p = { id: u.id, username: u.username, connected: true };
        r.players.push(p);
      }
      p.connected = true;
      clearTimeout(p.dc);
      socket.join('room:' + c);
      if (r.bot && r.status === 'waiting') startGame(r); // practice rooms start as soon as you arrive
      else { emitRoom(r); emitState(r); }
      ack?.({ ok: true });
    });

    socket.on('room:leave', ({ code } = {}) => {
      const r = rooms.get(String(code || '').toUpperCase());
      if (r) leave(r, u.id);
    });

    socket.on('room:start', ({ code } = {}) => {
      const r = rooms.get(code);
      if (!r || r.hostId !== u.id || r.status !== 'waiting') return;
      if (r.players.length !== 2 || !r.players.every((p) => p.connected)) return;
      startGame(r);
    });

    socket.on('room:rematch', ({ code } = {}) => {
      const r = rooms.get(code);
      if (!r || r.status !== 'finished' || r.players.some((p) => p.left)) return;
      if (!r.players.some((p) => p.id === u.id)) return;
      if (r.bot) return startGame(r);
      r.rematch.add(u.id);
      if (r.rematch.size === 2) startGame(r); else emitRoom(r);
    });

    socket.on('game:action', ({ code, action } = {}) => {
      const r = rooms.get(code);
      if (!r || r.status !== 'playing' || !action || typeof action !== 'object') return;
      const i = r.players.findIndex((p) => p.id === u.id);
      if (i < 0) return;
      try { GAMES[r.gameId].act(r.state, i, action, ctxFor(r)); } catch (e) { console.error(e); }
      sync(r);
    });

    socket.on('emote', ({ code, emoji } = {}) => {
      const r = rooms.get(code);
      if (!r || !r.players.some((p) => p.id === u.id)) return;
      if (!['🔥', '😂', '😎', '👏', '😡', '💀'].includes(emoji)) return;
      io.to('room:' + code).emit('emote', { from: u.id, emoji, k: Math.random() });
    });

    socket.on('friend:invite', async ({ friendId, code } = {}, ack) => {
      const r = rooms.get(code);
      if (!r || !r.players.some((p) => p.id === u.id)) return ack?.({ error: 'Room not found' });
      if (r.bot) return ack?.({ error: 'Bot rooms are solo' });
      const { rows } = await pool.query(
        `select 1 from friendships where status = 'accepted' and
           ((requester = $1 and addressee = $2) or (requester = $2 and addressee = $1))`, [u.id, friendId]);
      if (!rows[0]) return ack?.({ error: 'You are not friends with that player' });
      if (!online.has(friendId)) return ack?.({ error: 'That friend is offline' });
      io.to('u:' + friendId).emit('invite', { from: { id: u.id, username: u.username }, code, gameId: r.gameId });
      ack?.({ ok: true });
    });

    socket.on('disconnect', () => {
      const n = (online.get(u.id) || 1) - 1;
      if (n > 0) { online.set(u.id, n); return; }
      online.delete(u.id);
      notifyFriends(u.id);
      const r = findRoomOf(u.id);
      if (!r) return;
      const p = r.players.find((x) => x.id === u.id);
      p.connected = false;
      emitRoom(r);
      p.dc = setTimeout(() => { if (!p.connected && rooms.has(r.code)) leave(r, u.id); }, r.status === 'playing' ? 30000 : 15000);
    });
  });
}

module.exports = { attach, online, rooms };
