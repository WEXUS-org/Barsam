---
description: Universal architecture, coding, security, and fail-fast standards for the BarsamCore unified backend service.
globs: ['**/*.ts', '**/*.json', 'Dockerfile', 'docker-compose.yml']
---

# BarsamCore Unified Backend Engineering Laws

## 1. Fail-Fast & Strict Boundary Validation (No Defensive Band-Aids or Fuzzy Normalization)

- **Strict Format Rejection:** Always enforce strict schema validation at the API edge (`express-validator`). If input does not strictly comply with system standards (e.g., E.164 phone numbers `^\+989\d{9}$`), reject it immediately with HTTP 422.
- **Zero Tolerant Sanitizers:** NEVER write defensive fallback logic (`if/else` patches) or `customSanitizer` to "fix", "guess", or normalize malformed data (e.g., converting `0912...` or `98...` to `+98912...`). The client MUST provide compliant data.
- **Fail Fast:** Internal layers must assume valid data. If invalid data somehow reaches internal layers, fail and throw immediately rather than silently patching it.

## 2. Layer Responsibility & No Multi-Layer Code/Validation Duplication

- **Single Point of Validation:** Inputs validated and sanitized at the edge (`express-validator`) are guaranteed contracts for downstream layers.
- **No Duplicate Operations:** Do NOT re-validate, re-trim, re-case, or re-check the same constraints in Controllers, Services, or database hooks. Each layer trusts the contract established by upstream layers.

## 3. DRY - Single Source of Truth for Business Logic

- **Reusable Logic Extraction:** If a domain logic, status evaluation (e.g., checking if user is active/banned), metadata extraction, or business rule is used in more than one place, it MUST be extracted into a single dedicated helper or domain method.
- **Zero Logic Duplication:** Never duplicate or copy-paste conditions, error checks, or calculations across different endpoints or methods.

## 4. YAGNI & Single Canonical Pattern (No Redundant or Backup Code)

- **Single Canonical Implementation:** Implement exactly ONE clean, standard pattern per architectural concept (e.g., pure functional `sendResponse`).
- **No Redundant Wrappers:** Do NOT write parallel backup classes, redundant alias wrappers, or unused dual interfaces "just in case".

## 5. Unified Response Interceptor (`sendResponse`)

- **Strict Success Envelope:** All successful HTTP responses MUST be dispatched using `sendResponse(res, { statusCode, data, message, meta })` from `src/common/interceptors/response.interceptor.ts`.
- **No Raw Express JSON:** NEVER use `res.status().json()`, `res.send()`, or manually shaped JSON envelopes inside Controllers.

## 6. Error Handling & Interceptors

- **Zero Custom Error Payloads in Controllers:** Controllers must NEVER construct error JSON responses manually. All errors must be forwarded directly via `next(error)`.
- **Structured Domain Errors:** Services must throw `CustomError(statusCode, message)` or specialized error classes.
- **Mandatory Pipeline Stage:** Every `express-validator` chain in routers must be followed immediately by `validationErrorhandler`.
- - **No Inline Validators in Routers:** Router files (`*.router.ts`) must never define or execute inline validation chains (`param`, `query`, `body`). All validation chains without exception must be declared in dedicated files under `src/modules/<module>/validators/` and imported into the router.

## 7. Strict Phone Number Architecture (E.164 Standard)

- All phone numbers stored in databases, exchanged via APIs, or sent to message queues MUST strictly follow the **E.164 format** (`+989XXXXXXXXX`).
- Validate strictly with `.matches(/^\+989\d{9}$/)` and reject non-matching formats with 422. Do NOT normalize or mutate phone inputs at the API gateway.
- External downstream adapter transformations (e.g., converting `+98` to `09` for a specific third-party SMS gateway API) must occur ONLY inside that specific third-party adapter right before the HTTP request.

## 8. Prettier & Code Formatting Standards

