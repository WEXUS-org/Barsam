---
description: Universal architecture, coding, security, and rendering standards for Next.js App Router client applications.
globs: ['**/*.ts', '**/*.tsx', '**/*.json', 'Dockerfile', 'docker-compose.yml']
---

# Frontend Core Engineering Standards & Guardrails

## 1. Architectural Philosophy (Server-First Next.js App Router)

- **App Router Paradigm:** All client code must strictly adhere to the Next.js App Router standard (`src/app/`). All pages, layouts, and route segments must leverage React Server Components (RSC) by default.
- **RSC Boundaries (Leaf-Only Interactivity):** Add `'use client'` strictly at leaf nodes where DOM events, browser APIs, or interactive React hooks (`useState`, `useEffect`, `useActionState`) are indispensable. Never turn a whole page, layout, or feature container into a client component.
- **Server Data Ingestion:** Initial data fetching MUST occur exclusively on the server (inside async RSC or Server Actions). Direct HTTP or WebSocket calls to backend services from the browser are strictly forbidden.

## 2. Upstream Backend Gateway Isolation & DevTools Privacy

- **Single Gateway Target:** The frontend communicates EXCLUSIVELY with the unified backend `BarsamCore` via server-side utilities (`serverFetch`). Direct HTTP or WebSocket calls to backend services from the browser are strictly forbidden.
- **Network Tab Architecture Masking:** 
  - On page load, all querying is executed server-side via RSC. The browser receives pre-rendered HTML and RSC flight streams, leaving the DevTools Network tab completely free of backend endpoints or direct database queries.
  - Mutations are performed via Next.js Server Actions (`'use server'`). The browser talks only to internal Next.js action endpoints, preventing exposure of internal service URLs, service topologies, and private credentials.
- **Zero Public Leakage of Backend Secrets:** Internal backend URLs, internal API keys, and session secrets must remain strictly in private server-side environment variables (`INTERNAL_BACKEND_URL`). NEVER expose backend infrastructure details using the `NEXT_PUBLIC_` prefix.

## 3. Upstream API Contract & Response Envelope

- **Strict Envelope Adherence:** `BarsamCore` dispatches all responses through the standardized `IApiResponse<T>` format:
  ```typescript
  export interface IApiResponse<T = unknown> {
  	success: boolean
  	data?: T
  	message?: string
  	meta?: Record<string, unknown>
  }
  ```
- **Mandatory Payload Unwrapping:** The server fetch client (`@/lib/api-client`) must parse this contract, automatically extracting and typing `response.data` for consumers, while surfacing `message` on error. Consumers must never receive the raw envelope in place of domain data.

## 4. Dynamic SEO & Indexing Quarantine

- **Dynamic Search Quarantine:** When configured for an admin panel (`IS_ADMIN="true"` or private admin routes), all indexing must be strictly blocked at both HTTP header level and HTML metadata level:
  ```ts
  robots: {
  	index: false,
  	follow: false,
  	noarchive: true,
  	nocache: true,
  	googleBot: {
  		index: false,
  		follow: false,
  		noarchive: true,
  	},
  }
  ```
- **HTTP Header Guard:** Admin routes must emit `X-Robots-Tag: noindex, nofollow, noarchive` via Next.js middleware or route configs to quarantine static assets and API routes.
- **Extensible Public Meta:** When building customer-facing public routes (`IS_ADMIN="false"`), metadata generation via `@/lib/seo` must support canonical URLs, OpenGraph descriptors, Twitter summary cards, and JSON-LD schema objects.

## 5. Fail-Fast Environment Configuration

- **Zero Default Fallbacks:** NO default fallbacks for critical environment variables (e.g., `process.env.INTERNAL_BACKEND_URL || 'http://localhost:5000'` is strictly prohibited).
- **Startup Crash Policy:** The application MUST validate all environment variables at startup (`src/config/env.ts`) using Zod, crashing immediately if any required variable is missing or malformed.

## 6. Prettier & Code Formatting Standards

- **Semicolons (`semi: false`):** NEVER use trailing semicolons (`;`) at the end of statements or declarations.
- **Quotes (`singleQuote: true`):** ALWAYS use single quotes (`'`) for strings in TypeScript/TSX (except JSON and template literals).
- **Indentation (`useTabs: true`, `tabWidth: 4`):** ALWAYS use Tabs for indentation (with tab width of 4).
- **Trailing Commas (`trailingComma: "all"`):** ALWAYS include trailing commas on multiline objects, arrays, parameter lists, and imports.

## 7. Naming Conventions & Syntax

