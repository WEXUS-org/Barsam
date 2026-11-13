---
name: single-module-development
description: >-
    Use this skill when developing or adding a single domain module or business entity (e.g., applicants, sms/otp, articles, announcements, plans, auth)
    inside an already scaffolded Express.js microservice. Enforces a strict 5-step sequence: Mongoose Interface/Schema,
    pure Service layer, Edge-level Validators, Controller with Class Arrow Properties, and Router pipeline wiring.
---

# Single Domain Module Development Protocol

This skill enforces a strict, step-by-step architectural protocol for creating entity-based domain modules (e.g., `applicants`, `sms`, `articles`, `announcements`, `plans`, `auth`) within the BarsamCore Express.js microservice.

> [!IMPORTANT]
> Always execute the 5 steps in the **exact sequence** outlined below. Do not mix concerns across layers (e.g., never pass Express `req`/`res` into the Service layer, and never put raw business logic inside Controllers or Routers).

---

## Architectural Principles & Core Laws

1. **No Code / Validation Duplication Across Layers**: Once an input is validated and sanitized at the edge (`express-validator`), downstream layers (Controllers, Services) must trust the data contract. Never re-trim, re-uppercase, or re-validate the same rules in Controllers or Services.
2. **Fail-Fast & No Fuzzy Normalization (Anti-Band-Aid)**: Enforce strict schema validation. Never use `customSanitizer` or `if/else` patches to "fix", "guess", or convert non-standard inputs (e.g., converting `0912...` to `+98912...`). If the input does not strictly match the system standard, reject it immediately with HTTP 422.
3. **DRY - Single Source of Truth for Business Logic**: Shared domain logic (e.g., checking if user is active/banned, token generation, permission verification) must be written once in a dedicated helper or service method and reused everywhere.
4. **YAGNI & Single Canonical Pattern**: Write exactly ONE canonical implementation per pattern (e.g., pure functional `sendResponse`). Never create redundant backup classes, wrapper alternatives, or unused dual interfaces.
5. **Unified Response Interceptor**: All successful HTTP responses MUST be sent via `sendResponse` from `src/common/interceptors/response.interceptor.ts`. Never use `res.status().json()` or `res.send()` in Controllers.

---

## Module Directory Structure

Every domain module resides inside `src/modules/<entity-name>/` and follows this exact layout:

```text
src/modules/<entity-name>/
├── <entity-name>.model.ts        # Step 1: TypeScript Interfaces & Mongoose Schema
├── <entity-name>.service.ts      # Step 2: Pure Business Logic & DTO Interfaces
├── <entity-name>.controller.ts   # Step 4: HTTP Request/Response Handler (Arrow Props)
├── <entity-name>.router.ts       # Step 5: Route Definitions & Interceptor Wiring
└── validators/                   # Step 3: Express-Validator Schemas & Edge Sanitizers
    ├── <actionOne>Validator.ts
    └── <actionTwo>Validator.ts
```

---

## The 6-Step Implementation Sequence

```mermaid
graph TD
    S1["Step 1: Model & Schema<br/><code>*.model.ts</code>"] --> S2["Step 2: Service Layer<br/><code>*.service.ts</code>"]
    S2 --> S3["Step 3: Edge Validators<br/><code>validators/*.ts</code>"]
    S3 --> S4["Step 4: Controller<br/><code>*.controller.ts</code>"]
    S4 --> S5["Step 5: Router Pipeline<br/><code>*.router.ts</code>"]
    S5 --> S6["Step 6: Postman Collection<br/><code>*.postman_collection.json</code>"]
```

---

### Step 1: Define TypeScript Interfaces and Mongoose Schema (`*.model.ts`)

Define all TypeScript data contracts and Mongoose schemas in `<entity-name>.model.ts`.

#### Rules

1. Export dedicated TypeScript types/unions for enums or status types.
2. Export interfaces extending `Document` (or subdocument interfaces) with exact typings.
3. Enable `timestamps: true` and `versionKey: false` in the Schema options.
4. Add indexes on frequently queried fields (`index: true`, `unique: true`).
5. Use subdocument schemas with `{ _id: false }` for nested structures.
6. Export the typed model instance (`export const <Entity>Model: Model<I<Entity>> = model(...)`).

