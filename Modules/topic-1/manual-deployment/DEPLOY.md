# Deploying Solo Squad (Render backend + Vercel frontend)

Both services can build from a sub-folder of a bigger GitHub repo. Do not move anything:
set **Root Directory** to the folder that contains `server/package.json` (Render) or `client/package.json` (Vercel).
Example: if the repo has `projects/solo-squad/server`, the Render root directory is `projects/solo-squad/server`.

## 1. Render (backend)
- New > Web Service > pick the repo
- Root Directory: path to `server`
- Runtime: Node | Build Command: `npm install` | Start Command: `npm start`
- Region: Singapore (closest to Bangladesh) | Instance type: Free
- Advanced > Health Check Path: `/health`
- Environment variables:
  - `DATABASE_URL`  Neon connection string
  - `JWT_SECRET`    long random string
  - `CLIENT_URL`    your Vercel URL (set after step 2), e.g. https://solo-squad.vercel.app
  - `ALLOW_VERCEL_PREVIEWS`  true (optional, lets Vercel preview URLs connect)
- Generate a secret locally: `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"`

## 2. Vercel (frontend)
- Add New > Project > import the repo
- Root Directory: path to `client` | Framework: Next.js (auto) | Build Command: leave default (`next build`)
- Environment variable: `NEXT_PUBLIC_API_URL` = your Render URL (https, no trailing slash)
- Deploy, then copy the Vercel URL into `CLIENT_URL` on Render (Render redeploys automatically)

## 3. Notes
- `NEXT_PUBLIC_*` values are baked in at build time: after changing it, redeploy on Vercel.
- Free Render services sleep after 15 minutes without traffic; the first request then takes 30 to 60 seconds.
- Rooms live in server memory: run exactly one instance, and active games end if the server restarts.
- Never commit `.env` or `.env.local` files.
