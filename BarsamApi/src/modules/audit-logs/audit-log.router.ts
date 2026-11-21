import { Router } from 'express'
import { auditLogController } from './audit-log.controller'
import { getAuditLogsValidator } from './validators/getAuditLogsValidator'
import { getAuditLogByIdValidator } from './validators/getAuditLogByIdValidator'
import { validationErrorhandler } from '../../common/interceptors/error.interceptor'
import { requireAuth } from '../../common/middlewares/requireAuth.middleware'

const router = Router()

// GET /api/v1/audit-logs (Admin paginated audit logs query)
router.get(
	'/',
	requireAuth(['ADMIN']),
	getAuditLogsValidator,
	validationErrorhandler,
	auditLogController.getAuditLogs,
)

// GET /api/v1/audit-logs/:id (Admin get single audit log entry)
router.get(
	'/:id',
	requireAuth(['ADMIN']),
	getAuditLogByIdValidator,
	validationErrorhandler,
	auditLogController.getAuditLogById,
)

export const auditLogRouter = router
