# Neon Coast Arcade

Eight real-time multiplayer games with accounts, friends and room codes.
Next.js 14 (client) + Express + Socket.io (server) + Neon Postgres.

Games: Tic Tac Toe, Rock Paper Scissors, Number Match (90s timed), Connect Four,
Reaction Duel, Typing Race, Math Blitz, Pig Dice.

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
- Pick a game to create a room. Share the 5-letter room code or the link, or invite an online friend.
- Add friends by friend code or username (Friends panel, Add tab). Friends see each other online and can invite directly.
- The host starts the game. When it ends, both players can request a rematch.

## Structure

- `server/src/games.js` server-authoritative engines for all games (add a game: export create/act/view and register it).
- `server/src/sockets.js` rooms, invites, presence, forfeit and reconnect handling (30s grace while playing).
- `server/src/routes.js` auth, friends, leaderboard REST API.
- `client/components/GameViews.jsx` one animated view per game.

## Deploy

- Server: any Node host (Render, Railway, Fly). Set `DATABASE_URL`, `JWT_SECRET`, `CLIENT_URL` (your client origin, comma-separated for several).
- Client: Vercel. Set `NEXT_PUBLIC_API_URL` to the server URL.
