# Barsam — Full-Stack Commercial & Trading Platform

A full-stack commercial and vehicle-leasing / financial-facilities platform built as a three-service monorepo using a **Backend-for-Frontend (BFF)** architecture.

---

## Architecture Overview

```text
Browser ──► BarsamClient (Next.js 15, :3000)       ──┐
                                                     ├──► BarsamApi (Express + TS, :4001/api/v1)
Browser ──► AdminPanelClient (Next.js 15, :3001)   ──┘      ├── MongoDB (Mongoose + Session Store)
                                                            ├── Redis (OTP, Rate Limiting & Locks)
                                                            ├── MinIO (S3-Compatible Media Storage)
                                                            └── SMS.ir Gateway (OTP & Notifications)
```

All client-to-backend communication flows server-side through Next.js Server Components, Server Actions, and Route Handlers (`INTERNAL_BACKEND_URL`), keeping the backend API isolated on the internal Docker network without direct public port exposure.

---

## Monorepo Structure

```text
Barsam/
├── BarsamClient/               # Public storefront & applicant portal (Next.js 15, React 19)
├── AdminPanelClient/           # Administrative management console (Next.js 15, React 19)
├── BarsamApi/                  # Core REST API & domain services (Node.js, Express, TypeScript)
│   ├── src/modules/            # auth, users, admin, plans, applications, articles, announcements, banners, contacts, media, sms, audit-logs
│   ├── test/                   # Node.js integration & regression test suites
│   └── docker-compose.yml      # Local development backing services (MongoDB, Redis, MinIO)
└── docker-compose.example.yml  # Production-style orchestration template
```

### Services

- **`BarsamClient`**: Public-facing RTL portal featuring facility plans, dynamic hero banners, news/announcements timeline, articles, contact forms, Schema.org JSON-LD SEO, and a two-stage OTP facility application workflow.
- **`AdminPanelClient`**: Role-based administrative dashboard with password/OTP/2FA authentication, session management, dynamic CMS (articles, announcements, banners, plans), application review, Excel (`.xlsx`) export with Jalali dates, user/operator management, and audit logs.
- **`BarsamApi`**: Modular Express + TypeScript backend providing `express-session` authentication (`connect-mongo`), Redis-backed OTP throttling and brute-force lockouts, presigned MinIO upload/download URLs, SMS.ir integration (with dev mock mode), and structured Pino logging.

---

## Tech Stack

| Layer | Technologies |
| --- | --- |
| **Frontends** | Next.js 15 (App Router), React 19, TypeScript, Tailwind CSS, Zod, Motion, Lucide React, Sonner |
| **Backend API** | Node.js 20, Express, TypeScript, express-validator, express-session, Helmet, CORS, Pino, ExcelJS, bcrypt |
| **Data & Storage** | MongoDB (Mongoose), Redis (`ioredis`), MinIO (`minio` S3 client) |
| **DevOps** | Docker, Multi-stage Dockerfiles, Docker Compose |

---

## Local Setup

### Option 1: Docker Compose (Full Stack)

1. Copy the orchestration template and configure all placeholder secrets and URLs:
   ```bash
   cp docker-compose.example.yml docker-compose.yml
   ```
   Update every `your_*` / `example.com` value (MongoDB URI, Redis password, `SESSION_SECRET`, MinIO keys, `SMS_IR_API_KEY`, and `ADMIN_DEFAULT_PASSWORD`).

2. Build and start all services:
   ```bash
   docker compose up -d --build
   ```

### Option 2: Local Development (Per-Service)

1. **Start backing infrastructure** (MongoDB, Redis, MinIO) using local installations or `BarsamApi/docker-compose.yml` (update `MINIO_ROOT_USER` / `MINIO_ROOT_PASSWORD` in `BarsamApi/docker-compose.yml` or provide credentials matching your `.env`).

2. **Configure environment variables** in each service:
   ```bash
   cp BarsamApi/.env.example BarsamApi/.env
   cp BarsamClient/.env.example BarsamClient/.env
   cp AdminPanelClient/.env.example AdminPanelClient/.env
   ```
   Fill in required secrets in `BarsamApi/.env` (`SESSION_SECRET`, `MINIO_ACCESS_KEY`, `MINIO_SECRET_KEY`, `ADMIN_DEFAULT_PASSWORD`, etc.).

3. **Install dependencies and run each service:**
   ```bash
   # Terminal 1 — Backend API (http://localhost:4001)
   cd BarsamApi && npm install && npm run dev

   # Terminal 2 — Public Portal (http://localhost:3000)
   cd BarsamClient && npm install && npm run dev

   # Terminal 3 — Admin Console (http://localhost:3001)
   cd AdminPanelClient && npm install && npm run dev
   ```

---

## Verification Scripts

Each workspace exposes standard scripts in its `package.json`:

- **TypeScript check:** `npm run typecheck` (in `BarsamApi`, `BarsamClient`, `AdminPanelClient`)
- **Production build:** `npm run build`
- **Linting (Next.js apps):** `npm run lint`
- **Backend integration tests:** `cd BarsamApi && npm run build && npm test` (requires running MongoDB, Redis, and MinIO instances configured in `BarsamApi/.env`)
