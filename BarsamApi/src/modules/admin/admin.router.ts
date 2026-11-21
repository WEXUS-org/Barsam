import { Router } from 'express'
import { adminController } from './admin.controller'
import { adminPasswordResetValidator } from './validators/adminPasswordResetValidator'
import { createOperatorValidator } from './validators/createOperatorValidator'
import { updateOperatorValidator } from './validators/updateOperatorValidator'
import { validationErrorhandler } from '../../common/interceptors/error.interceptor'
import { requireAuth } from '../../common/middlewares/requireAuth.middleware'

const router = Router()

// POST /api/v1/admin/password-reset (Admin Password Reset via PreAuthToken)
router.post(
	'/password-reset',
	adminPasswordResetValidator,
	validationErrorhandler,
	adminController.passwordReset,
)

// POST /api/v1/admin/operators (Admin Create Operator)
router.post(
	'/operators',
	requireAuth(['ADMIN']),
	createOperatorValidator,
	validationErrorhandler,
	adminController.createOperator,
)

// PATCH /api/v1/admin/operators/:id (Admin Update Operator)
router.patch(
	'/operators/:id',
	requireAuth(['ADMIN']),
	updateOperatorValidator,
	validationErrorhandler,
	adminController.updateOperator,
)

export const adminRouter = router
