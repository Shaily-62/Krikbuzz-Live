<<<<<<< HEAD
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
=======
# Krikbuzz Live 🏏

**A real-time cricket match centre with AI-powered insights, predictions, fan chat, and live ball-by-ball updates.**

Krikbuzz Live brings the excitement of a live cricket match into one mobile-first platform. Fans can follow live scores, track every delivery, predict over outcomes, interact with other fans, and ask questions about match statistics.

## 1. Project Overview

Krikbuzz Live is a full-stack application designed around real-time cricket match updates.

The application provides:

- Live cricket scoreboard and ball-by-ball feed.
- Real-time updates using WebSockets.
- Fan and admin authentication with role-based access.
- Over-based predictions and leaderboard.
- Real-time fan chat with AI moderation.
- AI-generated ball-by-ball commentary.
- Ask the Match functionality for match-related questions.
- Admin controls to start, pause, and reset the demo match.

## 2. Tech Stack

| Layer | Technologies |
|---|---|
| Frontend | React, Vite, JavaScript |
| Styling | CSS, Tailwind CSS |
| Routing | React Router |
| Icons | Lucide React |
| Notifications | React Hot Toast |
| Backend | Node.js, Express.js |
| Database | MongoDB, Mongoose |
| Authentication | JWT |
| Realtime | Native WebSockets |
| Scaling support | Redis / Pub/Sub (where configured) |
| AI | Configured LLM provider |

## 3. Architecture

The application follows a modular monolithic architecture.

```text
                 ┌──────────────────────┐
                 │      React Client    │
                 │                      │
                 │  Fan Dashboard       │
                 │  Admin Dashboard     │
                 │  Match Centre        │
                 └──────────┬───────────┘
                            │
                 ┌──────────┴───────────┐
                 │                      │
             REST APIs              WebSocket
                 │                      │
                 ▼                      ▼
         ┌──────────────────────────────────┐
         │          Express Backend         │
         │                                  │
         │ Auth | Matches | Predictions     │
         │ Chat | AI | Scoring | Realtime   │
         └───────────────┬──────────────────┘
                         │
              ┌──────────┴──────────┐
              ▼                     ▼
        ┌────────────┐       ┌────────────┐
        │  MongoDB   │       │   Redis    │
        │ Persistent │       │ Pub/Sub    │
        │   Data     │       │  
        └────────────┘       └────────────┘
```

### Live match flow

1. The simulator generates a delivery for the demo match.
2. The backend processes the delivery and updates the match score.
3. The delivery is persisted with a sequence number.
4. The WebSocket hub broadcasts the event to connected fans.
5. The frontend updates the scoreboard and ball feed.
6. AI commentary is generated asynchronously from the delivery data.

### Reconnection flow

Each client tracks the last received sequence number (`seq`).

When a fan reconnects, the client sends its last sequence number through the WebSocket connection. The backend replays the missing deliveries in ascending sequence order before sending new live events.

## 4. Project Structure

```text
krikbuzz-live/
│
├── backend/
│   ├── src/
│   │   ├── ai/
│   │   ├── config/
│   │   ├── middleware/
│   │   ├── models/
│   │   ├── routes/
│   │   ├── services/
│   │   ├── app.js
│   │   └── server.js
│   ├── .env.example
│   └── package.json
│
├── frontend/
│   ├── src/
│   │   ├── app/
│   │   ├── components/
│   │   ├── context/
│   │   ├── features/
│   │   │   ├── admin/
│   │   │   └── match/
│   │   ├── layouts/
│   │   ├── pages/
│   │   ├── routes/
│   │   ├── services/
│   │   ├── utils/
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── .env.example
│   └── package.json
│
├── README.md
└── ARCHITECTURE.md
```

## 5. Getting Started

### Prerequisites

- Node.js
- npm
- MongoDB connection string
- Redis (if Redis Pub/Sub is enabled)
- API credentials for the configured AI provider

### Clone the repository

```bash
git clone <YOUR_PUBLIC_GITHUB_REPOSITORY_URL>
cd krikbuzz-live
```

### Backend setup

```bash
cd backend
npm install
```

Create a `.env` file using `.env.example`.

Configure your environment:

```env
PORT=4000
CLIENT_ORIGIN=http://localhost:5173

MONGODB_URI=your_mongodb_connection_string

JWT_SECRET=your_secure_jwt_secret
JWT_EXPIRES_IN=12h

REDIS_URL=your_redis_connection_string

GOOGLE_CLIENT_ID=your_google_client_id

# Add the AI provider credentials required by your implementation.
```

Start the backend:

```bash
npm run dev
```

### Frontend setup

Open another terminal:

```bash
cd frontend
npm install
```

Create a `.env` file:

```env
VITE_API_URL=http://localhost:4000/api
VITE_WS_URL=ws://localhost:4000
VITE_GOOGLE_CLIENT_ID=
```

Start the frontend:

```bash
npm run dev
```

Open:

```text
http://localhost:5173
```

> Check the actual package scripts and environment variable names in the repository before submitting. Keep `.env` files and all credentials out of Git.

## 6. Main Features

### Fan Features

- Fan registration and login.
- View available cricket matches.
- Follow live scores and ball-by-ball updates.
- View batting and bowling scorecards.
- Receive AI-generated commentary.
- Predict runs for upcoming overs.
- View leaderboard rankings.
- Chat with other fans.
- Ask match-related questions using AI.

