const express = require('express');
const bcrypt = require('bcryptjs');
const crypto = require('crypto');
const { pool } = require('./db');
const { sign, requireAuth } = require('./auth');
const { online } = require('./sockets');

const r = express.Router();
const wrap = (fn) => (req, res, next) => fn(req, res, next).catch(next);
const friendCode = () => crypto.randomBytes(3).toString('hex').toUpperCase();
const USER_COLS = 'id, username, friend_code, wins, losses, draws';

r.post('/auth/register', wrap(async (req, res) => {
  const { username, password } = req.body || {};
  if (!/^[A-Za-z0-9_]{3,16}$/.test(username || '')) return res.status(400).json({ error: 'Username must be 3-16 letters, numbers or _' });
  if (!password || password.length < 6) return res.status(400).json({ error: 'Password must be at least 6 characters' });
  const hash = await bcrypt.hash(password, 10);
  for (let t = 0; t < 5; t++) {
    try {
      const { rows } = await pool.query(
        `insert into users (username, password_hash, friend_code) values ($1,$2,$3) returning ${USER_COLS}`,
        [username, hash, friendCode()]
      );
      return res.json({ token: sign(rows[0]), user: rows[0] });
    } catch (e) {
      if (e.code === '23505') {
        if (String(e.constraint).includes('username')) return res.status(409).json({ error: 'That username is taken' });
        continue; // friend code collision, retry
      }
      throw e;
    }
  }
  res.status(500).json({ error: 'Could not create account, try again' });
}));

r.post('/auth/login', wrap(async (req, res) => {
  const { username, password } = req.body || {};
  const { rows } = await pool.query('select * from users where lower(username) = lower($1)', [username || '']);
  const u = rows[0];
  if (!u || !(await bcrypt.compare(password || '', u.password_hash))) return res.status(401).json({ error: 'Wrong username or password' });
  const user = { id: u.id, username: u.username, friend_code: u.friend_code, wins: u.wins, losses: u.losses, draws: u.draws };
  res.json({ token: sign(user), user });
}));

r.get('/me', requireAuth, wrap(async (req, res) => {
  const { rows } = await pool.query(`select ${USER_COLS} from users where id = $1`, [req.user.id]);
  if (!rows[0]) return res.status(401).json({ error: 'Account not found' });
  const m = await pool.query(
    `select m.id, m.game_id, m.result, m.played_at, m.winner, u1.username as p1, u2.username as p2
       from matches m left join users u1 on u1.id = m.player1 left join users u2 on u2.id = m.player2
      where m.player1 = $1 or m.player2 = $1 order by m.played_at desc limit 8`,
    [req.user.id]
  );
  res.json({ user: rows[0], matches: m.rows });
}));

r.get('/leaderboard', requireAuth, wrap(async (_req, res) => {
  const { rows } = await pool.query('select username, wins, losses, draws from users order by wins desc, losses asc limit 10');
  res.json({ players: rows });
}));

/* Friends */
r.get('/friends', requireAuth, wrap(async (req, res) => {
  const me = req.user.id;
  const { rows } = await pool.query(
    `select f.id, f.status, f.requester, u.id as uid, u.username, u.friend_code, u.wins
       from friendships f join users u on u.id = case when f.requester = $1 then f.addressee else f.requester end
      where f.requester = $1 or f.addressee = $1 order by u.username`,
    [me]
  );
  const friends = [], incoming = [], outgoing = [];
  for (const row of rows) {
    const item = { requestId: row.id, id: row.uid, username: row.username, wins: row.wins, online: online.has(row.uid) };
    if (row.status === 'accepted') friends.push(item);
    else if (row.requester === me) outgoing.push(item);
    else incoming.push(item);
  }
  res.json({ friends, incoming, outgoing });
}));

r.post('/friends/request', requireAuth, wrap(async (req, res) => {
  const me = req.user.id;
  const q = String((req.body || {}).query || '').trim();
  if (!q) return res.status(400).json({ error: 'Enter a friend code or username' });
  const { rows } = await pool.query('select id, username from users where friend_code = upper($1) or lower(username) = lower($1) limit 1', [q]);
  const target = rows[0];
  if (!target) return res.status(404).json({ error: 'No player found with that code or username' });
  if (target.id === me) return res.status(400).json({ error: "You can't add yourself" });
  const ex = await pool.query(
    'select * from friendships where (requester = $1 and addressee = $2) or (requester = $2 and addressee = $1)', [me, target.id]);
  const io = req.app.get('io');
  if (ex.rows[0]) {
    const f = ex.rows[0];
    if (f.status === 'accepted') return res.status(409).json({ error: `You and ${target.username} are already friends` });
    if (f.addressee === me) {
      await pool.query("update friendships set status = 'accepted' where id = $1", [f.id]);
      io.to('u:' + target.id).emit('friends:update');
      return res.json({ ok: true, message: `You and ${target.username} are now friends` });
    }
    return res.status(409).json({ error: 'Request already sent' });
  }
  await pool.query('insert into friendships (requester, addressee) values ($1, $2)', [me, target.id]);
  io.to('u:' + target.id).emit('friends:update');
  res.json({ ok: true, message: `Request sent to ${target.username}` });
}));

r.post('/friends/:id/accept', requireAuth, wrap(async (req, res) => {
  const { rows } = await pool.query(
    "update friendships set status = 'accepted' where id = $1 and addressee = $2 and status = 'pending' returning requester",
    [req.params.id, req.user.id]);
  if (!rows[0]) return res.status(404).json({ error: 'Request not found' });
  req.app.get('io').to('u:' + rows[0].requester).emit('friends:update');
  res.json({ ok: true });
}));

r.delete('/friends/:id', requireAuth, wrap(async (req, res) => {
  const { rows } = await pool.query(
    'delete from friendships where id = $1 and (requester = $2 or addressee = $2) returning requester, addressee',
    [req.params.id, req.user.id]);
  if (rows[0]) {
    const other = rows[0].requester === req.user.id ? rows[0].addressee : rows[0].requester;
    req.app.get('io').to('u:' + other).emit('friends:update');
  }
  res.json({ ok: true });
}));

module.exports = r;
