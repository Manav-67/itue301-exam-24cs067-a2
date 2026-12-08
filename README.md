# SwiftParcel — Courier Booking & Tracking System

## Running the Project

### Backend & MongoDB Setup
1. Ensure MongoDB is running locally (or provide an Atlas URI).
2. Copy `backend/.env.example` to `backend/.env` and configure `MONGO_URI`, `JWT_SECRET`, and `PORT`.
3. Install dependencies, seed the initial hubs (including one non-operational hub), and start the server:
```bash
cd backend
npm install
npm run seed
npm start
# or: node server.js
```

### Frontend
1. Copy `frontend/.env.example` to `frontend/.env` and set `VITE_API_URL=http://localhost:5000`.
2. Install dependencies and start the Vite dev server:
```bash
cd frontend
npm install
npm run dev
```

## Task 2: Lazy Loading Bundle Size Comparison

Measured with `npm run build` (`vite build`) in `frontend/`:

| Build State | Main JS Bundle | Gzip Size | Separate `AgentPanel` Chunk |
| --- | --- | --- | --- |
| Before lazy loading | `dist/assets/index-BNtTGQIc.js` — 271.07 kB | 85.60 kB | None |
| After lazy loading (`React.lazy` + `Suspense`) | `dist/assets/index-TC2IPX0J.js` — 272.44 kB | 86.20 kB | `dist/assets/AgentPanel-znZmK3xy.js` — 0.64 kB (gzip: 0.35 kB) |

## Task 3: Richardson Maturity Model

This API reaches **Level 2** of the Richardson Maturity Model because it exposes distinct resource URIs (`/api/v1/auth`, `/api/v1/hubs`, `/api/v1/parcels`) paired with proper HTTP verbs (`GET`, `POST`, `PATCH`) and semantically accurate HTTP status codes (`200`, `201`, `400`, `401`, `403`, `404`, `409`, `500`). It does not implement Level 3 because responses do not include HATEOAS hypermedia controls.

## Task 5: Caching Response-Time Evidence & Scaling Analysis

### (b) `GET /api/v1/hubs` Response-Time Comparison (Postman)

Record 3 `MISS` (first request / after `PATCH /api/v1/hubs/:id`) and 3 `HIT` (subsequent cached requests within 60s) response times from Postman:

| Request # | `X-Cache: MISS` (ms) | `X-Cache: HIT` (ms) |
| --- | --- | --- |
| 1 | _TBD (record in Postman)_ | _TBD (record in Postman)_ |
| 2 | _TBD (record in Postman)_ | _TBD (record in Postman)_ |
| 3 | _TBD (record in Postman)_ | _TBD (record in Postman)_ |
| **Average** | _TBD ms_ | _TBD ms_ |

**Interpretation:** Cache `HIT` responses are significantly faster than `MISS` responses because `node-cache` serves the hub list directly from in-memory RAM instead of querying MongoDB over the network/disk on every request.

### (d) Scaling Analysis (3 Backend Instances Behind a Load Balancer)

With 3 instances behind a load balancer, `node-cache` lives separately inside each process's RAM, so invalidating `'hubs:all'` on Instance A leaves stale hub data cached in Instances B and C and causes redundant cache misses across instances. Similarly, an in-process `EventEmitter` only delivers `parcel-booked` events inside the single Node process that emitted them and loses in-flight 2-second notification jobs if that instance crashes or restarts. To fix this, replace `node-cache` with a shared external cache such as **Redis** and replace the in-process `EventEmitter` with a durable message queue/broker such as **BullMQ (backed by Redis)** or **RabbitMQ**. Externalizing both cache and background job state keeps all 3 API instances **stateless**, allowing the load balancer to route any request to any instance safely and scale horizontally.

