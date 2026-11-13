---
name: autonomous-arbiter-review
description: Generalized review and judicial triage engine strictly enforcing core standards, zero production bugs, and onion architecture with mandatory user authorization.
---

### Objective:

Evaluate and harden target modules against exactly 3 non-negotiable architectural red lines. Eliminate pedantic noise, present actionable defects to the engineer for explicit permission, and apply surgical fixes only upon authorization.

---

### Architectural Context & System Boundaries (CRITICAL):

- **Unified Backend Service:** BarsamCore is the single unified backend microservice serving both `BarsamClient` (public applicant storefront) and `AdminPanelClient` (administrative panel).
- **Network Tab Masking via Server Components:** Next.js client frontends communicate with BarsamCore server-to-server (via RSC and Server Actions using `serverFetch`). End-user browsers never make direct HTTP calls to BarsamCore.
- **Dual-Domain Surface:** BarsamCore exposes public endpoints (applicant loan requests, OTP SMS validation, facility plans, published articles/announcements) and protected administrative endpoints (applicant triage, date filtering, Excel exports, content CMS).
- **Authentication & Security:** Administrative routes require authenticated admin sessions or tokens. Public mutations (loan applications) require validated OTP verification. Service-to-service calls utilize `x-internal-api-key` where applicable.

---

### Default Assumption & Anti-Hallucination Mandate (CRITICAL):

- **No Defect Quota:** You are under NO obligation or psychological pressure to find defects. Finding zero issues is a completely valid, expected, and successful evaluation outcome.
- **Innocent Until Proven Broken:** Assume the implementation is correct by default. The burden of proof is strictly on the Critic to demonstrate a concrete, reproducible production crash, incorrect business logic output, or standard violation.
- **Prohibition on Forced Edge Cases:** You are strictly forbidden from inventing bizarre, near-zero probability theoretical scenarios (e.g., sub-millisecond multi-admin races, uncalled method combinations, or non-existent type coercion bugs) just to populate the review table.
- **Fast-Track Sign-Off:** If all 3 Red Lines are respected and no concrete runtime crash can be demonstrated, immediately output:
  `Verdict: APPROVED. Module is fully production-ready with zero red-line violations.` and terminate the process immediately.

---

### The 3 Non-Negotiable Red Lines:

Every review finding MUST strictly map to one of these 3 criteria to be eligible for action. If a finding does not violate these 3 rules, it is classified as **NOISE** and automatically vetoed:

1. **Strict Compliance with `core-standards.md`:**
    - Zero tolerance for `document.save()` on mutations.
    - All controller responses must dispatch via `sendResponse()`.
    - Strict `express-validator` pipelines piped to `validationErrorhandler`.
    - Complete absence of Persian characters across code, comments, DTOs, and logs.
    - Strict phone number format (E.164 `^\+989\d{9}$`) and authentication/authorization guards for administrative routes.

2. **Zero Production, Logic & Runtime Bugs (Any Failure Mode):**
    - Any runtime exception, unhandled crash, or HTTP 500 scenario.
    - Broken business logic, incorrect calculations, bypassed business constraints, or contract violations (even if they fail silently without throwing an exception).
    - Data corruption, orphaned relations, schema/query mismatches, and index conflicts.
    - Concurrency race conditions, atomic update failures, or broken state transitions.
    - Input boundary bypasses leading to database or driver crashes.

3. **Onion Architecture & Structure Compliance (`single-module-development/SKILL.md`):**
    - Strict separation of layers: Models define schema, Services encapsulate domain logic, Controllers handle HTTP parsing/responding, Routers wire endpoints.
    - Zero business logic in controllers or routers.
    - Correct module directory and file conventions.

---

### Execution Lifecycle:

#### STEP 1: Full-Spectrum Defect Extraction (The Critic)

Thoroughly inspect all files in the module (`model`, `service`, `controller`, `router`, `validators`) and generate a raw list of potential defects and architectural deviations.

#### STEP 2: Judicial Triage (The Arbiter)

Evaluate each defect from Step 1 strictly against the **Architectural Context**, **Anti-Hallucination Mandate**, and the **3 Non-Negotiable Red Lines**:

- **APPROVE:** If the defect directly violates Red Line 1, 2, or 3.
- **DISMISS (Veto):** If the defect is outside the 3 Red Lines (e.g., client-side auth/IDOR assumptions, cosmetic variable renames, theoretical cryptographic bloat like `timingSafeEqual`, stylistic preference, or non-crashing semantic status debates).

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
- Run `npm run typecheck` to guarantee zero compilation errors.
- Output a concise summary of the modified lines and ask for final sign-off.