- **Variables & Functions:** Strict `camelCase` (e.g., `getUserById`, `userData`).
- **Components & Interfaces:** Strict `PascalCase` (e.g., `UserTable`, `IAdminProfile`).
- **Files & Folders:** Strict `kebab-case` with descriptive layer suffixes (e.g., `user-table.tsx`, `api-client.ts`, `user.actions.ts`).

## 8. Zero Persian & Clean Code Policy

- Absolutely NO Persian text, Persian comments, or Persian error messages in source code, logs, or server action errors.
- All code syntax, identifiers, interfaces, internal logs, and git commits MUST be strictly in English.
- **Storefront & SEO Localization Exception:** Public customer-facing web pages (Barsam leasing plans, loan application forms, articles, announcements, contact info), SEO metadata tags (titles, descriptions, keywords), Schema.org definitions, and descriptive image `alt` texts for Iranian consumers MUST be rendered in natural, high-quality Persian (`fa_IR`).

## 9. Code Integrity & Type Safety

- **Strict TypeScript:** Strict mode is non-negotiable. Zero use of `any` or loose type casting.
- **Edge Validation:** All Server Actions must validate incoming payloads (`FormData` or JSON) using Zod schemas before forwarding to `BarsamCore`.
- **Three-Tier State & UI Isolation:**
  - `@/components/ui`: Atomic, stateless UI primitives (Button, Modal, Input).
  - `@/components/modules`: Composed domain features (UserTable, OrderFilters).
  - `@/actions`: Server Actions handling data mutations and cache revalidation (`revalidatePath`).

## 10. User Confirmations & Native Alert Prohibition

- **Zero Browser Alert / Confirm:** Never use browser-native `alert()`, `confirm()`, or `prompt()`. All user confirmations MUST use custom, accessible confirmation dialog components (`ConfirmDialog` / `Modal`).
- **Standard Confirmation Component:** Confirmation dialogs must provide clear warning text, an action button (primary or danger), and an explicit cancel button.

## 11. Modal, Dialog & Drawer Dismissal Standards

- **Triple-Dismissal Guarantee:** Every overlay component (modals, dialogs, drawers, side sheets) MUST support three simultaneous closing mechanisms:
  1. A visible close button (e.g. `X` icon).
  2. Clicking outside the overlay content (on the backdrop overlay).
  3. Pressing the `Escape` (`Esc`) key on the keyboard.
- **No Backdrop Leakage:** When an overlay is open, scrolling on background body must be prevented and clicking inside the modal content must NOT trigger close events (`e.stopPropagation()` on content or separate backdrop layer).

## 12. Padding, Spacing & Container Ergonomics (Zero-Flush Boundary Guarantee)

- **Valid Tailwind Spacing Tokens:** NEVER use fractional spacing classes (such as `p-4.5`, `py-4.5`, `px-4.5`, `gap-4.5`) unless they are explicitly defined in `tailwind.config.ts`. Default Tailwind CSS lacks `4.5`, causing browsers to ignore the class and resulting in `0px` vertical padding (`padding-top: 0; padding-bottom: 0`).
- **Zero-Flush Rule on Containers:** Text labels, rows, callouts, and data previews MUST NEVER touch or sit flush against top, bottom, or side borders of their containing element. Every inner card, summary panel, dialog body, and callout box must have balanced, comfortable padding on all four sides:
  - **Dialog/Modal Bodies:** Minimum vertical and horizontal padding of `py-5 px-6` or `p-6` with adequate row separation (`space-y-4`).
  - **Info Panels & Summary Cards:** Inside modals or detail views, always use `p-4 sm:p-5` with internal item spacing (`space-y-3` and `py-0.5`). Top and bottom elements must have equal, noticeable breathing room from container borders.
  - **Alerts & Warning Callouts:** Always use `p-4 sm:p-5` with `leading-relaxed` and icon spacing `gap-3.5`. Text and icons must never be crammed against borders.
- **Table Dropdown & Tooltip Stacking Isolation:** Never render absolute dropdown menus or tooltips trapped inside `overflow-x-auto` table containers without using React Portal (`createPortal(..., document.body)` with `fixed` coordinates and high z-index). Trapped dropdowns get clipped by scroll boundaries or hidden beneath subsequent table rows and pagination bars.
- **Directional Numeric Inputs (OTP / Mobile / Card Numbers):** All OTP verification inputs, phone numbers, and numeric digit sequences MUST have explicit `dir="ltr"` so digits fill naturally from left to right as typed.

## 13. Form Validation, Zero Native Tooltips & Error UX Standards

