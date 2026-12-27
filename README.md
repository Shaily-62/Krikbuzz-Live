# 🏏 Krikbuzz Live

**A Real-Time Cricket Match Centre with AI-Powered Insights**

[Live Demo](https://krikbuzzlive-nu.vercel.app/) · [GitHub Repository](https://github.com/Shaily-62/Krikbuzz-Live) · [Architecture](ARCHITECTURE.md)

Krikbuzz Live is a full-stack, mobile-first cricket match centre that brings live match updates, ball-by-ball commentary, fan predictions, moderated chat, and AI-powered match insights into one platform.

Fans can follow live matches, predict over outcomes, interact with other fans, and ask questions about match statistics. Administrators can monitor match activity and control the demo match.

---

## 1. Features

### Fan Features
- Fan registration and login.
- Google authentication.
- Live match listing and match centre.
- Real-time scoreboard and ball-by-ball feed.
- Detailed scorecard.
- AI-generated ball-by-ball commentary.
- Over-based predictions.
- Live prediction leaderboard.
- Fan chat with AI moderation.
- Ask the Match for match-related questions.

### Admin Features
- Admin authentication and role-based access.
- Admin dashboard with match overview.
- Match status monitoring.
- Start, pause, and reset demo match.
- Live WebSocket monitoring.
- Connected viewer information.
- AI commentary activity monitoring.

### AI Features
- **AI Commentary:** Generates commentary using delivery information without blocking the live scoring pipeline.
- **Ask the Match:** Answers match-related questions using available match data.
- **Chat Moderation:** Checks submitted messages before they are accepted and published.
- **Provider fallback:** Supports configurable AI provider integrations.

---

## 2. Technology Stack

| Layer | Technology |
|---|---|
| Frontend | React, Vite, JavaScript |
| Styling | Tailwind CSS, CSS |
| Routing | React Router |
| Icons | Lucide React |
| Notifications | React Hot Toast |
| Backend | Node.js, Express.js |
| Database | MongoDB Atlas, Mongoose |
| Authentication | JWT, bcrypt |
| Real-time communication | Native WebSockets (`ws`) |
| Distributed messaging | Redis / Pub/Sub (optional) |
| AI integration | Configurable LLM providers |
| Deployment | Vercel, Render |

---

## 3. Architecture

Krikbuzz Live follows a **Modular Monolithic Architecture**.

The backend is deployed as a single Node.js application with separate modules for authentication, match management, scoring, predictions, chat, WebSockets, and AI integrations.

### High-Level Design

![Krikbuzz Live HLD](docs/krikbuzz-hld.png)

See [ARCHITECTURE.md](ARCHITECTURE.md) for detailed architecture, database design, event processing, WebSocket replay, scaling strategy, and architectural trade-offs.

### Live Match Processing

1. The simulator generates a cricket delivery.
2. The backend processes the delivery and calculates the updated score.
3. The delivery is persisted with an increasing sequence number.
4. The transaction creates an Outbox event.
5. The Outbox relay publishes the event.
6. Connected fans receive the update through WebSockets.
7. AI commentary is processed asynchronously.

### WebSocket Reconnection

Each client maintains its last received sequence number (`seq`).

When a client reconnects, it sends its last sequence number to the backend. The server replays missing deliveries in ascending sequence order before delivering subsequent live events.

### Architectural Decisions

- Modular monolith for simpler deployment and maintenance.
- MongoDB as the persistent source of truth.
- Native WebSockets for real-time communication.
- Sequence-based replay for reconnect recovery.
- Outbox pattern for reliable event publication.
- Asynchronous AI processing to protect the live scoring pipeline.
- Optional Redis Pub/Sub for cross-instance communication.

---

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
│   │   ├── websocket/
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
├── docs/
│   └── krikbuzz-hld.png
│
├── ARCHITECTURE.md
├── README.md
└── render.yaml
```

---

## 5. Getting Started

### Prerequisites

- Node.js 20 or higher.
- npm.
- MongoDB connection string (MongoDB Atlas recommended).
- Redis (optional).
- Credentials for configured AI and moderation providers, if those integrations are enabled.

### Clone the repository

```bash
git clone https://github.com/Shaily-62/Krikbuzz-Live.git
cd Krikbuzz-Live
```

### Backend setup

Open a terminal:

```powershell
cd backend
npm install
Copy-Item .env.example .env
```

Configure your backend `.env`:

```env
NODE_ENV=development
PORT=4000

CLIENT_ORIGIN=http://localhost:5173

MONGODB_URI=your_mongodb_connection_string

JWT_SECRET=your_secure_random_secret_at_least_32_characters
JWT_EXPIRES_IN=12h

TRUST_PROXY=0

REDIS_URL=

GOOGLE_CLIENT_ID=

ADMIN_EMAIL=your_admin_email
ADMIN_PASSWORD=your_secure_admin_password
```

Add AI and moderation provider configuration if required by your setup.

Create the admin and demo match:

```powershell
npm run seed:admin
npm run seed:match
```

Start the backend:

```powershell
npm run dev
```

Backend runs at:

`http://localhost:4000`

### Frontend setup

Open another terminal:

```powershell
cd frontend
npm install
Copy-Item .env.example .env
```

Configure frontend `.env`:

```env
VITE_API_URL=http://localhost:4000/api
VITE_WS_URL=ws://localhost:4000
VITE_GOOGLE_CLIENT_ID=
```

Start the frontend:

```powershell
npm run dev
```

Open:

`http://localhost:5173`

### Google OAuth Setup

1. Create a Web OAuth client in Google Cloud Console.
2. Add your frontend origin to Authorized JavaScript origins.
3. Configure the same Google Client ID in the frontend and backend environment variables.
4. Add the deployed frontend origin when configuring production OAuth.

### Running Tests

From the backend directory:

```powershell
npm test
```

Load-test scripts, if configured, are available under:

```text
backend/tests/load/ws.k6.js
```

---

## 6. Production Deployment

### Frontend — Vercel

- Framework: Vite.
- Root directory: `frontend`.
- Build command: `npm run build`.
- Output directory: `dist`.

Environment variables:

```env
VITE_API_URL=https://krikbuzz-api-ulqg.onrender.com/api
VITE_WS_URL=wss://krikbuzz-api-ulqg.onrender.com
VITE_GOOGLE_CLIENT_ID=your_google_client_id
```

### Backend — Render

The repository includes `render.yaml`.

- Runtime: Node.js.
- Root directory: `backend`.
- Build command: `npm install`.
- Start command: `npm start`.
- Health check: `/api/health`.

Configure the following environment variables in Render:

```env
NODE_ENV=production
TRUST_PROXY=1
CLIENT_ORIGIN=https://krikbuzzlive-nu.vercel.app
MONGODB_URI=your_mongodb_atlas_connection_string
JWT_SECRET=your_secure_generated_secret
```

Configure Google OAuth, AI, and moderation variables when those services are enabled.

Redis is optional in the current deployment.

**Never commit actual credentials or `.env` files to GitHub.**

---

## 7. API Documentation

Base URL:

```text
/api
```

### Health

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/health` | Application health |
| GET | `/api/health/ready` | Dependency readiness |

### Authentication

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/signup` | Register a fan |
| POST | `/api/auth/login` | Authenticate a user |
| POST | `/api/auth/google` | Google authentication |
| POST | `/api/auth/google/link` | Link Google account |
| GET | `/api/auth/me` | Get authenticated user |

### Matches

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/matches` | List matches |
| GET | `/api/matches/:id` | Get match details |
| GET | `/api/matches/:id/balls?since=0` | Retrieve deliveries after sequence |
| POST | `/api/matches/:id/simulate` | Admin match controls |

### Predictions and Leaderboard

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/matches/:id/predictions` | Submit prediction |
| GET | `/api/matches/:id/leaderboard` | Get leaderboard |

### Chat and AI

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/matches/:id/chat` | Send chat message |
| GET | `/api/matches/:id/chat` | Retrieve chat history |
| POST | `/api/matches/:id/ask` | Ask match-related question |
| GET | `/api/matches/:id/commentary` | Retrieve AI commentary |

### Match Control

The admin-only simulator endpoint supports:

- `start`
- `stop`
- `reset`

### WebSocket

Connection:

```text
wss://krikbuzz-api-ulqg.onrender.com/ws?matchId=demo&since=0
```

Supported event types:

| Event | Description |
|---|---|
| `ball` | New delivery |
| `replay_complete` | Historical replay finished |
| `commentary` | AI commentary |
| `leaderboard` | Leaderboard update |
| `chat` | New fan message |
| `viewers` | Viewer information |

Ball events contain an increasing sequence number and delivery data.

---

## 8. Prediction System

Fans predict the total runs scored in an upcoming over.

### Prediction Buckets

| Bucket | Runs |
|---|---|
| 0-5 | 0 to 5 |
| 6-10 | 6 to 10 |
| 11+ | 11 or more |

### Points Calculation

| Prediction Result | Points |
|---|---:|
| Exact bucket | 10 |
| Adjacent bucket | 3 |
| Incorrect bucket | 0 |

Predictions are restricted to one per fan per over and are locked when the relevant over begins.

---

## 9. Database Design

MongoDB stores the application's persistent data.

| Collection | Responsibility |
|---|---|
| User | User profiles, roles and authentication |
| Match | Match state, teams, scorecards and sequence |
| Ball | Ball-by-ball delivery history |
| Prediction | Fan predictions and awarded points |
| ChatMessage | Fan chat history |
| Commentary | AI-generated commentary |
| OutboxEvent | Pending event publication |

Important database constraints include sequence-based ball retrieval and unique prediction records for each fan, match, innings and over.

See `ARCHITECTURE.md` for additional details.

---

## 10. Security and Reliability

- JWT-based authentication.
- Password hashing using bcrypt.
- Server-side role-based authorization.
- Protected admin operations.
- Input validation.
- Chat rate limiting.
- AI moderation.
- Persistent match and delivery data.
- WebSocket replay on reconnection.
- Environment-based secret configuration.
- CORS restrictions.
- HTTP security headers.

---

## 11. Feature Status

Status below reflects implementation and deployment progress. Production verification should be completed before marking every feature as fully verified.

| Feature | Status |
|---|---|
| Landing page | Implemented |
| Fan authentication | Implemented |
| Google authentication | Configured; verify in production |
| Admin authentication | Implemented; verify test account |
| Fan dashboard | Implemented |
| Admin dashboard | Implemented |
| Match listing and details | Implemented |
| Live simulator | Implemented |
| Live scoreboard | Implemented; production testing required |
| Ball-by-ball feed | Implemented |
| WebSocket connection | Deployed; verify in production |
| Reconnection replay | Tested locally |
| Predictions | Integrated; verify production locking and scoring |
| Leaderboard | Integrated; verify production scoring |
| Fan chat | Integrated; verify moderation and rate limits |
| AI commentary | Integrated; verify provider availability |
| Ask the Match | Integrated; verify grounded responses |
| Frontend deployment | Deployed |
| Backend deployment | Deployed |

---

## 12. Test Accounts and Evaluator Access

**Live Application:** https://krikbuzzlive-nu.vercel.app/

Krikbuzz Live supports two account roles.

### Fan Account

Fans can:
- Access live matches.
- View the scoreboard and scorecard.
- Submit predictions.
- Participate in fan chat.
- View the leaderboard.
- Use Ask the Match.

### Admin Account

Administrators can:
- Access the admin dashboard.
- Monitor match activity.
- Monitor connected viewers.
- View AI commentary activity.
- Start, pause and reset the demo match.

Dedicated fan and admin test credentials will be provided separately through the authorized evaluation/submission channel.

For security reasons, admin credentials and passwords are intentionally excluded from this public repository.

---

## 13. AI Usage Log

AI tools were used as development assistance during the implementation of Krikbuzz Live.

| Area | AI Assistance |
|---|---|
| Architecture | Discussing modular architecture and real-time data flow |
| Frontend | Component structure, UI implementation and debugging |
| Backend | API integration and error debugging |
| WebSockets | Understanding event ordering, reconnection and sequence replay |
| Predictions | Designing bucket-based scoring logic |
| AI features | Designing grounded commentary, Ask the Match and moderation workflows |
| Documentation | Preparing architecture and project documentation |

All submitted code should be reviewed, tested and understood by the developer.

---

## 14. Future Improvements

- Distributed AI job processing.
- Advanced cricket scoring and player statistics.
- Integration with a licensed external cricket data provider.
- Stronger AI factual verification.
- HttpOnly cookie-based authentication.
- Distributed viewer tracking.
- Push notifications.
- PWA support.
- AI-generated innings summaries.
- Voice-based Ask the Match.

---

## 15. Author

**Shaily Gupta**

Full Stack Developer

Built as part of the **AccioJob India AI Open — Round 2 Full Stack Developer Challenge**.

- **Live Demo:** https://krikbuzzlive-nu.vercel.app/
- **GitHub:** https://github.com/Shaily-62/Krikbuzz-Live
- **Architecture:** [ARCHITECTURE.md](ARCHITECTURE.md)

