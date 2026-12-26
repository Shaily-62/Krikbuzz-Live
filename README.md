# Krikbuzz Live
Real-time cricket match centre: live simulator, WebSocket replay, predictions, moderated chat, AI commentary and Ask the Match. See ARCHITECTURE.md for design and limitations.

**Stack:** React, Vite, Tailwind, Node, Express, MongoDB, Redis (optional), ws.

## Local setup
Needs Node 20+ and a MongoDB replica set (Atlas works).

    cd backend && npm install && cp .env.example .env   # fill in
    npm run seed:admin && npm run seed:match && npm run dev
    cd ../frontend && npm install && cp .env.example .env && npm run dev

Google: create a Web OAuth client, add the frontend URL to Authorized JavaScript origins, set the same client ID in both .env files.
Tests: `cd backend && npm test`. Load: see tests/load/ws.k6.js.

## Deploy
Render: use render.yaml. Vercel: root directory `frontend`, set the three VITE_ variables (https:// and wss:// URLs). Set CLIENT_ORIGIN to the exact Vercel URL without a trailing slash.

## API
- GET /api/health, /api/health/ready
- POST /api/auth/signup, /login, /google, /google/link; GET /api/auth/me
- GET /api/matches, /api/matches/:id, /:id/balls?since=
- POST /api/matches/:id/simulate (admin; start, stop, reset)
- POST /:id/predictions, /:id/chat, /:id/ask
- GET /:id/leaderboard, /:id/chat, /:id/commentary

## WebSocket
`/ws?matchId=<id>&since=<seq>`. Events: ball, replay_complete, commentary, leaderboard, chat, viewers.
