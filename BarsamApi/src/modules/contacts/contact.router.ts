import { Router } from 'express'
import { contactController } from './contact.controller'
import { submitContactValidator } from './validators/submitContactValidator'
import { getContactsValidator } from './validators/getContactsValidator'
import { updateContactStatusValidator } from './validators/updateContactStatusValidator'
import { getContactByIdValidator } from './validators/getContactByIdValidator'
import { validationErrorhandler } from '../../common/interceptors/error.interceptor'
import { requireAuth } from '../../common/middlewares/requireAuth.middleware'

const router = Router()

// Public Submission
router.post(
	'/',
	submitContactValidator,
	validationErrorhandler,
	contactController.submitContact,
)

// Admin Management & Triage
router.get(
	'/',
	requireAuth(['ADMIN', 'OPERATOR']),
	getContactsValidator,
	validationErrorhandler,
	contactController.getContacts,
)

router.get(
	'/:id',
	requireAuth(['ADMIN', 'OPERATOR']),
	getContactByIdValidator,
	validationErrorhandler,
	contactController.getContactById,
)

router.patch(
	'/:id',
	requireAuth(['ADMIN', 'OPERATOR']),
	updateContactStatusValidator,
	validationErrorhandler,
	contactController.updateContactStatus,
)

export const contactRouter = router