- **Zero Native Browser Tooltips (`noValidate` Mandate):** NEVER rely on HTML5 native browser tooltip popups (e.g., "Please fill out this field", "Please enter an email address"). All `<form>` tags MUST include `noValidate` to completely suppress native browser bubbles.
- **Visual Error Indicators (Red Border & Shake Animation):**
  - Any field failing client-side or server-side validation MUST receive an explicit red border (`border-danger focus:border-danger focus:ring-danger dark:border-danger`).
  - An invalid field MUST trigger a single, smooth shake animation (`animate-shake` defined via keyframes in `tailwind.config.ts`) to immediately draw the user's focus to the problem area.
- **Dedicated Toast Notification Architecture via Sonner (`sonner` Mandate):**
  - **Exclusive Library Mandate:** `sonner` is the official, exclusive toast notification library across all client-facing applications (`import { toast } from 'sonner'`). Custom, hand-crafted toast implementations, ad-hoc screen-top notification containers, and manual CSS coordinate calculations are strictly prohibited.
  - **Standardized Root Layout `<Toaster />` Configuration:**
    The root layout (`src/app/layout.tsx`) MUST mount `<Toaster />` from `sonner` with the following non-negotiable configuration:
    ```tsx
    <Toaster
        richColors
        dir="rtl"
        position="top-center"
        closeButton
        toastOptions={{
            style: { fontFamily: 'var(--font-vazirmatn), system-ui, sans-serif' },
        }}
    />
    ```
  - **Zero Inline Message Mandate:** NEVER render static or dynamic error/success/warning banners, alert callouts, or inline message text blocks on pages, under input fields, under buttons, or above form cards (such as green/red alert boxes like "تأیید هویت دومرحله‌ای فعال شد" or "رمز عبور جدید با تکرار آن یکسان نیست"). Input fields may visually highlight with border/ring and shake animation (`animate-shake`) on validation failure, but all textual feedback MUST be dispatched exclusively through Sonner toasts.
  - **Tri-Color Toast Classification & Visual Semantics:**
    1. **Red (قرمز / `toast.error`):** Dispatched for errors, input validation failures, server request rejections, and network faults.
    2. **Green (سبز / `toast.success`):** Dispatched for normal, safe operational successes (e.g., successful login, profile update, enabling two-factor authentication, saving settings).
    3. **Yellow (زرد / `toast.warning`):** Dispatched for successful operations that are **irreversible** (e.g., deleting a category, product, brand, or entity) OR **high-risk security modifications** (e.g., **disabling two-factor authentication - غیرفعال کردن ورود دومرحله‌ای**, terminating active sessions, or revoking device access).
  - **Interactive Sonner UX Behavior:**
    `sonner` natively handles interactive behaviors including pausing on hover/focus, swipe-to-dismiss gestures, accessible close buttons (`closeButton`), and auto-dismiss timing. All notification dispatches must route directly to `toast.success()`, `toast.error()`, or `toast.warning()`.
- **Domain Business Enums & Metadata Integrity:**
  - For operator administration, the system strictly maintains a single management department (`MANAGEMENT`), and work shifts (`shift`) are prohibited across client types and API payloads.

## 14. Mobile-First Design Requirements & Responsive Patterns

- **Dual-View Pattern Standard:**
  - `<table>` elements must strictly render only on desktop viewports (`hidden md:block overflow-x-auto`).
  - On mobile viewports (smaller than `md`), render an optimized, stacked card list (`grid grid-cols-1 gap-3 md:hidden`).
  - **Mobile Card Anatomy:**
    - **Header:** Distinct split header with primary title/identifier and status badge (`flex items-center justify-between pb-2 border-b border-gray-100 dark:border-gray-800`).
    - **Body:** 2-column key-value grid for metadata attributes (`grid grid-cols-2 gap-2 text-xs py-2`).
    - **Footer:** Operational and action buttons grouped at the bottom (`pt-2 border-t border-gray-100 dark:border-gray-800 flex items-center justify-end gap-2`).
- **Touch Target Dimensions (44px Minimum):**
  - All interactive elements — including buttons, icon actions, filters, and tabs — MUST maintain a minimum height and width of 44 pixels (`min-h-[44px] min-w-[44px]`) to ensure effortless touch interaction on mobile devices.
- **Forms, Drawers & Modals Responsiveness:**
  - **Drawer Width:** Full-screen width on mobile screens (`w-screen max-w-full sm:max-w-xl`).
  - **Form Grid Layout:** Strictly single-column layout on mobile, expanding to multi-column on tablet and desktop (`grid-cols-1 sm:grid-cols-2`).
  - **Sticky Dialog Controls:** Header and footer bars of modals and drawers MUST be sticky (`sticky top-0` and `sticky bottom-0`) to keep action and cancel buttons visible while scrolling long form bodies.
