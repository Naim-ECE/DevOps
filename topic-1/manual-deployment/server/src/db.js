const { Pool } = require('pg');

const url = process.env.DATABASE_URL || '';
const pool = new Pool({
  connectionString: url,
  ssl: /localhost|127\.0\.0\.1/.test(url) ? false : { rejectUnauthorized: false },
  max: 10,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 10000,
  keepAlive: true,
});
// Neon closes idle connections. Without this handler that would crash the process.
pool.on('error', (err) => console.error('Idle database client error:', err.message));

const schema = `
create table if not exists users (
  id serial primary key,
  username text not null,
  password_hash text not null,
  friend_code text unique not null,
  wins int not null default 0,
  losses int not null default 0,
  draws int not null default 0,
  created_at timestamptz not null default now()
);
create unique index if not exists users_username_lower on users (lower(username));
create table if not exists friendships (
  id serial primary key,
  requester int not null references users(id) on delete cascade,
  addressee int not null references users(id) on delete cascade,
  status text not null default 'pending',
  created_at timestamptz not null default now(),
  unique (requester, addressee)
);
create table if not exists matches (
  id serial primary key,
  game_id text not null,
  player1 int references users(id) on delete set null,
  player2 int references users(id) on delete set null,
  winner int references users(id) on delete set null,
  result text not null,
  played_at timestamptz not null default now()
);
`;

async function init() {
  await pool.query(schema);
}

module.exports = { pool, init };