#### Reference Implementation (`src/modules/sms/sms.model.ts`)

```typescript
import { Schema, model, Document, Model } from 'mongoose'

export type SmsStatusType = 'PENDING' | 'SENT' | 'FAILED'

export interface ISmsParameterLog {
	name: string
	value?: string
}

export interface ISmsLog extends Document {
	provider: string
	mobile: string
	templateId: number
	parameters: ISmsParameterLog[]
	status: SmsStatusType
	providerResponse?: Record<string, unknown> | unknown
	errorMessage?: string
	executionTimeMs?: number
	createdAt: Date
	updatedAt: Date
}

const SmsParameterSchema = new Schema<ISmsParameterLog>(
	{
		name: {
			type: String,
			required: true,
			trim: true,
		},
		value: {
			type: String,
			required: false,
			trim: true,
			default: '***',
		},
	},
	{ _id: false },
)

const SmsLogSchema = new Schema<ISmsLog>(
	{
		provider: {
			type: String,
			required: true,
			trim: true,
			uppercase: true,
			index: true,
		},
		mobile: {
			type: String,
			required: true,
			trim: true,
			index: true,
		},
		templateId: {
			type: Number,
			required: true,
		},
		parameters: {
			type: [SmsParameterSchema],
			required: true,
			default: [],
		},
		status: {
			type: String,
			enum: ['PENDING', 'SENT', 'FAILED'],
			default: 'PENDING',
			index: true,
		},
		providerResponse: {
			type: Schema.Types.Mixed,
			default: null,
		},
		errorMessage: {
			type: String,
			default: null,
		},
		executionTimeMs: {
			type: Number,
			default: 0,
		},
	},
	{
		timestamps: true,
		versionKey: false,
	},
)

export const SmsLogModel: Model<ISmsLog> = model<ISmsLog>(
	'SmsLog',
	SmsLogSchema,
)
```

---

### Step 2: Write the Service Class (`*.service.ts`)

Encapsulate all business logic, database queries, and external integrations in `<entity-name>.service.ts`.

#### Rules

1. **Zero HTTP Coupling**: NEVER import `Request`, `Response`, or `NextFunction` into the service.
2. **Explicit DTOs**: Define and export input DTO interfaces (e.g., `Create<Entity>Dto`, `Filter<Entity>Dto`, `PaginationDto`).
3. **No Duplicate Sanitization / Validation**: Trust sanitized inputs from the validator layer. Do NOT re-trim or re-uppercase strings that the validator already normalized.
4. **Structured Errors**: Throw `CustomError(statusCode, message)` or specialized `GatewayError` for error scenarios (e.g. 404 for missing entities, 422 for invalid IDs).
5. **Id Format Validation**: Validate Mongoose ObjectIds using `isValidObjectId(id)` before querying.
6. **Observability**: Log significant domain events with `logger.info`, `logger.warn`, and `logger.error`.
7. **Singleton Export**: Export both the service class and a singleton instance (`export const <entity>Service = new <Entity>Service()`).

#### Reference Implementation (`src/modules/sms/sms.service.ts`)

