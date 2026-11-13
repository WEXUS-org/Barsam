---
name: expressjs-scaffold
description: >-
    Use this skill when creating or scaffolding the BarsamCore unified backend microservice.
    Guides step-by-step setup of TypeScript configuration, environment validation, Pino logging,
    MongoDB connection, global error handling, graceful shutdown, health check, and Docker containerization.
---

# BarsamCore Express.js Backend Scaffolding

This skill provides a standardized, step-by-step instruction manual to scaffold the BarsamCore unified backend service in TypeScript using proven boilerplate templates.

> [!IMPORTANT]
> This skill covers **only the scaffolding phase**: root configurations, dependencies, environment management, database connectivity, global interceptors/error handlers, graceful shutdown, and containerization. Do **not** build domain modules or feature logic during this stage.

---

## Directory Architecture Overview

A scaffolded microservice must conform to the following target structure:

```text
<service-root>/
├── .dockerignore
├── .env.example
├── .env
├── .gitignore
├── .prettierrc
├── Dockerfile
├── docker-compose.yml
├── package.json
├── tsconfig.json
└── src/
    ├── app.ts
    ├── server.ts
    ├── common/
    │   ├── config/
    │   │   ├── db.ts
    │   │   └── env.ts
    │   ├── exceptions/
    │   │   ├── customError.ts
    │   │   └── gatewayError.ts
    │   ├── interceptors/
    │   │   ├── error.interceptor.ts
    │   │   └── response.interceptor.ts
    │   └── tools/
    │       └── logger.ts
    └── modules/
        └── (Domain modules will be added after scaffolding)
```

---

## Step-by-Step Scaffolding Procedure

### Step 1: Project Initialization and Base Configurations

1. **Create Root Directories**:
   Create the project root and source directories:

    ```bash
    mkdir -p src/common/config src/common/exceptions src/common/interceptors src/common/tools src/modules
    ```

2. **Configure `package.json`**:
   Copy [resources/package.json](./resources/package.json) to the service root. Update the `name` and `description` fields to match the specific microservice identity.

3. **Configure `tsconfig.json`**:
   Copy [resources/tsconfig.json](./resources/tsconfig.json) to the service root for strict TypeScript compilation.

4. **Configure Code Formatter (`.prettierrc`)**:
   Copy [resources/.prettierrc](./resources/.prettierrc) to the service root for unified formatting (`semi: false`, `useTabs: true`, `tabWidth: 4`, `singleQuote: true`, `trailingComma: "all"`).

5. **Configure Git Ignore (`.gitignore`)**:
   Copy [resources/.gitignore](./resources/.gitignore) to `.gitignore` to prevent tracking of `node_modules`, `dist`, `.env`, logs, and temporary IDE files.

6. **Configure Environment Files**:
    - Copy [resources/.env.example](./resources/.env.example) to `.env.example`.
    - Copy `.env.example` to `.env` and set appropriate local defaults (service port, MongoDB database name).

7. **Install Dependencies**:
   Run `npm install` to install all runtime dependencies and dev dependencies.

---

### Step 2: Core Tools, Exceptions, and Interceptors

1. **Structured Logging (`src/common/tools/logger.ts`)**:
    - Copy [resources/src/common/tools/logger.ts](./resources/src/common/tools/logger.ts) to `src/common/tools/logger.ts`.
    - Utilizes `pino` (and `pino-pretty` for non-production) with an `AppLogger` wrapper providing `info`, `warn`, `error`, and `debug` logging methods with structured metadata.

2. **Base Exceptions (`src/common/exceptions/`)**:
    - Copy [resources/src/common/exceptions/customError.ts](./resources/src/common/exceptions/customError.ts) to `src/common/exceptions/customError.ts` (base class capturing status code and stack trace).
    - Copy [resources/src/common/exceptions/gatewayError.ts](./resources/src/common/exceptions/gatewayError.ts) to `src/common/exceptions/gatewayError.ts` (specialized exception for external gateway/downstream service errors).

