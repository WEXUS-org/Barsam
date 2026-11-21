import { Router } from 'express'
import { userController } from './user.controller'
import { getUsersValidator } from './validators/getUsersValidator'
import { banUserValidator } from './validators/banUserValidator'
import { updateUserStatusValidator } from './validators/updateUserStatusValidator'
import { updateProfileValidator } from './validators/updateProfileValidator'
import { deactivateAccountValidator } from './validators/deactivateAccountValidator'
import { updateMetadataValidator } from './validators/updateMetadataValidator'
import { adminUpdateUserMetadataValidator } from './validators/adminUpdateUserMetadataValidator'
import { getUserByIdValidator } from './validators/getUserByIdValidator'
import { createCustomerValidator } from './validators/createCustomerValidator'
import { validationErrorhandler } from '../../common/interceptors/error.interceptor'
import { requireAuth } from '../../common/middlewares/requireAuth.middleware'

const router = Router()

// POST /api/v1/users/deactivate (Deactivate account with verified PreAuthToken)
router.post(
	'/deactivate',
	deactivateAccountValidator,
	validationErrorhandler,
	userController.deactivateAccount,
)

// GET /api/v1/users/me (Customer / Authenticated user profile)
router.get('/me', requireAuth(), userController.getProfile)

// PATCH /api/v1/users/me (Update authenticated user profile)
router.patch(
	'/me',
	requireAuth(),
	updateProfileValidator,
	validationErrorhandler,
	userController.updateProfile,
)

// PATCH /api/v1/users/me/metadata (Update authenticated user metadata)
router.patch(
	'/me/metadata',
	requireAuth(),
	updateMetadataValidator,
	validationErrorhandler,
	userController.updateMyMetadata,
)

// POST /api/v1/users (Admin / Operator create customer user)
router.post(
	'/',
	requireAuth(['ADMIN', 'OPERATOR']),
	createCustomerValidator,
	validationErrorhandler,
	userController.createCustomer,
)

// GET /api/v1/users (Admin / Operator paginated users list)
router.get(
	'/',
	requireAuth(['ADMIN', 'OPERATOR']),
	getUsersValidator,
	validationErrorhandler,
	userController.getUsers,
)

// GET /api/v1/users/:id (Admin get user by ID)
router.get(
	'/:id',
	requireAuth(['ADMIN']),
	getUserByIdValidator,
	validationErrorhandler,
	userController.getUserById,
)

// PATCH /api/v1/users/:id/ban (Admin ban user)
router.patch(
	'/:id/ban',
	requireAuth(['ADMIN']),
	banUserValidator,
	validationErrorhandler,
	userController.banUser,
)

// PATCH /api/v1/users/:id/status (Admin update user status)
router.patch(
	'/:id/status',
	requireAuth(['ADMIN']),
	updateUserStatusValidator,
	validationErrorhandler,
	userController.updateUserStatus,
)

// PATCH /api/v1/users/:id/metadata (Admin update any user metadata)
router.patch(
	'/:id/metadata',
	requireAuth(['ADMIN']),
	adminUpdateUserMetadataValidator,
	validationErrorhandler,
	userController.updateUserMetadata,
)

export const userRouter = router