```typescript
import { SmsLogModel, ISmsLog, SmsStatusType } from './sms.model'
import { CustomError } from '../../common/exceptions/customError'
import { GatewayError } from '../../common/exceptions/gatewayError'
import { FilterQuery, isValidObjectId } from 'mongoose'
import { logger } from '../../common/tools/logger'

export interface SendSingleSmsDto {
	provider: string
	mobile: string
	templateId: number
	parameters: { name: string; value?: string }[]
}

export interface GetLogsFilterDto {
	provider?: string
	mobile?: string
	status?: SmsStatusType
}

export interface PaginationDto {
	page?: number
	limit?: number
}

export interface PaginatedLogsResult {
	logs: ISmsLog[]
	total: number
	page: number
	totalPages: number
}

export class SmsService {
	async sendSingleSms(dto: SendSingleSmsDto): Promise<ISmsLog> {
		const { provider, mobile, templateId, parameters } = dto

		const smsLog = await SmsLogModel.create({
			provider,
			mobile,
			templateId,
			parameters,
			status: 'PENDING',
		})

		const startTime = Date.now()

		try {
			// Execute business / external provider operation
			const executionTimeMs = Date.now() - startTime
			smsLog.status = 'SENT'
			smsLog.executionTimeMs = executionTimeMs
			await smsLog.save()

			logger.info('SMS dispatched successfully', 'SmsService', {
				logId: smsLog._id,
				mobile,
				provider,
			})

			return smsLog
		} catch (error) {
			const executionTimeMs = Date.now() - startTime
			const errorMsg =
				error instanceof Error ? error.message : String(error)

			smsLog.status = 'FAILED'
			smsLog.errorMessage = errorMsg
			smsLog.executionTimeMs = executionTimeMs
			await smsLog.save()

			if (error instanceof CustomError) {
				throw error
			}
			throw new GatewayError(
				'Failed to communicate with external provider.',
				{ statusCode: 502 },
			)
		}
	}

	async getLogs(
		filter: GetLogsFilterDto = {},
		pagination: PaginationDto = {},
	): Promise<PaginatedLogsResult> {
		const page = Math.max(1, Number(pagination.page) || 1)
		const limit = Math.max(1, Math.min(100, Number(pagination.limit) || 10))
		const skip = (page - 1) * limit

		const query: FilterQuery<ISmsLog> = {}
		if (filter.provider) query.provider = filter.provider
		if (filter.mobile) query.mobile = filter.mobile
		if (filter.status) query.status = filter.status

		const [logs, total] = await Promise.all([
			SmsLogModel.find(query)
				.sort({ createdAt: -1 })
				.skip(skip)
				.limit(limit)
				.exec(),
			SmsLogModel.countDocuments(query).exec(),
		])

		return {
			logs,
			total,
			page,
			totalPages: Math.ceil(total / limit) || 1,
		}
	}

	async getLogById(id: string): Promise<ISmsLog> {
		if (!isValidObjectId(id)) {
			throw new CustomError(422, 'Invalid log ID format.')
		}

		const log = await SmsLogModel.findById(id).exec()
		if (!log) {
			throw new CustomError(404, 'SMS log not found.')
		}
		return log
	}
}

export const smsService = new SmsService()
```

---

### Step 3: Write Request Validators (`validators/*.ts`)

Define request validation and normalization chains using `express-validator` in `src/modules/<entity-name>/validators/`.

#### Rules

1. **Zero Inline Validators in Routers**: 100% of validation chains (including params like `/:id`, query filters, and bodies) MUST reside in dedicated files under `src/modules/<entity-name>/validators/`. NEVER import `param`, `query`, or `body` from `express-validator` directly inside `*.router.ts`.
2. **Separate per Endpoint**: Create dedicated validator files for distinct operations (e.g., `createItemValidator.ts`, `getItemsValidator.ts`).
3. **Strict Regex Validation (Fail-Fast)**: Enforce exact format matching using `.matches(...)`. If input does not comply with system standards (e.g., E.164 phone numbers `^\+989\d{9}$`), reject immediately with 422.
4. **No Fuzzy Sanitizers / Band-Aids**: NEVER use `customSanitizer` or `if/else` logic to guess or alter malformed inputs (e.g., translating `09` to `+98`).
5. **Edge Normalization**: Apply clean boundary sanitizers (`.trim()`, `.toUpperCase()`, `.toInt()`) where appropriate.
6. **Range and Type Limits**: Always bound numeric inputs (e.g., `.isInt({ min: 1, max: 100 })`) and string inputs.
7. **Deep Validation**: Validate nested arrays and wildcard properties (e.g., `body('parameters.*.name')`).
8. **Return Type**: Export typed validator chains (`export const <action>Validator: ValidationChain[] = [...]`).

#### Reference Implementation (`src/modules/sms/validators/sendSingleSmsValidator.ts`)

