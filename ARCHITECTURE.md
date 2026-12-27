# Krikbuzz Live — System Architecture

## 1. Project Overview

Krikbuzz Live is a real-time cricket match centre that allows fans to follow live matches, view ball-by-ball updates, make over-based predictions, participate in fan chat, and interact with AI-powered match features.

The application follows a **Modular Monolithic Architecture**. The backend is deployed as one Node.js service, while its internal responsibilities are separated into routes, middleware, models, services, WebSocket handling, and AI integrations.

### Main capabilities

- Live cricket scoreboard and ball-by-ball updates.
- Fan and admin authentication with role-based authorization.
- Real-time updates using native WebSockets.
- Reconnection with sequence-based event replay.
- Over-based predictions and leaderboard.
- Fan chat with rate limiting and AI moderation.
- Asynchronous AI commentary.
- Ask the Match using stored match information.
- Admin dashboard and match simulator controls.

## 2. Technology Stack

| Layer | Technology | Responsibility |
|---|---|---|
| Frontend | React, Vite, JavaScript | User interface |
| Styling | CSS, Tailwind CSS | Responsive UI |
| Routing | React Router | Client-side navigation |
| Backend | Node.js, Express | REST APIs |
| Database | MongoDB Atlas | Persistent storage |
| ODM | Mongoose | Database models and queries |
| Authentication | JWT, bcrypt | Identity and authorization |
| Real-time | Native WebSocket (`ws`) | Live event delivery |
| Cache / messaging | Redis, ioredis | Optional Pub/Sub and rate limiting |
| AI | OpenAI-compatible provider adapter | Commentary, Q&A, moderation |
| Deployment | Vercel, Render | Frontend and backend hosting |

## 3. High-Level Architecture

```mermaid
flowchart TB
    FAN[Fan Browser]
    ADMIN[Admin Browser]

    subgraph FRONTEND["Frontend - Vercel"]
        UI[React Application]
        AUTH[Authentication Context]
        MATCH[Match Centre]
        DASH[Fan and Admin Dashboards]
    end

    subgraph BACKEND["Backend - Render"]
        API[Express REST API]
        AUTHM[Authentication Middleware]
        MATCHS[Match and Scoring Services]
        PRED[Prediction Service]
        CHAT[Chat and Moderation]
        WS[Native WebSocket Hub]
        SIM[Match Simulator]
        OUTBOX[Outbox Relay]
        AI[AI Service]
    end

    DB[(MongoDB Atlas)]
    REDIS[(Optional Redis)]
    LLM[External AI Provider]

    FAN --> UI
    ADMIN --> UI
    UI --> AUTH
    UI --> MATCH
    UI --> DASH

    UI -->|REST / HTTPS| API
    UI -->|WebSocket / WSS| WS

    API --> AUTHM
    API --> MATCHS
    API --> PRED
    API --> CHAT

    SIM --> MATCHS
    MATCHS --> DB
    PRED --> DB
    CHAT --> DB

    MATCHS --> OUTBOX
    OUTBOX --> DB
    OUTBOX --> WS
    OUTBOX --> AI

    AI --> LLM
    WS --> REDIS
    API --> REDIS
    WS --> DB
```

MongoDB is the source of truth for persistent application data. Redis is optional and provides cross-instance messaging and distributed rate-limiting support when configured.

## 4. Architectural Style

### Modular Monolith

The backend is deployed as one application instead of multiple independent microservices.

Its responsibilities are separated into modules:

| Module | Responsibility |
|---|---|
| Config | Environment and infrastructure configuration |
| Models | MongoDB schemas |
| Routes | HTTP endpoint definitions |
| Middleware | Authentication, validation, rate limits, errors |
| Services | Business logic and cricket rules |
| WebSocket | Client connections, rooms and replay |
| AI | Provider integration and AI safeguards |
| Scripts | Admin and demo match initialization |

### Why this architecture?

- Easier deployment and maintenance for a small application.
- No unnecessary inter-service network communication.
- Shared database transactions for scoring and delivery persistence.
- Clear separation of business responsibilities.
- Can evolve into independently deployed services if future scale requires it.

## 5. Backend Request Flow

### REST API flow

1. The frontend sends an HTTP request.
2. Express receives the request.
3. Middleware handles request validation, authentication and authorization where required.
4. The relevant route invokes the business service.
5. The service reads or updates MongoDB.
6. Express returns a structured response.

Admin-only operations are protected by server-side role checks. Hiding an admin button in the frontend is not considered authorization.

## 6. Live Match Processing

The demo match is driven by a backend simulator.

The simulator generates a delivery approximately every 2.5 seconds.

### Ball processing flow

```mermaid
flowchart TD
    A[Simulator generates delivery]
    B[Ball Service]
    C[MongoDB transaction]
    D[Update Match score]
    E[Persist Ball with sequence]
    F[Create Outbox Event]
    G[Outbox Relay]
    H[Publish WebSocket event]
    I[Queue AI commentary]
    J{Over completed?}
    K[Score predictions]
    L[Publish leaderboard]
    M[Frontend updates scoreboard]

    A --> B --> C
    C --> D
    C --> E
    C --> F
    F --> G
    G --> H
    G --> I
    H --> M
    G --> J
    J -->|Yes| K --> L
    J -->|No| M
```

