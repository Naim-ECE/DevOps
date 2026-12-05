require('dotenv').config();
const http = require('http');
const express = require('express');
const cors = require('cors');
const { Server } = require('socket.io');
const { init } = require('./db');
const routes = require('./routes');
const { attach } = require('./sockets');

if (!process.env.DATABASE_URL || !process.env.JWT_SECRET) {
  console.error('Missing DATABASE_URL or JWT_SECRET. Copy .env.example to .env and fill it in.');
  process.exit(1);
}

const origins = (process.env.CLIENT_URL || 'http://localhost:3000').split(',');
const app = express();
app.use(cors({ origin: origins }));
app.use(express.json());

const server = http.createServer(app);
const io = new Server(server, { cors: { origin: origins } });
app.set('io', io);

app.get('/health', (_req, res) => res.json({ ok: true }));
app.use('/api', routes);
app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(500).json({ error: 'Something went wrong on the server' });
});

attach(io);

init()
  .then(() => server.listen(process.env.PORT || 4000, () => console.log(`Neon Coast server on :${process.env.PORT || 4000}`)))
  .catch((e) => { console.error('Database init failed:', e.message); process.exit(1); });
