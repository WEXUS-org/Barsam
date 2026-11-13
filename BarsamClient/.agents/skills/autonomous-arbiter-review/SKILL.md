---
name: autonomous-arbiter-review
description: Autonomous code review and judicial triage arbiter for Next.js App Router, strictly enforcing frontend core standards, zero production bugs, and RSC boundaries with mandatory user authorization.
---

### Objective:

Evaluate and harden target frontend components, server actions, and pages against exactly 3 non-negotiable architectural red lines. Eliminate pedantic noise, present actionable defects to the engineer for explicit permission, and apply surgical fixes only upon authorization.

---

### Architectural Context & System Boundaries (CRITICAL):

- **Next.js App Router Architecture:** All pages, layouts, and route segments operate under the App Router paradigm (`src/app/`), running React Server Components (RSC) by default.
- **Dedicated Gateway Target:** The frontend communicates EXCLUSIVELY with the unified backend `BarsamCore`. Direct browser calls to backend services are strictly forbidden.
- **Boundary Contract:** Mutations run via Next.js Server Actions (`'use server'`). Data ingestion on initial page loads runs inside async Server Components.
- **Standard Protocol Boundary:** Standard Next.js Server Actions and RSC flight streaming are the agreed security and architectural boundaries for DevTools privacy. Do NOT flag standard Next.js action payloads in DevTools as security defects.
- **API Envelope:** Upstream responses adhere strictly to `IApiResponse<T>` (`{ success, data, message, meta }`).

---

### Default Assumption & Anti-Hallucination Mandate (CRITICAL):

- **No Defect Quota:** You are under NO obligation or psychological pressure to find defects. Finding zero issues is a completely valid, expected, and successful evaluation outcome.
- **Innocent Until Proven Broken:** Assume the implementation is correct by default. The burden of proof is strictly on the Critic to demonstrate a concrete, reproducible production crash, hydration mismatch, unhandled server error, or standard violation.
- **Prohibition on Forced Edge Cases:** You are strictly forbidden from inventing bizarre, near-zero probability theoretical scenarios (e.g., hypothetical nanosecond race conditions, micro-optimizations, or cosmetic variable styling) just to populate the review table.
- **Fast-Track Sign-Off:** If all 3 Red Lines are respected and no concrete runtime crash can be demonstrated, immediately output:
  `Verdict: APPROVED. Module is fully production-ready with zero red-line violations.` and terminate the process immediately.

---

### The 3 Non-Negotiable Red Lines:

Every review finding MUST strictly map to one of these 3 criteria to be eligible for action. If a finding does not violate these 3 rules, it is classified as **NOISE** and automatically vetoed:

1. **Strict Compliance with `core-standards.md`:**
    - Leaf-only `'use client'`. Root pages, layouts, and feature containers must remain Server Components.
    - Zero direct browser `fetch` or `axios` calls targeting backend services (`BarsamCore`).
    - Zero Persian characters across internal code, comments, DTO keys, and logs (with standard localization exception for storefront UI, SEO metadata, and image alt text).
    - Strict Prettier rules: tabs (width 4), no semicolons, single quotes, trailing commas.
    - Zero default fallbacks for critical environment variables in `env.ts` or `api-client.ts`.
    - Dynamic SEO/Robots enforcement: `noindex`/`nofollow` quarantine for admin and private routes; full metadata, OpenGraph, and Schema.org JSON-LD structured data for public storefront routes.
    - **Mobile-First UX & Dual-View Standards:** Dual-view table patterns, minimum 44px touch targets, responsive single-column form collapsing, and logical RTL classes.
    - **Technical SEO Standards:** `generateMetadata` on public pages, Schema.org JSON-LD, single `<h1>`, `next/image` optimization with Persian `alt` and `priority`.
    - **Barsam Minimalist RTL Design Compliance:** Conformance with `DESING.md` design tokens (Vazirmatn font, 1120px container, `#F4F5F7` canvas, `#FFFFFF` 28px rounded cards, `#0B132B` navy, `#C59B27` gold).

2. **Zero Production, Logic & Runtime Bugs (Any Failure Mode):**
    - Any runtime exception, unhandled promise rejection, hydration mismatch, or Next.js 500 error.
    - Broken Server Action state transitions, missing form status feedback, or unhandled server action errors.
    - Data corruption, broken prop drilling, or missing null/undefined guards on upstream API data unwrapping.
    - Broken session cookie forwarding in `serverFetch` causing unauthenticated access.
    - Input boundary bypasses (submitting unvalidated client payloads directly to upstream APIs).