### Important design decisions

- Each delivery receives an increasing sequence number (`seq`).
- Match score and delivery history are persisted.
- MongoDB transactions keep match updates, ball insertion and outbox creation consistent.
- A delivery is not published before its database transaction succeeds.
- AI commentary is processed asynchronously and does not block scoring.
- Prediction scoring happens when an over completes.

### Why use an Outbox pattern?

A database update and a WebSocket publication are two separate operations.

If the database commits successfully but the application crashes before publishing the event, connected clients could miss an update.

The Outbox pattern addresses this:

1. Save the delivery and an outbox event in the same database transaction.
2. A background relay reads unpublished events.
3. The relay publishes the event.
4. The event is marked as published after processing.

If publishing fails, the outbox entry remains available for retry.

This improves reliability, although consumers should still be designed to tolerate duplicate delivery.

## 7. WebSocket Architecture

The application uses native WebSockets rather than Socket.IO.

Connection format:

```text
wss://<backend-domain>/ws?matchId=demo&since=100
```

### Event types

| Event | Purpose |
|---|---|
| `ball` | New delivery and score update |
| `replay_complete` | Historical replay finished |
| `commentary` | AI-generated commentary |
| `leaderboard` | Updated prediction standings |
| `chat` | New fan message |
| `viewers` | Connected viewer information |

### Sequence-based reconnection

Every client maintains the last successfully received sequence number.

For example:

- Client last received sequence `100`.
- Client disconnects temporarily.
- The match continues and reaches sequence `110`.
- Client reconnects with `since=100`.
- Backend retrieves deliveries `101` through `110`.
- Historical deliveries are sent in ascending order.
- The backend sends `replay_complete`.
- Live events continue afterwards.

### Replay and live event ordering

Each client session uses one promise chain.

This ensures:

1. Historical replay starts first.
2. Live events wait behind replay.
3. Sequence gaps trigger another database read.
4. Duplicate or old sequence numbers are ignored.
5. Slow clients are protected by a pending-event limit.

MongoDB is used for replay rather than relying on Redis message history.

## 8. Database Design

MongoDB stores the persistent application state.

| Collection | Purpose |
|---|---|
| User | User accounts, roles and authentication information |
| Match | Match status, teams, scorecards and current sequence |
| Ball | Persistent ball-by-ball delivery records |
| OutboxEvent | Pending event publication |
| Prediction | Fan predictions and awarded points |
| ChatMessage | Persisted fan messages |
| Commentary | AI-generated match commentary |

### Important indexes and constraints

- Ball records use match and sequence information for ordered retrieval.
- Predictions enforce uniqueness for a user, match, innings and over.
- Match indexes support status and creation-time queries.

MongoDB transactions require a replica set. MongoDB Atlas provides this capability.

## 9. Prediction System

Fans predict the total runs scored in an upcoming over.

Available prediction buckets:

| Bucket | Runs |
|---|---|
| 0-5 | 0 to 5 |
| 6-10 | 6 to 10 |
| 11+ | 11 or more |

### Points calculation

| Result | Points |
|---|---:|
| Exact bucket | 10 |
| Adjacent bucket | 3 |
| Incorrect bucket | 0 |

### Prediction locking

The backend uses the match's `openOver` value to determine which over is accepting predictions.

The prediction write and ball-processing transaction coordinate through MongoDB so a late prediction cannot be accepted after the over starts.

A unique database constraint prevents multiple predictions by the same fan for the same over.

The leaderboard is updated after over completion.

## 10. Authentication and Authorization

The application supports two roles:

- **Fan:** Can access match information, predictions, chat and Ask Match.
- **Admin:** Can access administrative features and control the demo match.

### Authentication flow

1. User submits signup or login details.
2. Password authentication uses bcrypt.
3. Backend generates a JWT.
4. Frontend stores the token and attaches it to protected API requests.
5. Authentication middleware verifies the token.
6. Authorization middleware checks the user's role.

Google authentication uses server-side verification of Google ID tokens.

Public signup always creates a fan account. Admin privileges are assigned separately.

### Security measures

- Password hashing.
- JWT validation and token version checks.
- Role-based access control.
- Request validation.
- Rate limiting.
- Environment-based secrets.
- CORS restrictions.
- Helmet security headers.

## 11. AI Architecture

AI functionality is separated from the critical scoring path.

### AI commentary

1. A delivery is committed to MongoDB.
2. The outbox relay publishes the delivery.
3. Commentary work is queued asynchronously.
4. The AI service receives structured delivery information.
5. The configured provider generates commentary.
6. Commentary is persisted and made available to connected fans.

AI failure must not stop ball processing.

### Ask the Match

1. Fan submits a question.
2. Backend retrieves relevant match information.
3. A limited fact object is passed to the AI provider.
4. The response is checked against available match facts.
5. Unsupported numeric claims are rejected.