### Admin Features

- Admin authentication.
- Admin dashboard with match overview.
- View available matches.
- Start, pause, and reset the demo match.
- Monitor live match activity.
- Monitor connected viewers and WebSocket status.
- View available AI commentary activity.

### AI Features

**AI Commentary:** Generates short commentary using delivery information without blocking the live scoring pipeline.

**Ask the Match:** Answers match-related questions using available match data. Responses should not invent statistics that are absent from the stored data.

**Chat Moderation:** Checks submitted messages before they are accepted and published.

## 7. API Endpoints

Base URL: `/api`

| Method | Endpoint | Description |
|---|---|---|
| GET | `/health` | Health check |
| POST | `/auth/signup` | Register a fan |
| POST | `/auth/login` | Authenticate a user |
| GET | `/matches` | Get matches |
| GET | `/matches/:id` | Get match details |
| GET | `/matches/:id/balls?since=0` | Get deliveries after a sequence |
| POST | `/matches/:id/simulate` | Admin match controls |
| POST | `/matches/:id/predictions` | Submit an over prediction |
| GET | `/matches/:id/leaderboard` | Get leaderboard |
| GET | `/matches/:id/chat` | Get match chat |
| POST | `/matches/:id/chat` | Send a chat message |
| POST | `/matches/:id/ask` | Ask a match-related question |
| GET | `/matches/:id/commentary` | Get AI commentary |

### WebSocket

```text
ws://localhost:4000/ws?matchId=demo&since=0
```

Ball events contain:

```json
{
  "type": "ball",
  "seq": 1
}
```

The complete event should also contain the delivery data defined by the backend.

## 8. Prediction System

Fans predict the total runs scored in the upcoming over.

Available buckets:

- `0-5`
- `6-10`
- `11+`

Scoring:

| Prediction | Points |
|---|---:|
| Exact bucket | 10 |
| Adjacent bucket | 3 |
| Incorrect bucket | 0 |

Predictions must be locked when the relevant over begins, and a fan must not be able to submit multiple predictions for the same over.

## 9. Security and Reliability

- JWT-based authentication.
- Server-side role authorization.
- Protected admin match-control endpoint.
- Chat rate limiting.
- AI-based chat moderation.
- Persistent match and delivery data.
- WebSocket reconnection and missed-event replay.
- Environment-based secret configuration.

## 10. Feature Status

Update this table after completing the final production tests.

| Feature | Status |
|---|---|
| Fan authentication | Implemented; test before submission |
| Admin authentication and roles | Implemented; test before submission |
| Landing page | Implemented |
| Fan dashboard | Implemented |
| Admin dashboard | Implemented |
| Match listing and details | Implemented |
| Live scoreboard | Implemented; verify score calculations |
| Ball-by-ball feed | Implemented; verify replay |
| WebSocket connection | Implemented; verify deployed connection |
| Reconnection replay | Implemented; verify sequence ordering |
| Predictions | Integrated; verify locking and scoring |
| Leaderboard | Integrated; verify scoring |
| Fan chat | Integrated; verify moderation and rate limits |
| AI commentary | Integrated; verify asynchronous generation |
| Ask the Match | Integrated; verify grounded answers |
| Production deployment | Pending final verification |
| Automated contract tests | Add actual test results before submission |

## 11. Test Accounts

Add working credentials for your deployed application before submission.

| Role | Email | Password |
|---|---|---|
| Admin | `[ADMIN_EMAIL]` | `[ADMIN_PASSWORD]` |
| Fan | `[FAN_EMAIL]` | `[FAN_PASSWORD]` |

**Important:** Create these accounts in the deployed database, verify their roles, and never commit real passwords or secrets to the repository. Share test credentials through the submission's permitted mechanism.

## 12. Environment Variables

Maintain `.env.example` files for both frontend and backend.

Do not commit:

- `.env`
- MongoDB credentials
- JWT secrets
- AI provider API keys
- Google OAuth secrets

## 13. AI Usage Log

AI tools were used as development assistance during implementation.

| Area | AI assistance |
|---|---|
| Architecture | Discussing modular architecture and realtime data flow |
| Frontend | Assistance with component structure, UI implementation and debugging |
| Backend | Assistance with API integration and error debugging |
| WebSockets | Understanding reconnect and sequence-based replay |
| AI features | Designing grounded commentary, Ask Match and moderation workflows |
| Documentation | Assistance preparing project documentation |

All submitted code should be reviewed, tested, and understood by the developer.

## 14. Future Improvements

- Redis Pub/Sub for multi-instance WebSocket scaling.
- Push notifications for wickets.
- Offline scorecard support through PWA.
- Voice-based Ask the Match.
- AI-generated innings summaries.
- Integration with a licensed external cricket data provider.

## 15. Author

**Shaily Gupta**

Full Stack Developer

Built as part of the AccioJob India AI Open – Round 2 Full Stack Developer challenge.

---

**Live Demo:** `[YOUR_DEPLOYED_FRONTEND_URL]`

**GitHub Repository:** `[YOUR_PUBLIC_GITHUB_REPOSITORY_URL]`

**Architecture Documentation:** [ARCHITECTURE.md](./ARCHITECTURE.md)
>>>>>>> 1aeb6d254072e8aa8b0344b8c8b9dd0c1dbab2b5
