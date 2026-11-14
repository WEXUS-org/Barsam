import { Router } from 'express'
import { smsController } from './sms.controller'
import { sendSingleSmsValidator } from './validators/sendSingleSmsValidator'
import { getSmsLogsValidator } from './validators/getSmsLogsValidator'
import { getSmsLogByIdValidator } from './validators/getSmsLogByIdValidator'
import { validationErrorhandler } from '../../common/interceptors/error.interceptor'
import { requireAuth } from '../../common/middlewares/requireAuth.middleware'

const router = Router()

// POST /api/v1/sms/single - Dispatches a single SMS (Admin & Operator)
router.post(
	'/single',
	requireAuth(['ADMIN', 'OPERATOR']),
	sendSingleSmsValidator,
	validationErrorhandler,
	smsController.sendSingleSms,
)

// GET /api/v1/sms/logs - List SMS logs (Admin & Operator)
router.get(
	'/logs',
	requireAuth(['ADMIN', 'OPERATOR']),
	getSmsLogsValidator,
	validationErrorhandler,
	smsController.getLogs,
)

// GET /api/v1/sms/logs/:id - Get SMS log by ID (Admin & Operator)
router.get(
	'/logs/:id',
	requireAuth(['ADMIN', 'OPERATOR']),
	getSmsLogByIdValidator,
	validationErrorhandler,
	smsController.getLogById,
)

export const smsRouter = router