3. **Global Interceptors (`src/common/interceptors/`)**:
    - Copy [resources/src/common/interceptors/error.interceptor.ts](./resources/src/common/interceptors/error.interceptor.ts) to `src/common/interceptors/error.interceptor.ts`.
        - `validationErrorhandler`: Formats validation errors from `express-validator` into 422 HTTP exceptions.
        - `errorHandler404`: Handles unhandled routes with a clean 404 response.
        - `errorController`: Global Express error handling middleware logging stack traces in development and returning consistent `{ message }` JSON payloads.
    - Copy [resources/src/common/interceptors/response.interceptor.ts](./resources/src/common/interceptors/response.interceptor.ts) to `src/common/interceptors/response.interceptor.ts`.
        - `sendResponse`: Pure functional response interceptor to dispatch standardized `{ success: true, data, message, meta }` payloads.

---

### Step 3: Environment Validation and Database Connection

1. **Strict Environment Validation (`src/common/config/env.ts`)**:
    - Copy [resources/src/common/config/env.ts](./resources/src/common/config/env.ts) to `src/common/config/env.ts`.
    - Validates that mandatory variables (`PORT`, `NODE_ENV`, `MONGO_URI`) exist and have valid values upon application startup.
    - Throws immediate startup errors if required variables are missing or misconfigured.

2. **MongoDB Connection Manager (`src/common/config/db.ts`)**:
    - Copy [resources/src/common/config/db.ts](./resources/src/common/config/db.ts) to `src/common/config/db.ts`.
    - Implements `connectDB()` and `disconnectDB()` with Mongoose connection lifecycle listeners (`connected`, `error`, `disconnected`).

---

### Step 4: Express Application Setup (`src/app.ts`)

1. **Copy App Template**:
   Copy [resources/src/app.ts](./resources/src/app.ts) to `src/app.ts`.

2. **Application Middleware Chain**:
   Ensure the following order is preserved:
    1. Security middlewares: `helmet()`, `cors()`
    2. Body parsers: `express.json()`, `express.urlencoded({ extended: true })`
    3. Health check route: `GET /health` using `sendResponse` returning `{ status: 'ok', uptime }`
    4. Feature routes mount point
    5. Fallback 404 handler: `errorHandler404`
    6. Global error interceptor: `errorController`

---

### Step 5: Server Entrypoint and Graceful Shutdown (`src/server.ts`)

1. **Copy Server Entrypoint**:
   Copy [resources/src/server.ts](./resources/src/server.ts) to `src/server.ts`.

2. **Graceful Shutdown Features**:
    - Initiates database connection before opening the HTTP port.
    - Listens to `SIGTERM` and `SIGINT` signals to gracefully close the HTTP server and terminate database connections.
    - Sets a 10-second fail-safe timeout to force termination if pending requests hang.
    - Catches and logs `unhandledRejection` and `uncaughtException`.

---

### Step 6: Docker and Containerization

1. **Docker Ignore (`.dockerignore`)**:
   Copy [resources/.dockerignore](./resources/.dockerignore) to `.dockerignore`.

2. **Multi-Stage Dockerfile (`Dockerfile`)**:
   Copy [resources/Dockerfile](./resources/Dockerfile) to `Dockerfile`.
    - Multi-stage build:
        - `builder`: Installs all dependencies and runs `npm run build`.
        - `runner`: Uses `node:20-alpine`, installs only production dependencies, runs as non-root `node` user, and exposes the configured service port.

3. **Docker Compose (`docker-compose.yml`)**:
   Copy [resources/docker-compose.yml](./resources/docker-compose.yml) to `docker-compose.yml`.
    - Configures container name, environment variable loading via `.env`, port mapping, network isolation, and automated health checks (`GET /health`).

---

## Verification & Sanity Checklist

After completing the steps above, run the following verification checks:

1. **Type Check**:

    ```bash
    npm run typecheck
    ```

    _Expected_: Passes with zero TypeScript errors.

2. **Build Compilation**:

    ```bash
    npm run build
    ```

    _Expected_: Generates compiled CommonJS files in `./dist`.

3. **Development Boot Test**:

    ```bash
    npm run dev
    ```

    _Expected_: Connects to MongoDB (if available) and logs `Server is running on port <PORT> in <NODE_ENV> mode`.

4. **Health Check Verification**:
    ```bash
    curl http://localhost:<PORT>/health
    ```
    _Expected_: Returns HTTP 200 `{"success":true,"data":{"status":"ok","uptime":...}}`.