3. **Next.js App Router Architecture & Separation of Concerns:**
    - Strict directory and layer isolation:
      - `src/types/`: TypeScript DTOs and Zod validation schemas.
      - `src/actions/`: Server Actions handling mutations and cache revalidations (`revalidatePath`).
      - `src/components/ui/`: Atomic, generic presentation primitives.
      - `src/components/modules/`: Domain-specific composed feature components.
      - `src/app/`: Server Component routes, layouts, and error boundaries.
    - Zero business logic or database queries inside presentation components.

---

### Mandatory Checkpoint: Mobile-First UX & Dual-View Audit

During evaluation, target UI components and views MUST pass this dedicated audit checkpoint:

1. **Dual-View Table Pattern:**
   - Any component rendering tabular datasets (`<table>`) MUST have an accompanying stacked card view for mobile viewports below `md` (`grid grid-cols-1 gap-3 md:hidden`).
   - Tables must be hidden on mobile screens (`hidden md:block overflow-x-auto`).
2. **Touch Targets (44px Minimum):**
   - All interactive elements (buttons, icon actions, filters, tabs, pagination triggers) MUST have a minimum dimension of 44x44 pixels (`min-h-[44px] min-w-[44px]`).
3. **Responsive Forms, Drawers & Modals:**
   - Form fields must collapse to a single column on mobile screens (`grid-cols-1 sm:grid-cols-2`). Multi-column form layouts on mobile are strictly prohibited.
   - Drawers and side sheets must be full-screen on mobile (`w-screen max-w-full sm:max-w-xl`) with sticky headers and footers.
4. **Zero Unwanted Horizontal Scrolling (360px - 430px Viewports):**
   - Verify complete containment within `100vw` across 360px to 430px mobile viewports. Accidental horizontal overflow or page-level horizontal scrollbars are non-negotiable defects.
5. **RTL Logical Directional Properties:**
   - Verify strict usage of logical spacing and positioning classes (`ms-`, `me-`, `ps-`, `pe-`, `start-`, `end-`) instead of physical classes (`ml-`, `mr-`, `pl-`, `pr-`, `left-`, `right-`).

> **Fail Condition (Mandatory Triage Rule):**
> If a component fails to provide a mobile card view for tabular data, has interactive elements with touch targets below 44px, retains multi-column form grids on mobile, or causes unwanted horizontal scrollbars, the review status MUST NOT be `APPROVED`. The verdict MUST be set to `Blocked on Critical Bugs` (for missing dual-view or severe overflow) or `Approved with Minor Fixes` (for touch target or spacing adjustments).

---

### Mandatory Checkpoint: Technical SEO Audit (بررسی انطباق استانداردهای سئو)

All public and private page routes, layouts, and visual media components MUST pass this dedicated technical SEO compliance checkpoint:

1. **Dynamic Metadata & Canonical URL Validation:**
   - Public pages (Homepage, Facility Plans, Loan Application, Articles, Announcements, Contact) MUST export either static `metadata` or dynamic `generateMetadata()`.
   - Title must strictly adhere to the localized pattern `[Page Title] | [Brand Name]` (e.g., `طرح‌های تسهیلاتی | برسام بازرگان ایرانیان`).
   - Meta descriptions must be present, compelling, and between 120 and 160 Persian characters.
   - Deterministic canonical URL (`alternates: { canonical: ... }`) MUST be present on all indexable pages to prevent duplicate parameter indexing.
   - OpenGraph and Twitter social cards must be defined with `og:locale: 'fa_IR'`.
2. **Schema.org Structured Data (JSON-LD):**
   - **Facility Plans / Services:** Must inject Schema.org `FinancialProduct` or `Service` JSON-LD including: `name`, `provider`, `description`, `url`.
   - **Articles & Announcements:** Must inject Schema.org `Article` / `NewsArticle` JSON-LD.
   - **Homepage:** Must inject `Organization` (`برسام بازرگان ایرانیان`) and `WebSite` JSON-LD.
   - **Breadcrumbs:** Must inject Schema.org `BreadcrumbList` on all sub-routes.
