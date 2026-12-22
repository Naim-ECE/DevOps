# Solo Squad

Eight real-time multiplayer games with accounts, friends, room codes and bot opponents.
Next.js 14 (client) + Express + Socket.io (server) + Neon Postgres.

Games: Tic Tac Toe, Rock Paper Scissors, Number Match (90s timed), Connect Four,
Reaction Duel, Typing Race, Math Blitz, Pig Dice.

[Play it here!](https://solosquad-phi.vercel.app)

## Setup

1. Create a free project at https://neon.tech and copy its connection string.
2. Server:
   ```bash
   cd server
   cp .env.example .env      # set DATABASE_URL and JWT_SECRET
   npm install
   npm run dev               # http://localhost:4000 (tables are created automatically)
   ```
3. Client (second terminal):
   ```bash
   cd client
   cp .env.example .env.local   # NEXT_PUBLIC_API_URL=http://localhost:4000
   npm install
   npm run dev                  # http://localhost:3000
   ```

## How it plays

- Register an account (stored in Neon with wins, losses, friend code and match history).
- Pick a game, then choose **Play a person** (room code, link or friend invite) or **Play a bot** (Easy, Medium, Hard).
- Add friends by friend code or username. Friends see each other online and can invite directly.
- Bot games are practice: they do not change your wins, losses or leaderboard rank.

## Structure

- `server/src/games.js` server-authoritative engines for all games.
- `server/src/bots.js` bot brains per game and level (minimax for Tic Tac Toe and Connect Four on Hard, card memory for Number Match, reaction and typing speed by level, and so on). Bots never see a human's hidden pick.
- `server/src/sockets.js` rooms, invites, presence, forfeit and reconnect handling, bot scheduling.
- `server/src/routes.js` auth, friends, leaderboard REST API.
- `client/app/page.jsx` scroll-driven cinematic landing page.
- `client/components/GameViews.jsx` one animated view per game.
- `client/components/CreatedBy.jsx` creator card and tech stack.

## Deploy

- Server: any Node host (Render, Railway, Fly). Set `DATABASE_URL`, `JWT_SECRET`, `CLIENT_URL`.
- Client: Vercel. Set `NEXT_PUBLIC_API_URL` to the server URL.
