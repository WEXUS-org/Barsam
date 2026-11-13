---
name: nextjs-scaffold
description: >-
    Use this skill when creating or scaffolding a brand-new production-grade Next.js App Router client application for BarsamClient.
    Guides step-by-step setup of Next.js 15, React 19, TypeScript configuration, server-only isolation,
    environment validation, centralized API client connecting exclusively to BarsamCore, and dynamic SEO controls.
---

# BarsamClient Next.js Scaffolding

This skill provides a standardized, step-by-step instruction manual to scaffold a robust, production-ready Next.js (App Router) client application for Barsam (customer and applicant portal) in TypeScript using proven boilerplate templates.

> [!IMPORTANT]
> This skill covers **only the scaffolding phase**: root configurations, dependencies, environment validation, server-only API gateway client, centralized SEO helpers, and route protection middleware. Do **not** build domain feature modules or UI views during this stage.

---

## Directory Architecture Overview

A scaffolded frontend application must conform to the following target structure:

```text
<project-root>/
├── .env.example
├── .env
├── .gitignore
├── .prettierrc
├── next.config.mjs
├── package.json
├── tsconfig.json
└── src/
    ├── actions/              # Server Actions for mutations
    ├── app/                  # Next.js App Router (RSC pages, layouts, error boundaries)
    │   ├── robots.ts         # Dynamic robots.txt generation & quarantine
    │   ├── sitemap.ts        # Dynamic sitemap.xml generation for plans, application & articles
    │   ├── layout.tsx
    │   ├── page.tsx
    │   ├── loading.tsx
    │   └── error.tsx
    ├── components/
    │   ├── common/           # Infrastructural server components (JsonLd)
    │   │   └── JsonLd.tsx
    │   ├── modules/          # Composed domain feature components
    │   └── ui/               # Atomic presentation primitives (Button, Modal, Input)
    ├── config/
    │   └── env.ts            # Server-only fail-fast Zod environment validation
    ├── lib/
    │   ├── api-client.ts     # Server-only HTTP client targeting BarsamCore
    │   └── seo.ts            # Centralized SEO & metadata generator
    ├── middleware.ts         # Session guard & dynamic X-Robots-Tag injection
    └── types/
        ├── api.ts            # Standard IApiResponse & ActionResult envelopes
        └── (Domain DTOs)
```

---

## Step-by-Step Scaffolding Procedure

### Step 1: Project Initialization and Base Configurations

1. **Create Root Directories**:
   Create the project directory layout:

   ```bash
   mkdir -p src/actions src/app src/components/common src/components/modules src/components/ui src/config src/lib src/types
   ```

2. **Configure `package.json`**:
   Copy [resources/package.json](./resources/package.json) to the project root. Update the `name` and `description` to match the specific application.

3. **Configure `tsconfig.json`**:
   Copy [resources/tsconfig.json](./resources/tsconfig.json) to the project root for strict TypeScript compilation with `@/*` path mapping.

4. **Configure Code Formatter (`.prettierrc`)**:
   Copy [resources/.prettierrc](./resources/.prettierrc) to the project root for unified formatting (`semi: false`, `useTabs: true`, `tabWidth: 4`, `singleQuote: true`, `trailingComma: "all"`).

5. **Configure Git Ignore (`.gitignore`)**:
   Copy [resources/.gitignore](./resources/.gitignore) to `.gitignore` to prevent tracking of `node_modules`, `.next`, `.env`, and IDE files.

6. **Configure Next.js Configuration (`next.config.mjs`)**:
   Copy [resources/next.config.mjs](./resources/next.config.mjs) to `next.config.mjs` to ensure security headers and dynamic `X-Robots-Tag` quarantine.

7. **Configure Environment Files**:
   - Copy [resources/.env.example](./resources/.env.example) to `.env.example`.
   - Copy `.env.example` to `.env` and set `INTERNAL_BACKEND_URL` to point to `BarsamCore`.

8. **Install Dependencies**:
   Run `npm install` to install all dependencies.

---

### Step 2: Foundational Modules & Gateway Client

1. **Fail-Fast Environment Validation (`src/config/env.ts`)**:
   Copy [resources/src/config/env.ts](./resources/src/config/env.ts) to `src/config/env.ts`. Validates server-side environment variables at boot, crashing immediately if `INTERNAL_BACKEND_URL` is missing.

2. **API & Action Envelopes (`src/types/api.ts`)**:
   Copy [resources/src/types/api.ts](./resources/src/types/api.ts) to `src/types/api.ts`. Defines the upstream `IApiResponse<T>` and `ActionResult<T>`.

