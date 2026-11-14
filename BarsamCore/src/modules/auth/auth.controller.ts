import { Request, Response, NextFunction } from 'express'
import { authService, AuthService } from './auth.service'
import {
	populateSession,
	extractClientIp,
	extractClientUserAgent,
} from '../../common/tools/session.helper'
import { sendResponse } from '../../common/interceptors/response.interceptor'
import { env } from '../../common/config/env'

export class AuthController {
	constructor(private readonly service: AuthService = authService) {}

	sendOtp = async (
		req: Request,
		res: Response,
		next: NextFunction,
	): Promise<void> => {
		try {
			const { phone } = req.body
			const ip = extractClientIp(req)

			const result = await this.service.sendOtp({
				phone,
				ip,
			})

			sendResponse(res, {
				statusCode: 200,
				data: result,
			})
		} catch (error) {
			next(error)
		}
	}

	verifyOtp = async (
		req: Request,
		res: Response,
		next: NextFunction,
	): Promise<void> => {
		try {
			const { phone, code } = req.body

			const result = await this.service.verifyOtp({
				phone,
				code,
			})

			sendResponse(res, {
				statusCode: 200,
				data: result,
			})
		} catch (error) {
			next(error)
		}
	}

	loginOtp = async (
		req: Request,
		res: Response,
		next: NextFunction,
	): Promise<void> => {
		try {
			const { phone, code, referralCode, referredBy } = req.body

			const result = await this.service.loginWithOtp({
				phone,
				code,
				referralCode,
				referredBy,
			})

			// If user is resolved directly (2FA disabled), establish express session
			if (result.user) {
				populateSession(req, result.user)
			}

			sendResponse(res, {
				statusCode: 200,
				data: result,
			})
		} catch (error) {
			next(error)
		}
	}

	loginPassword = async (
		req: Request,
		res: Response,
		next: NextFunction,
	): Promise<void> => {
		try {
			const { phone, password } = req.body

			const result = await this.service.loginWithPassword({
				phone,
				password,
			})

			// If user is resolved directly (2FA disabled), establish express session
			if (result.user) {
				populateSession(req, result.user)
			}

			sendResponse(res, {
				statusCode: 200,
				data: result,
			})
		} catch (error) {
			next(error)
		}
	}

	verify2Fa = async (
		req: Request,
		res: Response,
		next: NextFunction,
	): Promise<void> => {
		try {
			const { preAuthToken, password, code } = req.body

			const user = await this.service.verify2Fa({
				preAuthToken,
				password,
				code,
			})

			// Establish express session
			populateSession(req, user)

			sendResponse(res, {
				statusCode: 200,
				data: {
					user,
					message:
						'Two-factor authentication completed successfully.',
				},
			})
		} catch (error) {
			next(error)
		}
	}

	toggle2Fa = async (
		req: Request,
		res: Response,
		next: NextFunction,
	): Promise<void> => {
		try {
			const ip = extractClientIp(req)
			const userAgent = (req.headers['user-agent'] as string) || 'Unknown'

			const result = await this.service.toggle2Fa(req.userId!, {
				ip,
				userAgent,
			})

			sendResponse(res, {
				statusCode: 200,
				data: result,
			})
		} catch (error) {
			next(error)
		}
	}

	setPassword = async (
		req: Request,
		res: Response,
		next: NextFunction,
	): Promise<void> => {
		try {
			const { password } = req.body
			const ip = extractClientIp(req)
			const userAgent = (req.headers['user-agent'] as string) || 'Unknown'

			const result = await this.service.setPassword(
				req.userId!,
				password,
				{
					ip,
					userAgent,
				},
			)

			sendResponse(res, {
				statusCode: 200,
				data: result,
			})
		} catch (error) {
			next(error)
		}
	}

	forgotPassword = async (
		req: Request,
		res: Response,
		next: NextFunction,
	): Promise<void> => {
		try {
			const { preAuthToken, password } = req.body
			const ip = extractClientIp(req)
			const userAgent = (req.headers['user-agent'] as string) || 'Unknown'

			const result = await this.service.forgotPassword(
				{
					preAuthToken,
					password,
				},
				{
					ip,
					userAgent,
				},
			)

			sendResponse(res, {
				statusCode: 200,
				data: result,
			})
		} catch (error) {
			next(error)
		}
	}

	changePassword = async (
		req: Request,
		res: Response,
		next: NextFunction,
	): Promise<void> => {
		try {
			const { oldPassword, newPassword, revokeAll } = req.body
			const ip = extractClientIp(req)
			const userAgent = (req.headers['user-agent'] as string) || 'Unknown'

			const result = await this.service.changePassword(
				req.userId!,
				req.sessionID,
				{
					oldPassword,
					newPassword,
					revokeAll,
				},
				{
					ip,
					userAgent,
				},
			)

			sendResponse(res, {
				statusCode: 200,
				data: result,
			})
		} catch (error) {
			next(error)
		}
	}

	getSessions = async (
		req: Request,
		res: Response,
		next: NextFunction,
	): Promise<void> => {
		try {
			const clientUa = extractClientUserAgent(req)
			const result = await this.service.getUserSessions(
				req.userId!,
				req.sessionID,
				clientUa,
			)

			sendResponse(res, {
				statusCode: 200,
				data: result,
			})
		} catch (error) {
			next(error)
		}
	}

	revokeSession = async (
		req: Request,
		res: Response,
		next: NextFunction,
	): Promise<void> => {
		try {
			const { sessionId } = req.params
			const result = await this.service.revokeSession(
				req.userId!,
				sessionId,
			)

			if (req.sessionID === sessionId) {
				req.session.destroy(() => {})
				res.clearCookie(env.SESSION_NAME || 'barsam_sid')
				res.clearCookie('connect.sid')
			}

			sendResponse(res, {
				statusCode: 200,
				data: result,
			})
		} catch (error) {
			next(error)
		}
	}

	logout = async (
		req: Request,
		res: Response,
		next: NextFunction,
	): Promise<void> => {
		try {
			req.session.destroy((err) => {
				if (err) {
					return next(err)
				}
				res.clearCookie(env.SESSION_NAME || 'barsam_sid')
				res.clearCookie('connect.sid')
				sendResponse(res, {
					statusCode: 200,
					data: {
						message: 'Logged out successfully.',
					},
				})
			})
		} catch (error) {
			next(error)
		}
	}
}

export const authController = new AuthController()