- **Horizontal Tabs & Filter Navigation:**
  - Status tab lists, category chips, and filter groups must be horizontally scrollable without visible scrollbars on mobile viewports (`overflow-x-auto no-scrollbar whitespace-nowrap`).
- **RTL Logical Layout Properties:**
  - All spacing and positioning must use logical properties (`ms-`, `me-`, `ps-`, `pe-`, `start-`, `end-`) instead of physical directional classes (`ml-`, `mr-`, `pl-`, `pr-`, `left-`, `right-`) to support flawless bidirectional rendering.

## 15. Technical SEO Mandates & Search Engine Optimization (استانداردهای سئو و بهینه‌سازی موتورهای جستجو)

All customer-facing storefront pages, modules, and components must adhere strictly to Technical SEO, Schema.org Structured Data, and Core Web Vitals standards by default.

### 15.1. Dynamic Metadata Management (Next.js 15 Metadata API)
- **Mandatory Metadata Implementation:** All public storefront pages — including Homepage, Facility Plans, Loan Application, Articles, and Announcements — MUST implement either static `metadata` or dynamic `generateMetadata()`.
- **Title Formulation Standard:** Page titles must strictly follow the localized pattern: `[Page Title] | [Brand Name]` (e.g., `طرح‌های تسهیلاتی و لیزینگ خودرو | برسام بازرگان ایرانیان`).
- **Persian Meta Description:** Every public page must define a persuasive, natural Persian meta description between 120 and 160 characters highlighting Barsam's transparent financing, auto leasing options, and seamless online application.
- **Relevant Keywords:** Supply specific, highly targeted Persian keywords (e.g., `لیزینگ خودرو`, `تسهیلات مالی`, `سرمایه در گردش`, `برسام بازرگان ایرانیان`, `ثبت درخواست تسهیلات`).
- **Unambiguous Canonical URLs:** Every indexable page must supply a deterministic, absolute canonical URL (`alternates: { canonical: ... }`) based on `NEXT_PUBLIC_APP_URL` to completely prevent duplicate content penalties from URL query parameters.
- **OpenGraph & Twitter Social Cards:** All public routes must define complete OpenGraph and Twitter card protocols:
  - `openGraph: { title, description, url, siteName: 'برسام بازرگان ایرانیان', images: [{ url, width, height, alt }], locale: 'fa_IR', type: 'website' | 'article' }`
  - `twitter: { card: 'summary_large_image', title, description, images: [...] }`

### 15.2. Structured Data Integration (Schema.org / JSON-LD)
Structured data must be injected as server-rendered JSON-LD using `<script type="application/ld+json">` (or the `<JsonLd data={...} />` RSC primitive) at the root level of public pages:
- **Homepage (`Organization` & `WebSite` Schemas):**
  - `Organization`: Brand identity (`برسام بازرگان ایرانیان`), logo URL, contact points (`021-88000000`, `info@barsamco.ir`), and office address.
  - `WebSite`: Storefront root URL, site name (`برسام بازرگان ایرانیان`), and alternate name (`برسام`).
- **Facility Plans & Service Pages (`FinancialProduct` / `Service` Schema):**
  Mandatory injection of Schema.org `FinancialProduct` or `Service` entity containing:
  - `name`: Localized facility plan title (e.g. `لیزینگ خودروهای سواری`, `تسهیلات سرمایه در گردش`).
  - `provider`: `{ '@type': 'Organization', name: 'برسام بازرگان ایرانیان' }`.
  - `description`: Clean summary of loan ceilings, repayment periods, and eligibility.
  - `url`: Canonical plan URL.
- **Articles & Announcements Pages (`Article` / `NewsArticle` Schema):**
  - Mandatory injection of `Article` schema with `headline`, `image`, `datePublished`, `dateModified`, `author`, and `publisher`.
- **Breadcrumb Navigation (`BreadcrumbList` Schema):**
  - Mandatory injection of Schema.org `BreadcrumbList` on all sub-routes to enrich Google SERP breadcrumb pathways.

### 15.3. Indexing Quarantine & Canonical Directives (Robots Policy)
- **Public Storefront Routes:** Public landing, facility plans, application guide, articles, announcements, and contact pages must specify:
  ```ts
  robots: {
      index: true,
      follow: true,
      googleBot: {
          index: true,
          follow: true,
          'max-image-preview': 'large',
          'max-snippet': -1,
      },
  }
  ```
- **Quarantined Private & Ephemeral Routes:** All private, authenticated, administrative, or internal query routes MUST be strictly quarantined from search engines with explicit `robots: { index: false, follow: false }`:
  - Administrative routes (`/admin/*`)
  - Authentication routes (`/auth/*`, `/login`)
  - Internal API routes (`/api/*`)
  - Ephemeral confirmation states (`/application/success`)

