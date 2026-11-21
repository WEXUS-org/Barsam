import { Router } from 'express'
import { planController } from './plan.controller'
import { createPlanValidator } from './validators/createPlanValidator'
import { updatePlanValidator } from './validators/updatePlanValidator'
import { getPlansValidator } from './validators/getPlansValidator'
import { getPlanByIdValidator } from './validators/getPlanByIdValidator'
import { deletePlanValidator } from './validators/deletePlanValidator'
import { validationErrorhandler } from '../../common/interceptors/error.interceptor'
import { requireAuth } from '../../common/middlewares/requireAuth.middleware'

const router = Router()

// Public Endpoints
router.get(
	'/',
	getPlansValidator,
	validationErrorhandler,
	planController.getPublicPlans,
)

// Admin Endpoints
router.get(
	'/admin/all',
	requireAuth(['ADMIN', 'OPERATOR']),
	getPlansValidator,
	validationErrorhandler,
	planController.getAdminPlans,
)

// Public Single Plan Lookup (by ID or Slug)
router.get(
	'/:idOrSlug',
	getPlanByIdValidator,
	validationErrorhandler,
	planController.getPlanByIdOrSlug,
)

router.post(
	'/',
	requireAuth(['ADMIN', 'OPERATOR']),
	createPlanValidator,
	validationErrorhandler,
	planController.createPlan,
)

router.patch(
	'/:id',
	requireAuth(['ADMIN', 'OPERATOR']),
	updatePlanValidator,
	validationErrorhandler,
	planController.updatePlan,
)

router.delete(
	'/:id',
	requireAuth(['ADMIN']),
	deletePlanValidator,
	validationErrorhandler,
	planController.deletePlan,
)

export const planRouter = router
