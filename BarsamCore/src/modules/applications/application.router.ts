import { Router } from 'express'
import { applicationController } from './application.controller'
import { requestApplicationOtpValidator } from './validators/requestApplicationOtpValidator'
import { submitApplicationValidator } from './validators/submitApplicationValidator'
import { trackApplicationValidator } from './validators/trackApplicationValidator'
import { getApplicationsValidator } from './validators/getApplicationsValidator'
import { updateApplicationStatusValidator } from './validators/updateApplicationStatusValidator'
import { getApplicationByIdValidator } from './validators/getApplicationByIdValidator'
import { validationErrorhandler } from '../../common/interceptors/error.interceptor'
import { requireAuth } from '../../common/middlewares/requireAuth.middleware'

const router = Router()

// Public Application Flow
router.post(
	'/request-otp',
	requestApplicationOtpValidator,
	validationErrorhandler,
	applicationController.requestOtp,
)

router.post(
	'/submit',
	submitApplicationValidator,
	validationErrorhandler,
	applicationController.submitApplication,
)

router.get(
	'/track/:trackingNumber',
	trackApplicationValidator,
	validationErrorhandler,
	applicationController.trackApplication,
)

// Authenticated Applicant Self-Service
router.get(
	'/my-applications',
	requireAuth(['APPLICANT', 'CUSTOMER', 'ADMIN', 'OPERATOR']),
	applicationController.getMyApplications,
)

// Admin Management & Excel Export
router.get(
	'/export/excel',
	requireAuth(['ADMIN', 'OPERATOR']),
	getApplicationsValidator,
	validationErrorhandler,
	applicationController.exportExcel,
)

router.get(
	'/',
	requireAuth(['ADMIN', 'OPERATOR']),
	getApplicationsValidator,
	validationErrorhandler,
	applicationController.getApplications,
)

router.get(
	'/:id',
	requireAuth(['ADMIN', 'OPERATOR']),
	getApplicationByIdValidator,
	validationErrorhandler,
	applicationController.getApplicationById,
)

router.patch(
	'/:id/status',
	requireAuth(['ADMIN', 'OPERATOR']),
	updateApplicationStatusValidator,
	validationErrorhandler,
	applicationController.updateApplicationStatus,
)

export const applicationRouter = router
