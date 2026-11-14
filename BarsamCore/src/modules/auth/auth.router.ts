import { Router } from 'express'
import { authController } from './auth.controller'
import { sendOtpValidator } from './validators/sendOtpValidator'
import { verifyOtpValidator } from './validators/verifyOtpValidator'
import { loginOtpValidator } from './validators/loginOtpValidator'
import { loginPasswordValidator } from './validators/loginPasswordValidator'
import { verify2FaValidator } from './validators/verify2FaValidator'
import { toggle2FaValidator } from './validators/toggle2FaValidator'
import { forgotPasswordValidator } from './validators/forgotPasswordValidator'
import { changePasswordValidator } from './validators/changePasswordValidator'
import { setPasswordValidator } from './validators/setPasswordValidator'
import { revokeSessionValidator } from './validators/revokeSessionValidator'
import { validationErrorhandler } from '../../common/interceptors/error.interceptor'
import { requireAuth } from '../../common/middlewares/requireAuth.middleware'

const router = Router()

// POST /api/v1/auth/otp/send
router.post(
	'/otp/send',
	sendOtpValidator,
	validationErrorhandler,
	authController.sendOtp,
)

// POST /api/v1/auth/otp/verify
router.post(
	'/otp/verify',
	verifyOtpValidator,
	validationErrorhandler,
	authController.verifyOtp,
)

// POST /api/v1/auth/login/otp (Find-or-Create OTP Login & 2FA OTP finalization)
router.post(
	'/login/otp',
	loginOtpValidator,
	validationErrorhandler,
	authController.loginOtp,
)

// POST /api/v1/auth/login/password (Password Login with Lockout & 2FA Password finalization)
router.post(
	'/login/password',
	loginPasswordValidator,
	validationErrorhandler,
	authController.loginPassword,
)

// POST /api/v1/auth/login/2fa (Two-Factor Verification Completion)
router.post(
	'/login/2fa',
	verify2FaValidator,
	validationErrorhandler,
	authController.verify2Fa,
)

// POST /api/v1/auth/2fa/toggle (Toggle 2FA for Logged-In User)
router.post(
	'/2fa/toggle',
	requireAuth(),
	toggle2FaValidator,
	validationErrorhandler,
	authController.toggle2Fa,
)

// POST /api/v1/auth/password/set (Initial Password Setup for Logged-In User)
router.post(
	'/password/set',
	requireAuth(),
	setPasswordValidator,
	validationErrorhandler,
	authController.setPassword,
)

// POST /api/v1/auth/password/forgot (Reset Password via PreAuthToken)
router.post(
	'/password/forgot',
	forgotPasswordValidator,
	validationErrorhandler,
	authController.forgotPassword,
)

// POST /api/v1/auth/password/change (Change Password for Logged-In User)
router.post(
	'/password/change',
	requireAuth(),
	changePasswordValidator,
	validationErrorhandler,
	authController.changePassword,
)

// GET /api/v1/auth/sessions (List active sessions for current user)
router.get('/sessions', requireAuth(), authController.getSessions)

// DELETE /api/v1/auth/sessions/:sessionId (Revoke a specific active session)
router.delete(
	'/sessions/:sessionId',
	requireAuth(),
	revokeSessionValidator,
	validationErrorhandler,
	authController.revokeSession,
)

// POST /api/v1/auth/logout (Session Invalidation)
router.post('/logout', requireAuth(), authController.logout)

export const authRouter = router