- **Semicolons (`semi: false`):** NEVER use trailing semicolons (`;`) at the end of statements or declarations.
- **Quotes (`singleQuote: true`):** ALWAYS use single quotes (`'`) for strings in TypeScript/JavaScript (except JSON files and template literals).
- **Indentation (`useTabs: true`, `tabWidth: 4`):** ALWAYS use Tabs for indentation (with tab width of 4).
- **Trailing Commas (`trailingComma: "all"`):** ALWAYS include trailing commas on multiline objects, arrays, parameter lists, and imports.

## 9. Naming Conventions & Syntax

- **Variables & Functions:** Strict `camelCase` (e.g., `getUserById`, `phoneNumber`).
- **Classes & Interfaces:** Strict `PascalCase` (e.g., `AuthService`, `IUser`).
- **Files & Folders:** Strict `kebab-case` with layer descriptors (e.g., `user.controller.ts`, `response.interceptor.ts`).
- **Module System:** Use ESM imports/exports, transpiled to CommonJS via TypeScript.

## 10. Zero Persian & Clean Code Policy

- Absolutely NO Persian text, Persian comments, or Persian error messages in source code, logs, or API responses.
- All code, interfaces, logs, and error messages MUST be strictly in English.

## 11. Environment Configuration

- NO default fallbacks for critical environment variables in the codebase.
- The application MUST crash immediately during bootstrap (`server.ts` / `env.ts`) if any required environment variable is missing.

## 12. Security & Sensitive Data Masking

- Sensitive fields (OTP codes, passwords, bearer tokens, API secrets) MUST be masked (e.g., `******`) before database persistence and console/file logging. NEVER store plain-text OTPs in the DB.
- Passwords must be hashed using `bcrypt` (minimum 10 salt rounds).
- Implement Graceful Shutdown in `server.ts` to close DB connections and HTTP listeners safely on SIGTERM/SIGINT.

## 13. Class & Function Style

- **Controllers:** MUST use class arrow properties (`methodName = async (req, res, next) => { ... }`) to preserve `this` binding without constructor binding.
- **Services:** MUST use standard class instance methods (`async methodName(...) { ... }`).

## 14. Database Mutation, Atomic Updates & Concurrency (MongoDB / Mongoose)

- **Mandatory Atomic Query Updates:** Always use `Model.updateOne()`, `Model.updateMany()`, or `Model.findOneAndUpdate()` with atomic operators (`$set`, `$inc`, `$addToSet`, `$pull`) for updating existing records.
- **Strict Prohibition of `document.save()` on Mutations:** NEVER call `document.save()` on existing documents (especially in background jobs, async tasks, webhooks, or state transitions) to eliminate stale document overwrites and race conditions. `document.save()` / `Model.create()` is permitted ONLY when instantiating new records.
- **Mandatory Schema Validation:** Always pass `{ runValidators: true }` in update query options whenever mutating business fields via `updateOne` or `findOneAndUpdate`.
- **Stateless Async Processing:** Do NOT pass mutable Mongoose document instances into asynchronous background workers. Pass only primitive identifiers (`_id`) and payload deltas, querying and mutating directly in the database.
- **Anti-Mass Assignment (Explicit Payload Whitelisting):** NEVER pass raw client objects (`req.body`, `...dto`, or unfiltered payloads) directly into database methods like `Model.create()` or inside `$set`. You MUST explicitly construct the payload by mapping only the permitted fields (e.g., `const payload = { name: dto.name, price: dto.price }`) to prevent unauthorized manipulation of internal fields (e.g., `isDeleted`, `usageCount`, `role`).

## 15. Declarative Object Mapping (Anti-Imperative If-Chains)

- **No Sequential If-Chains for Payload Mapping:** NEVER write sequential, repetitive `if (field !== undefined)` blocks to construct update payloads or map DTOs. This is considered junior-level, imperative noise.
- **Mandatory Declarative Pattern:** Use a declarative approach by passing a single constructed object through a utility function like `cleanPayload` (which strips `undefined` values using `Object.fromEntries`).
- **Inline Transformations:** Handle simple transformations (e.g., `.toUpperCase()`) inline using optional chaining (`dto.code?.toUpperCase()`) directly within the declarative object map.