### 15.4. Semantic HTML Architecture & Heading Hierarchy
- **Strict Single `<h1>` Rule:** Each webpage MUST contain exactly **one** `<h1>` tag in the DOM hierarchy representing the primary target search term or page value proposition.
- **Logical Heading Progression (`h1 -> h2 -> h3`):**
  - Section dividers and plan categories must use `<h2>`.
  - Subsection headers, individual plan titles, and article titles in grids must use `<h3>`.
  - Heading tags must NEVER be chosen based on font size or visual styling. Visual appearance must be controlled exclusively via Tailwind CSS typography classes.

### 15.5. Image Optimization & Core Web Vitals (CWV)
- **Exclusive Use of `next/image`:** Raw HTML `<img>` tags are strictly prohibited. Always use `next/image` to ensure automated WebP/AVIF generation, device-responsive `srcset`, and native lazy-loading.
- **Zero Cumulative Layout Shift (CLS = 0):** Every image must have explicit `width` and `height` properties, or use `fill` with parent containers constrained by explicit aspect-ratio classes (`aspect-square`, `aspect-[4/3]`, `aspect-[16/9]`) and `relative` positioning.
- **Descriptive Persian `alt` Text:** Every image, icon illustration, and marketing banner MUST have a meaningful, highly descriptive Persian `alt` attribute. Never render images without `alt` or with generic dummy placeholders like `alt="image"`.
- **LCP Optimization via `priority`:** The primary above-the-fold hero graphic or logo MUST specify `priority` (or `priority={true}`) to preload the largest contentful paint element and ensure superior LCP scores.

## 16. UI Animation & Transition Standards via Motion (React 19 & Next.js App Router)

- **Exclusive Animation Standard (`motion` / `motion/react`):** The modern `motion` package (imported exclusively from `motion/react`) is the mandatory, sole animation and transition library across all UI components and client interfaces:
  ```tsx
  import { motion, AnimatePresence } from 'motion/react'
  ```
- **Page Transitions via Next.js `template.tsx`:** Page-to-page navigation transitions in the Next.js App Router must be implemented via `template.tsx` using lightweight, rapid micro-interactions (Fade and Micro-slide with a duration of 0.2s to 0.25s, e.g. `opacity: 0 -> 1` and `y: 8 -> 0`).
- **Dynamic Container Layout Morphing (`layout` & `AnimatePresence`):**
  - Any box, form, card, modal, or list where children or input fields vary dynamically, or where dimensions expand/contract dynamically, MUST implement the `layout` prop on the parent container.
  - Dynamic children entering and exiting the DOM MUST be wrapped in `<AnimatePresence mode="popLayout">` so height and width transitions occur smoothly without content snapping, layout jumping, or layout shifts.

## 17. Barsam Design System & Visual Identity Tokens (`DESING.md`)

All client UI components, layouts, and pages MUST strictly conform to the **BARSAM Minimalist RTL** design system:
- **Typography:** Mandatory use of `Vazirmatn` font family across all weights (`300`, `400`, `500`, `600`, `700`, `800`).
- **Extreme Simplicity & Breathing Room:** At least 40% of the viewport must remain open `#F4F5F7` canvas whitespace.
- **Zero Visual Clutter:** Strictly NO nested gray boxes inside cards, NO multiple competing badge colors, and NO dense side-by-side forms inside the hero section.
- **Surface Separation:** Pure `#FFFFFF` rounded cards (`rounded-lg` / `rounded-2xl` / `28px` radius) floating softly on `#F4F5F7` canvas using subtle ambient shadows (`shadow-sm` / `shadow-[0_10px_30px_-10px_rgba(11,19,43,0.05)]`) instead of heavy borders.
- **Restrained Color Palette:**
  - **Canvas & Background:** Soft light gray `#F4F5F7`.
  - **Surface & Cards:** Pure white `#FFFFFF`.
  - **Primary & Text:** Deep navy `#0B132B` (used for main headings, body text, and primary pill buttons).
  - **Secondary / Accent:** Warm gold `#C59B27` (used sparingly for active dots, accent icons, and hover states).
  - **Tertiary / Success:** Emerald green `#10B981` (used for status badges, e.g., "در حال پذیرش").
  - **Muted Text:** Slate gray `#64748B`.
- **Layout Ergonomics:** Maximum container width of `1120px` (`max-w-[1120px] mx-auto px-margin`). Pill-shaped buttons (`rounded-full`) for primary CTA actions.