```typescript
import { body, ValidationChain } from 'express-validator'

export const sendSingleSmsValidator: ValidationChain[] = [
	body('provider')
		.trim()
		.notEmpty()
		.withMessage('Field provider is required.')
		.isString()
		.withMessage('Field provider must be a string.')
		.toUpperCase(),

	body('mobile')
		.trim()
		.notEmpty()
		.withMessage('Field mobile is required.')
		.matches(/^\+989\d{9}$/)
		.withMessage(
			'Invalid mobile number format. Must follow E.164 standard (+989XXXXXXXXX).',
		),

	body('templateId')
		.notEmpty()
		.withMessage('Field templateId is required.')
		.isInt({ min: 1 })
		.withMessage('Field templateId must be a positive integer.')
		.toInt(),

	body('parameters')
		.isArray({ min: 1 })
		.withMessage('Field parameters must be an array with at least 1 item.'),

	body('parameters.*.name')
		.trim()
		.notEmpty()
		.withMessage('Parameter name is required.')
		.isString(),

	body('parameters.*.value')
		.notEmpty()
		.withMessage('Parameter value is required.')
		.isString(),
]
```

---

### Step 4: Write the Controller (`*.controller.ts`)

Handle HTTP transport, extract sanitized request data, invoke the service layer, and format the response using the unified Response Interceptor.

#### Rules

1. **Class Arrow Properties**: Define all action methods as **arrow functions** (`actionName = async (req, res, next) => { ... }`) to preserve `this` binding without requiring manual `.bind(this)` in router declarations.
2. **Dependency Injection**: Inject the service instance into the constructor with a default value (`constructor(private readonly service: SmsService = smsService)`).
3. **Error Forwarding**: Every method MUST be wrapped in a `try / catch` block that delegates directly to `next(error)`.
4. **Unified Response Interceptor (`sendResponse`)**: Return responses using `sendResponse` from `src/common/interceptors/response.interceptor.ts`:
    ```typescript
    sendResponse(res, {
    	statusCode: 200,
    	data: result,
    })
    ```
    NEVER use `res.status().json()`, `res.send()`, or manual JSON envelopes.
5. **Singleton Export**: Export both the class and a singleton instance (`export const <entity>Controller = new <Entity>Controller()`).

#### Reference Implementation (`src/modules/sms/sms.controller.ts`)

```typescript
import { Request, Response, NextFunction } from 'express'
import { smsService, SmsService } from './sms.service'
import { SmsStatusType } from './sms.model'
import { sendResponse } from '../../common/interceptors/response.interceptor'

export class SmsController {
	constructor(private readonly service: SmsService = smsService) {}

	sendSingleSms = async (
		req: Request,
		res: Response,
		next: NextFunction,
	): Promise<void> => {
		try {
			const { provider, mobile, templateId, parameters } = req.body

			const result = await this.service.sendSingleSms({
				provider,
				mobile,
				templateId,
				parameters,
			})

			sendResponse(res, {
				statusCode: 200,
				data: result,
			})
		} catch (error) {
			next(error)
		}
	}

	getLogs = async (
		req: Request,
		res: Response,
		next: NextFunction,
	): Promise<void> => {
		try {
			const { provider, mobile, status, page, limit } = req.query

			const filter = {
				...(provider && { provider: String(provider) }),
				...(mobile && { mobile: String(mobile) }),
				...(status && { status: String(status) as SmsStatusType }),
			}

			const pagination = {
				...(page && { page: Number(page) }),
				...(limit && { limit: Number(limit) }),
			}

			const result = await this.service.getLogs(filter, pagination)

			sendResponse(res, {
				statusCode: 200,
				data: result,
			})
		} catch (error) {
			next(error)
		}
	}

	getLogById = async (
		req: Request,
		res: Response,
		next: NextFunction,
	): Promise<void> => {
		try {
			const { id } = req.params
			const result = await this.service.getLogById(id)

			sendResponse(res, {
				statusCode: 200,
				data: result,
			})
		} catch (error) {
			next(error)
		}
	}
}

export const smsController = new SmsController()
```

---

### Step 5: Define Router and Wire Pipeline (`*.router.ts`)