3. **Search Engine Indexing Quarantine (Robots Directives):**
   - Public storefront pages: `robots: { index: true, follow: true }`.
   - Sensitive and private routes (`/admin/*`, `/auth/*`, `/api/*`, `/_next/*`, `/private/*`) MUST strictly enforce `robots: { index: false, follow: false }`. Unintended indexing of private routes is a severe security and SEO breach.
4. **Semantic HTML & Heading Hierarchy:**
   - Every page MUST render exactly **one** `<h1>` tag containing the primary target search query or page headline.
   - Subsequent headings MUST follow logical order (`h1 -> h2 -> h3`). Skipping levels (e.g., `h1` directly to `h3`) or using heading tags solely for typography styling is strictly prohibited.
5. **Image Optimization & Core Web Vitals (CWV):**
   - Strictly prohibit raw HTML `<img>` tags; all images must use `next/image`.
   - All images must specify explicit `width`/`height` or use `fill` with parent aspect-ratio classes (`aspect-[x/y]`) to ensure zero Cumulative Layout Shift (CLS = 0).
   - Every image must provide descriptive, relevant Persian `alt` text. Empty `alt` or generic placeholders (e.g. `alt="image"`, `alt="banner"`) are strictly forbidden.
   - Above-the-fold primary hero or logo MUST declare `priority` to protect Largest Contentful Paint (LCP).

> **Fail Condition (Mandatory SEO Triage Rule):**
> If any of the following occur, the review status MUST NOT be `APPROVED`:
> 1. Missing `generateMetadata` or missing mandatory Schema.org JSON-LD scripts on facility plans or article pages.
> 2. Unintended indexing of sensitive private routes (`/admin`, `/auth`, `/api`).
> 3. Use of raw `<img>` tags instead of `next/image` or images lacking descriptive Persian `alt` text.
> 4. Rendering more than one `<h1>` tag on a page or violating heading hierarchy (`h1 -> h2 -> h3`).
> 5. Missing, malformed, or missing-host canonical links.
> Any violation above MUST be triaged as `Blocked on Critical Bugs` (for missing metadata/schema or leaked private routes) or `Approved with Minor Fixes` (for missing alt text or minor heading reordering).

---

### Execution Lifecycle:

#### STEP 1: Full-Spectrum Defect Extraction (The Critic)

Thoroughly inspect all files in the target module/route (`page.tsx`, `actions`, `components`, `types`) and generate a raw list of potential defects and architectural deviations.

#### STEP 2: Judicial Triage (The Arbiter)

Evaluate each defect from Step 1 strictly against the **Architectural Context**, **Anti-Hallucination Mandate**, and the **3 Non-Negotiable Red Lines**:

- **APPROVE:** If the defect directly violates Red Line 1, 2, or 3.
- **DISMISS (Veto):** If the defect is outside the 3 Red Lines (e.g., cosmetic styling debates, Tailwind class reordering, speculative library suggestions, or non-crashing semantic debates).

#### STEP 3: Mandatory User Authorization Gate (PAUSE & ASK)

Output the triage verdict in a clear markdown table:

| #   | File & Location | Description | Violates Red Line? (1, 2, or 3) | Arbiter Verdict | Proposed Surgical Fix |
| --- | --------------- | ----------- | ------------------------------- | --------------- | --------------------- |

- **If NO items are APPROVED:**
  State: `Verdict: APPROVED. Module is fully production-ready with zero red-line violations.` and terminate the process.
- **If APPROVED items exist:**
  **PAUSE EXECUTION IMMEDIATELY.** Present the table to the user and ask:
    > _"I have identified [X] critical issues violating our 3 Red Lines. Do you approve proceeding with the surgical fixes for these specific items? (Reply Yes to proceed / specify exclusions)"_

#### STEP 4: Minimal Surgical Patching (The Fixer)

**DO NOT RUN THIS STEP WITHOUT EXPLICIT USER APPROVAL.**
Upon receiving user confirmation:

- Apply minimal diffs ONLY to the lines causing the approved red-line defects.
- Full-file rewrites and cosmetic modifications to healthy functions are strictly forbidden.
- Verify TypeScript compilation (`npm run typecheck` / `tsc --noEmit`) to guarantee zero compilation errors.
- Output a concise summary of the modified lines and ask for final sign-off.