3. **Server-Only Gateway Client (`src/lib/api-client.ts`)**:
   Copy [resources/src/lib/api-client.ts](./resources/src/lib/api-client.ts) to `src/lib/api-client.ts`.
   - Uses `server-only` to guarantee it never leaks to client-side bundles.
   - Automatically forwards session cookies from `cookies()`.
   - Automatically unwraps `IApiResponse<T>` into `{ data: T | null, error: string | null, status: number }`.

4. **Dynamic Metadata & SEO Helper (`src/lib/seo.ts`)**:
   Copy [resources/src/lib/seo.ts](./resources/src/lib/seo.ts) to `src/lib/seo.ts`. Configures `constructMetadata` helper providing default Persian brand titles (`[Page Title] | [Brand Name]`), compelling 120-160 character Persian descriptions, canonical URL links (`alternates.canonical`), OpenGraph/Twitter social cards (`og:locale: 'fa_IR'`), and dynamic robots indexing rules.

5. **Standard Robots Route (`src/app/robots.ts`)**:
   Copy [resources/src/app/robots.ts](./resources/src/app/robots.ts) to `src/app/robots.ts`. Standard robots.txt configuration dynamically blocking sensitive private paths (`/admin`, `/auth`, `/api`, `/private`) while allowing public indexing and linking directly to `/sitemap.xml`.

6. **Dynamic Sitemap Route (`src/app/sitemap.ts`)**:
   Copy [resources/src/app/sitemap.ts](./resources/src/app/sitemap.ts) to `src/app/sitemap.ts`. Dynamically emits `sitemap.xml` registering core storefront pages, facility plans, and published articles with appropriate search priorities (`priority`) and update frequencies (`changeFrequency`).

7. **Server-Side JSON-LD Injector (`src/components/common/JsonLd.tsx`)**:
   Copy [resources/src/components/common/JsonLd.tsx](./resources/src/components/common/JsonLd.tsx) to `src/components/common/JsonLd.tsx`. Introduces a lightweight server component that safely renders Schema.org JSON-LD structured data via `<script type="application/ld+json">`.

8. **Route Guard & Security Middleware (`src/middleware.ts`)**:
   Copy [resources/src/middleware.ts](./resources/src/middleware.ts) to `src/middleware.ts`. Injects `X-Robots-Tag` and guards private dashboard routes.

---

### Step 3: Core Shell Layout & Responsive Styling Baseline

1. **Standard Content Container Padding:**
   The primary container wrapping page content (in dashboard layouts or page wrappers) must strictly adhere to the standard responsive padding:
   ```tsx
   <main className="p-4 sm:p-6 2xl:p-10">
       {children}
   </main>
   ```
   This prevents excessive, space-wasting margins on mobile screens (`p-4`) while providing comfortable spacing on tablets (`sm:p-6`) and high-resolution displays (`2xl:p-10`).

2. **Mobile Hidden Scrollbar Utility (`.no-scrollbar`):**
   Ensure `.no-scrollbar` utility is defined (in `src/app/globals.css` or via Tailwind plugin) to allow smooth horizontal touch-scrolling for status tabs and filter bars without distracting scrollbars:
   ```css
   @layer utilities {
       .no-scrollbar::-webkit-scrollbar {
           display: none;
       }
       .no-scrollbar {
           -ms-overflow-style: none;
           scrollbar-width: none;
       }
   }
   ```

3. **Responsive Pagination Component (`Pagination`):**
   The shared pagination primitive (`@/components/ui/pagination.tsx`) must adapt its layout across viewports:
   - **Desktop View (`hidden sm:flex`):** Full numeric pagination with page number buttons, first/last shortcuts, and jump indicators.
   - **Mobile View (`flex sm:hidden`):** Compact summary showing only Previous and Next navigation buttons (each meeting `min-h-[44px] min-w-[44px]`) and a current page indicator (e.g., "Page 1 of 8"), preventing wide 10-button number trains from causing layout breakage or overflow.

---

### Step 4: Scaffolding Verification Checklist

Before developing feature modules, verify that:
1. `npm run typecheck` passes with zero errors.
2. `server-only` is imported in `src/config/env.ts` and `src/lib/api-client.ts`.
3. `.env` has no `NEXT_PUBLIC_` prefix for `INTERNAL_BACKEND_URL`.
4. DevTools Network tab privacy standards are respected (backend URLs are purely server-side).
5. Content container padding conforms to `p-4 sm:p-6 2xl:p-10`.
6. Utility class `.no-scrollbar` is configured for mobile tab navigation.
7. Pagination components provide a compact mobile-friendly mode.
8. `src/app/robots.ts` blocks private paths (`/admin`, `/auth`, `/api`, `/private`) and links to `/sitemap.xml`.
9. `src/app/sitemap.ts` emits valid sitemap entries with appropriate `priority` and `changeFrequency`.
10. `src/components/common/JsonLd.tsx` and `src/lib/seo.ts` are ready for Persian brand metadata and Schema.org structured data.