Connect the HTTP route, validator chains, validation error interceptor, and controller method.

#### Rules

1. Instantiate `Router()` from Express.
2. Wire every route through the mandatory 3-stage pipeline:
    ```text
    [HTTP Method] -> [Validator Chain] -> [validationErrorhandler] -> [Controller Method]
    ```
3. **Strict Prohibition of Inline Validation:** Routers must strictly handle route mapping and pipeline wiring. Writing inline `param(...)`, `query(...)`, or `body(...)` chains in router files is strictly prohibited.
4. Export the router as named export (`export const <entity>Router = router`).
5. Mount the router inside `src/app.ts` under the versioned prefix (e.g. `app.use('/api/v1/<entity>', <entity>Router)`).

#### Reference Implementation (`src/modules/sms/sms.router.ts`)

```typescript
import { Router } from 'express'
import { param } from 'express-validator'
import { smsController } from './sms.controller'
import { sendSingleSmsValidator } from './validators/sendSingleSmsValidator'
import { getSmsLogsValidator } from './validators/getSmsLogsValidator'
import { validationErrorhandler } from '../../common/interceptors/error.interceptor'

const router = Router()

// POST /api/v1/sms/single
router.post(
	'/single',
	sendSingleSmsValidator,
	validationErrorhandler,
	smsController.sendSingleSms,
)

// GET /api/v1/sms/logs
router.get(
	'/logs',
	getSmsLogsValidator,
	validationErrorhandler,
	smsController.getLogs,
)

// GET /api/v1/sms/logs/:id
router.get(
	'/logs/:id',
	param('id').isMongoId().withMessage('Invalid log ID format.'),
	validationErrorhandler,
	smsController.getLogById,
)

export const smsRouter = router
```

---

### Step 6: Synchronize Postman Collection

Whenever an endpoint is created, updated, or deleted, immediately update the service's Postman collection located at the project root (`<Service_Name>.postman_collection.json`).

#### Rules

1. **Folder Grouping**: Group requests into folders named after the domain entity (e.g., `Auth`, `SMS`, `Users`).
2. **Complete Specification**: Every request must document:
    - Method and URL using the `{{baseUrl}}` environment variable.
    - Headers (e.g., `Content-Type: application/json`, `x-api-key: {{internalApiKey}}`).
    - Request body with a realistic JSON payload example.
    - Query/Path parameters with descriptions.
3. **Response Examples**: Include at least one `200/201 Success` and one `4xx Error` example payload for each endpoint.

## Final Verification Checklist

After developing a new domain module, ensure all items are checked:

- [ ] **Mongoose Model**: Schema uses strict typings, indexed fields, and timestamps.
- [ ] **Service Isolation & Trust**: No Express imports in service; methods accept clean DTOs, trust validated inputs without redundant re-sanitizations, and return typed domain objects.
- [ ] **Strict Format Validation**: Strict regex matching (`^\+989\d{9}$`) in validators with 422 rejection on mismatch; no fuzzy `customSanitizer` or `if/else` band-aids.
- [ ] **DRY & Single Source of Truth**: Reusable logic is extracted into shared helpers, not duplicated.
- [ ] **YAGNI & Single Canonical Pattern**: No redundant backup classes, wrapper alternatives, or dead boilerplate.
- [ ] **Unified Response Interceptor**: All success responses dispatched using `sendResponse` from `response.interceptor.ts`.
- [ ] **Error Handling**: Missing entities throw `CustomError(404, ...)`, validation errors throw `CustomError(422, ...)`.
- [ ] **Controller Binding**: Controller methods use class arrow functions and wrap calls in `try/catch -> next(error)`.
- [ ] **Pipeline Order**: Route definition strictly adheres to `[validator] -> validationErrorhandler -> [controller]`.
- [ ] **App Mounting**: Router is mounted into `src/app.ts` with correct API prefix.
- [ ] **Typecheck**: `npm run typecheck` completes with zero errors.
- [ ] **Postman Synced**: Root Postman collection is updated with the new/modified endpoints, headers, and payload examples.
