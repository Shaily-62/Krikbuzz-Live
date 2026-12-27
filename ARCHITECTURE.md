# Architecture

## Overview
React (Vercel) calls one Node/Express service (Render) over REST and a native WebSocket. The service runs the API, sockets, simulator, outbox relay and commentary queue. MongoDB Atlas is the source of truth; Redis (optional) carries Pub/Sub and rate limits.

A modular monolith was chosen: one deployable unit is enough at demo scale and is simpler to run and explain.

## Layers (backend/src)
config, models, routes, services (business rules), middleware, validators, websocket, ai, scripts. `scoreboard.service.js` is pure so cricket rules are testable without a database. Route handlers are thin and live in the route files (no separate controller layer).

## Data
User, Match (score and cards), Ball (unique matchId+seq), OutboxEvent, Prediction (unique user+match+innings+over), ChatMessage, Commentary.

## Ball pipeline
One transaction updates the Match, inserts the Ball and writes an outbox row. The relay publishes it, scores predictions when an over ends, then marks the row. A failure leaves the row for retry. AI work is queued afterwards and never awaited.

## WebSocket replay
The client joins the room before the database is read. Each client has one promise chain: replay first, live events queued behind it. A sequence gap triggers another database read; old sequences are dropped. MongoDB, not Redis, is used for replay.

## Predictions
The prediction transaction writes to the Match only if `openOver` matches. This conflicts with a concurrent ball commit, so late entries are rejected.

## Authentication
bcrypt, JWT with tokenVersion, server-verified Google ID tokens. Public signup is always `fan`. Existing password accounts are never linked automatically.

## AI
OpenAI-compatible provider adapter with primary and fallback, timeout, retry with jitter, circuit breaker and daily token cap. Commentary runs only with viewers, in a 20-item queue. Ask the Match sends a small fact object and rejects answers with numbers not in it. Moderation fails closed.

## Failures
MongoDB down: writes fail, no ball is published. Redis down: local delivery, in-memory limits. AI down: balls continue; commentary shows unavailable. Restart: sockets close with 1012 and replay.

## Scaling
The simulator uses a database lease; Redis Pub/Sub reaches other instances. No load capacity is claimed until tested.

## Known limitations
- Commentary queue, token budget and viewer count are per instance; no BullMQ.
- Token is kept in localStorage.
- Players are numbered; bowling rotation and extras are simplified.
- The number check in Ask the Match cannot verify non-numeric claims.
- No profile or admin dashboard pages; Google linking has an API but no screen.
- Integration and load results are not yet recorded.