The system should not invent statistics that are absent from stored match data.

### Chat moderation

1. Fan submits a message.
2. Rate limiting is applied.
3. The moderation service checks the message.
4. Disallowed content is rejected.
5. Accepted messages are persisted and broadcast.

Moderation is designed to fail closed.

### AI reliability

The provider adapter supports:

- Primary and fallback providers.
- Request timeouts.
- Retry with jitter.
- Circuit-breaker behavior.
- Daily token limits.

These safeguards help isolate AI failures from the core match pipeline.

## 12. Scaling Strategy

### Current deployment

The current design is a modular monolith with one Render backend service and MongoDB Atlas.

The simulator uses a database lease so that multiple instances do not intentionally process the same live match simultaneously.

### Horizontal scaling

If traffic increases, additional backend instances can be introduced.

The following responsibilities need coordination:

| Component | Scaling approach |
|---|---|
| REST APIs | Multiple stateless backend instances |
| WebSocket | Redis Pub/Sub for cross-instance event delivery |
| Database | Indexing, query optimization and capacity planning |
| Simulator | Database lease to avoid duplicate processing |
| AI workloads | Queue-based processing and provider limits |
| Rate limiting | Shared Redis-backed limits |

### Important limitation

Redis Pub/Sub supports cross-instance event distribution, but it does not itself provide durable event replay. MongoDB remains responsible for persistent history.

The current commentary queue, token budget and viewer count have per-instance limitations. A durable distributed job queue such as BullMQ could be considered in a future version.

No specific concurrent-user capacity is claimed without load testing.

## 13. Failure Handling

| Failure | Expected behavior |
|---|---|
| MongoDB unavailable | Database operations fail; uncommitted deliveries are not published |
| Redis unavailable | Local delivery fallback is used where supported |
| AI provider unavailable | Live scoring continues; commentary may be unavailable |
| WebSocket disconnect | Client reconnects and requests missing deliveries |
| Outbox publication failure | Event remains pending for retry |
| Slow WebSocket client | Pending-event limit protects server resources |

## 14. Deployment Architecture

### Frontend

- Platform: Vercel
- Framework: React + Vite
- Root directory: `frontend`
- Build command: `npm run build`
- Output directory: `dist`

### Backend

- Platform: Render
- Runtime: Node.js
- Root directory: `backend`
- Start command: `npm start`
- Health endpoint: `/api/health`

### Production environment configuration

Frontend:

```env
VITE_API_URL=https://<backend-domain>/api
VITE_WS_URL=wss://<backend-domain>
VITE_GOOGLE_CLIENT_ID=<google-client-id>
```

Backend:

```env
NODE_ENV=production
CLIENT_ORIGIN=https://<frontend-domain>
MONGODB_URI=<mongodb-atlas-uri>
JWT_SECRET=<secure-generated-secret>
TRUST_PROXY=1
```

Redis and AI provider variables are configured only when those integrations are enabled.

Secrets must never be committed to GitHub.

## 15. Known Limitations and Future Improvements

### Current limitations

- The demo match uses simulated deliveries rather than an external live cricket data feed.
- Bowling rotation and some cricket extras are simplified.
- Commentary processing and viewer counts have per-instance limitations.
- Browser authentication tokens are stored in localStorage.
- Ask Match numeric checks cannot verify every possible factual claim.
- Production load capacity has not been established through recorded load testing.

### Future improvements

- Durable distributed AI job processing.
- More comprehensive cricket scoring and player statistics.
- Licensed external cricket data provider integration.
- Stronger AI factual verification.
- Secure HttpOnly cookie-based authentication.
- Distributed viewer tracking.
- Push notifications and PWA support.
- Automated integration and load testing.

## 16. Engineering Trade-offs

| Decision | Reason |
|---|---|
| Modular monolith | Simpler deployment and maintenance |
| MongoDB | Flexible match and delivery data storage |
| Native WebSocket | Direct control over connection and replay behavior |
| Sequence numbers | Reliable ordering and reconnect recovery |
| Outbox pattern | Prevents database/event publication inconsistency |
| Redis optional | Supports distributed messaging without being mandatory for the MVP |
| Asynchronous AI | Prevents AI latency from blocking live scoring |
| Server-side roles | Prevents unauthorized admin actions |

## 17. Conclusion

Krikbuzz Live is designed around reliable delivery processing and real-time fan interaction.

The central architectural principle is that **live scoring must remain independent of AI availability**.

Persistent delivery history, sequence-based WebSocket replay, transaction-backed scoring and asynchronous AI processing form the foundation of the application.

The modular monolithic approach keeps the system understandable and deployable today while leaving room for future horizontal scaling.

---

**Project:** Krikbuzz Live  
**Repository:** https://github.com/Shaily-62/Krikbuzz-Live  
**Frontend:** React + Vite  
**Backend:** Node.js + Express  
**Database:** MongoDB Atlas  
**Real-time:** Native WebSockets  
**Deployment:** Vercel + Render
