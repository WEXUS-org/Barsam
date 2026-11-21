import crypto from 'crypto'
import bcrypt from 'bcrypt'
import { smsService } from '../sms/sms.service'
import { Types } from 'mongoose'
import { redisClient } from '../../common/config/redis'
import { env } from '../../common/config/env'
import { CustomError } from '../../common/exceptions/customError'
import { GatewayError } from '../../common/exceptions/gatewayError'
import { logger } from '../../common/tools/logger'
import { UserModel, IUser } from '../users/user.model'
import { auditLogService } from '../audit-logs/audit-log.service'
import { parseDeviceMetadata } from '../../common/tools/session.helper'
import {
	IOtpRedisData,
	IPreAuthRedisData,
	IOtpSendResult,
	IOtpVerifyResult,
	IOtpLoginResult,
	IPasswordLoginResult,
	ISetPasswordResult,
	IToggle2FaResult,
	IForgotPasswordResult,
	IChangePasswordResult,
	SessionModel,
	IUserSessionDto,
	parseSessionPayload,
} from './auth.model'

export interface SendOtpDto {
	phone: string
	ip?: string
}

export interface VerifyOtpDto {
	phone: string
	code: string
}

export interface LoginOtpDto {
	phone?: string
	code?: string
	preAuthToken?: string
	referralCode?: string
	referredBy?: string
}

export interface LoginPasswordDto {
	phone?: string
	password?: string
	preAuthToken?: string
}

export interface Verify2FaDto {
	preAuthToken: string
	password?: string
	code?: string
}

export interface ForgotPasswordDto {
	preAuthToken: string
	password: string
}

export interface ChangePasswordDto {
	oldPassword: string
	newPassword: string
	revokeAll?: boolean
}

export interface ClientContextDto {
	ip?: string
	userAgent?: string
}

export class AuthService {
	private readonly OTP_TTL_SECONDS = 120 // 2 minutes
	private readonly COOLDOWN_SECONDS = 60 // 1 minute cooldown
	private readonly PREAUTH_TOKEN_TTL_SECONDS = 300 // 5 minutes
	private readonly MAX_FAILED_OTP_ATTEMPTS = 3
	private readonly MAX_FAILED_PASSWORD_ATTEMPTS = 5
	private readonly PASSWORD_LOCKOUT_SECONDS = 900 // 15 minutes
	private readonly PHONE_RATE_LIMIT = 5 // max 5 OTP requests per phone per window
	private readonly PHONE_RATE_LIMIT_WINDOW = 600 // 10 minutes
	private readonly IP_RATE_LIMIT = 10 // max 10 OTP requests per IP per window
	private readonly IP_RATE_LIMIT_WINDOW = 600 // 10 minutes
	private readonly BCRYPT_SALT_ROUNDS = 10

	/**
	 * Generates a 5-digit OTP, enforces rate limits and cooldowns, stores in Redis,
	 * and dispatches SMS via SmsService.
	 */
	async sendOtp(dto: SendOtpDto): Promise<IOtpSendResult> {
		const { phone, ip } = dto

		// 1. Check Cooldown
		const cooldownKey = `auth:otp:cooldown:${phone}`
		const isCooldownActive = await redisClient.exists(cooldownKey)
		if (isCooldownActive) {
			const remainingCooldown = await redisClient.ttl(cooldownKey)
			throw new CustomError(
				429,
				`Please wait ${remainingCooldown > 0 ? remainingCooldown : this.COOLDOWN_SECONDS} seconds before requesting a new OTP.`,
			)
		}

		// 2. Phone Rate Limit Check
		const phoneRateLimitKey = `auth:otp:ratelimit:phone:${phone}`
		const phoneAllowed = await this.checkRateLimit(
			phoneRateLimitKey,
			this.PHONE_RATE_LIMIT,
			this.PHONE_RATE_LIMIT_WINDOW,
		)
		if (!phoneAllowed) {
			throw new CustomError(
				429,
				'Too many OTP requests for this phone number. Please try again in 10 minutes.',
			)
		}

		// 3. IP Rate Limit Check
		if (ip) {
			const ipRateLimitKey = `auth:otp:ratelimit:ip:${ip}`
			const ipAllowed = await this.checkRateLimit(
				ipRateLimitKey,
				this.IP_RATE_LIMIT,
				this.IP_RATE_LIMIT_WINDOW,
			)
			if (!ipAllowed) {
				throw new CustomError(
					429,
					'Too many OTP requests from your network. Please try again later.',
				)
			}
		}

		// 4. Generate 5-digit cryptographically secure OTP
		const otpCode = crypto.randomInt(10000, 100000).toString()

		// 5. Store OTP in Redis (2 min TTL) and set Cooldown (60s TTL)
		const otpKey = `auth:otp:${phone}`
		const otpData: IOtpRedisData = {
			code: otpCode,
			attempts: 0,
			createdAt: Date.now(),
		}

		await redisClient.set(
			otpKey,
			JSON.stringify(otpData),
			'EX',
			this.OTP_TTL_SECONDS,
		)

		await redisClient.set(cooldownKey, '1', 'EX', this.COOLDOWN_SECONDS)

		// 6. Dispatch SMS
		if (env.NODE_ENV === 'development') {
			logger.info(
				`[DEV MODE] OTP generated for ${phone}: ${otpCode}`,
				'AuthService',
				{
					phone,
					code: otpCode,
					expiresIn: this.OTP_TTL_SECONDS,
				},
			)
		}

		try {
			await this.dispatchSms(phone, otpCode)
		} catch (smsError) {
			await redisClient.del(otpKey)
			await redisClient.del(cooldownKey)
			throw smsError
		}

		logger.info('OTP dispatched successfully', 'AuthService', {
			phone,
			expiresInSeconds: this.OTP_TTL_SECONDS,
			cooldownSeconds: this.COOLDOWN_SECONDS,
		})

		return {
			message: 'OTP sent successfully.',
			expiresInSeconds: this.OTP_TTL_SECONDS,
			cooldownSeconds: this.COOLDOWN_SECONDS,
		}
	}

	/**
	 * Verifies the 5-digit OTP against Redis.
	 * Tracks failed attempts (max 3 burns the OTP).
	 * Upon success, burns OTP and returns a 5-minute PreAuthToken.
	 */
	async verifyOtp(dto: VerifyOtpDto): Promise<IOtpVerifyResult> {
		const { phone, code } = dto

		await this.verifyAndBurnOtpCode(phone, code)

		const existingUser = await UserModel.findOne({ phone })
			.select('_id')
			.exec()

		const preAuthToken = await this.issuePreAuthToken(
			phone,
			existingUser ? existingUser._id.toString() : '',
			'REQUIRE_PASSWORD',
		)

		logger.info(
			'OTP verified successfully. PreAuthToken issued.',
			'AuthService',
			{
				phone,
				userId: existingUser?._id,
				expiresInSeconds: this.PREAUTH_TOKEN_TTL_SECONDS,
			},
		)

		return {
			preAuthToken,
			expiresInSeconds: this.PREAUTH_TOKEN_TTL_SECONDS,
		}
	}

	/**
	 * Toggles Two-Factor Authentication (2FA) for an authenticated user.
	 * Enforces that user must have configured a password before enabling 2FA.
	 */
	async toggle2Fa(
		userId: string,
		context?: ClientContextDto,
	): Promise<IToggle2FaResult> {
		const user = await UserModel.findById(userId).exec()
		if (!user) {
			throw new CustomError(404, 'User not found.')
		}

		if (!user.passwordHash && !user.twoFactorEnabled) {
			throw new CustomError(
				400,
				'You must set a password before enabling two-factor authentication.',
			)
		}

		const newTwoFactorEnabled = !user.twoFactorEnabled
		await UserModel.updateOne(
			{ _id: userId },
			{ $set: { twoFactorEnabled: newTwoFactorEnabled } },
			{ runValidators: true },
		).exec()

		logger.info(
			`User 2FA toggled to ${newTwoFactorEnabled}`,
			'AuthService',
			{
				userId,
				twoFactorEnabled: newTwoFactorEnabled,
			},
		)

		await auditLogService.logEvent({
			userId,
			action: newTwoFactorEnabled ? '2FA_ENABLED' : '2FA_DISABLED',
			ip: context?.ip || '127.0.0.1',
			userAgent: context?.userAgent || 'Unknown',
			metadata: { twoFactorEnabled: newTwoFactorEnabled },
		})

		return {
			twoFactorEnabled: newTwoFactorEnabled,
			message: `Two-factor authentication ${newTwoFactorEnabled ? 'enabled' : 'disabled'} successfully.`,
		}
	}

	/**
	 * Seamless Find-or-Create login via OTP or 2FA OTP finalization.
	 * - If called with preAuthToken & code (finalizing 2FA from Password login): verifies code, burns token, returns session user.
	 * - If called with preAuthToken only (from /otp/verify): finds/creates user, handles 2FA or returns session user.
	 * - If called with phone & code: verifies OTP code, finds/creates user. If 2FA enabled, returns PreAuthToken requiring /login/password; otherwise returns session user.
	 */
	async loginWithOtp(dto: LoginOtpDto): Promise<IOtpLoginResult> {
		const { phone, code, preAuthToken, referralCode, referredBy } = dto

		// Case 1: Finalizing 2FA with preAuthToken and OTP code (initiated from /login/password)
		if (preAuthToken && code) {
			const { preAuthData, preAuthKey, user } =
				await this.getAndVerifyPreAuthSession(preAuthToken, {
					loadUser: true,
				})

			// Verify OTP code for preAuthData.phone
			await this.verifyAndBurnOtpCode(preAuthData.phone, code)

			// Burn PreAuthToken
			await redisClient.del(preAuthKey)

			// Enforce Admin concurrent session limit before returning user for session creation
			await this.enforceAdminSessionLimit(user._id.toString(), user.role)

			logger.info(
				'User successfully finalized 2FA via OTP login',
				'AuthService',
				{
					userId: user._id,
					phone: user.phone,
				},
			)

			return {
				user: this.sanitizeUser(user),
				requires2FA: false,
			}
		}

		// Case 2: Using preAuthToken without code (from /otp/verify)
		if (preAuthToken && !code) {
			const { preAuthData, preAuthKey } =
				await this.getAndVerifyPreAuthSession(preAuthToken, {
					loadUser: false,
				})

			const { user, isNewUser } = await this.findOrCreateUserByPhone(
				preAuthData.phone,
				referralCode,
				referredBy,
			)

			this.assertUserIsActive(user)

			if (user.twoFactorEnabled) {
				preAuthData.userId = user._id.toString()
				preAuthData.stage = 'REQUIRE_PASSWORD'
				await redisClient.set(
					preAuthKey,
					JSON.stringify(preAuthData),
					'EX',
					this.PREAUTH_TOKEN_TTL_SECONDS,
				)

				logger.info(
					'User logged in with OTP PreAuthToken. 2FA password required.',
					'AuthService',
					{
						userId: user._id,
						phone: preAuthData.phone,
					},
				)

				return {
					preAuthToken,
					expiresInSeconds: this.PREAUTH_TOKEN_TTL_SECONDS,
					requires2FA: true,
					isNewUser,
				}
			}

			await redisClient.del(preAuthKey)
			await this.enforceAdminSessionLimit(user._id.toString(), user.role)

			return {
				user: this.sanitizeUser(user),
				isNewUser,
				requires2FA: false,
			}
		}

		// Case 3: Standard phone + code direct OTP login
		if (!phone || !code) {
			throw new CustomError(
				422,
				'Phone and verification code (or preAuthToken) are required.',
			)
		}

		// 1. Verify OTP code in Redis
		await this.verifyAndBurnOtpCode(phone, code)

		// 2. Find or Create User
		const { user, isNewUser } = await this.findOrCreateUserByPhone(
			phone,
			referralCode,
			referredBy,
		)

		// 3. Status checks (public login barrier)
		this.assertUserIsActive(user)

		// 4. Handle 2FA check
		if (user.twoFactorEnabled) {
			const issuedPreAuthToken = await this.issuePreAuthToken(
				phone,
				user._id.toString(),
				'REQUIRE_PASSWORD',
			)

			logger.info(
				'User OTP verified. Two-Factor password confirmation required.',
				'AuthService',
				{
					userId: user._id,
					phone,
					expiresInSeconds: this.PREAUTH_TOKEN_TTL_SECONDS,
				},
			)

			return {
				preAuthToken: issuedPreAuthToken,
				expiresInSeconds: this.PREAUTH_TOKEN_TTL_SECONDS,
				requires2FA: true,
				isNewUser,
			}
		}

		// Enforce Admin concurrent session limit before returning user for session creation
		await this.enforceAdminSessionLimit(user._id.toString(), user.role)

		logger.info('User successfully authenticated via OTP', 'AuthService', {
			userId: user._id,
			phone,
			isNewUser,
		})

		return {
			user: this.sanitizeUser(user),
			isNewUser,
			requires2FA: false,
		}
	}

	/**
	 * Password Login with 15-Minute Account Lockout in Redis or 2FA Password finalization.
	 * - If called with preAuthToken & password (finalizing 2FA from OTP login): verifies password, burns token, returns session user.
	 * - If called with phone & password: checks lockout, verifies password. If 2FA enabled, returns PreAuthToken and sends OTP requiring /login/otp; otherwise returns session user.
	 */
	async loginWithPassword(
		dto: LoginPasswordDto,
	): Promise<IPasswordLoginResult> {
		const { phone, password, preAuthToken } = dto

		if (!password) {
			throw new CustomError(422, 'Field password is required.')
		}

		// Case 1: Finalizing 2FA with preAuthToken and password (initiated from OTP login)
		if (preAuthToken) {
			const { preAuthKey, user } = await this.getAndVerifyPreAuthSession(
				preAuthToken,
				{
					loadUser: true,
				},
			)

			// Check if account is locked
			const lockoutKey = `auth:lockout:password:${user.phone}`
			const isLocked = await redisClient.exists(lockoutKey)
			if (isLocked) {
				const remainingTtl = await redisClient.ttl(lockoutKey)
				const minutes = Math.ceil(remainingTtl / 60) || 15
				throw new CustomError(
					423,
					`Account is temporarily locked due to too many failed login attempts. Please try again in ${minutes} minute(s).`,
				)
			}

			const failedAttemptsKey = `auth:failed_attempts:password:${user.phone}`

			if (!user.passwordHash) {
				throw new CustomError(
					401,
					'Password has not been set for this account. Please log in with OTP.',
				)
			}

			const isPasswordValid = await bcrypt.compare(
				password,
				user.passwordHash,
			)

			if (!isPasswordValid) {
				await this.handleFailedPasswordAttempt(
					user.phone,
					failedAttemptsKey,
					lockoutKey,
				)
			}

			// Reset failed attempts & lockout counter on successful password verification
			await redisClient.del(failedAttemptsKey)
			await redisClient.del(lockoutKey)

			// Burn PreAuthToken
			await redisClient.del(preAuthKey)

			// Enforce Admin concurrent session limit
			await this.enforceAdminSessionLimit(user._id.toString(), user.role)

			logger.info(
				'User successfully finalized 2FA via password login',
				'AuthService',
				{
					userId: user._id,
					phone: user.phone,
				},
			)

			return {
				user: this.sanitizeUser(user),
				requires2FA: false,
			}
		}

		// Case 2: Standard phone + password login
		if (!phone) {
			throw new CustomError(
				422,
				'Field phone (or preAuthToken) is required.',
			)
		}

		// 1. Check if account is locked
		const lockoutKey = `auth:lockout:password:${phone}`
		const isLocked = await redisClient.exists(lockoutKey)

		if (isLocked) {
			const remainingTtl = await redisClient.ttl(lockoutKey)
			const minutes = Math.ceil(remainingTtl / 60) || 15
			throw new CustomError(
				423,
				`Account is temporarily locked due to too many failed login attempts. Please try again in ${minutes} minute(s).`,
			)
		}

		const failedAttemptsKey = `auth:failed_attempts:password:${phone}`

		// 2. Fetch user
		const user = await UserModel.findOne({ phone }).exec()

		if (!user || !user.passwordHash) {
			await this.handleFailedPasswordAttempt(
				phone,
				failedAttemptsKey,
				lockoutKey,
			)
			if (!user) {
				throw new CustomError(401, 'Invalid phone number or password.')
			}
			throw new CustomError(
				401,
				'Password has not been set for this account. Please log in with OTP.',
			)
		}

		// 3. Verify password with bcrypt
		const isPasswordValid = await bcrypt.compare(
			password,
			user.passwordHash,
		)

		if (!isPasswordValid) {
			await this.handleFailedPasswordAttempt(
				phone,
				failedAttemptsKey,
				lockoutKey,
			)
		}

		// 4. Reset failed attempts & lockout counter on successful password verification
		await redisClient.del(failedAttemptsKey)
		await redisClient.del(lockoutKey)

		// 5. Account status checks (public login barrier)
		this.assertUserIsActive(user)

		// 6. Check Two-Factor Authentication
		if (user.twoFactorEnabled) {
			// Trigger sending OTP to user's phone for 2FA (errors surfaced directly)
			await this.sendOtp({ phone })

			const issuedPreAuthToken = await this.issuePreAuthToken(
				phone,
				user._id.toString(),
				'REQUIRE_OTP',
			)

			logger.info(
				'User password verified. Two-Factor OTP confirmation required.',
				'AuthService',
				{
					userId: user._id,
					phone,
					expiresInSeconds: this.PREAUTH_TOKEN_TTL_SECONDS,
				},
			)

			return {
				preAuthToken: issuedPreAuthToken,
				expiresInSeconds: this.PREAUTH_TOKEN_TTL_SECONDS,
				requires2FA: true,
			}
		}

		// Enforce Admin concurrent session limit before returning user for session creation
		await this.enforceAdminSessionLimit(user._id.toString(), user.role)

		logger.info(
			'User successfully authenticated via password',
			'AuthService',
			{
				userId: user._id,
				phone,
			},
		)

		return {
			user: this.sanitizeUser(user),
			requires2FA: false,
		}
	}

	/**
	 * Finalizes Two-Factor Authentication using PreAuthToken and corresponding 2FA credential (password or OTP).
	 */
	async verify2Fa(dto: Verify2FaDto): Promise<IUser> {
		const { preAuthToken, password, code } = dto

		const { preAuthData, preAuthKey, user } =
			await this.getAndVerifyPreAuthSession(preAuthToken, {
				loadUser: true,
			})

		if (preAuthData.stage === 'REQUIRE_PASSWORD') {
			if (!password) {
				throw new CustomError(
					422,
					'Password is required to complete two-factor authentication.',
				)
			}
			if (
				!user.passwordHash ||
				!(await bcrypt.compare(password, user.passwordHash))
			) {
				throw new CustomError(
					401,
					'Invalid password for two-factor verification.',
				)
			}
		} else if (preAuthData.stage === 'REQUIRE_OTP') {
			if (!code) {
				throw new CustomError(
					422,
					'OTP code is required to complete two-factor authentication.',
				)
			}
			await this.verifyAndBurnOtpCode(preAuthData.phone, code)
		}

		// Burn PreAuthToken
		await redisClient.del(preAuthKey)

		// Enforce Admin concurrent session limit before returning user for session creation
		await this.enforceAdminSessionLimit(user._id.toString(), user.role)

		logger.info(
			'Two-Factor Authentication completed successfully',
			'AuthService',
			{
				userId: user._id,
				phone: preAuthData.phone,
			},
		)

		return this.sanitizeUser(user)
	}

	/**
	 * Resets user password using a verified PreAuthToken (from OTP verification).
	 */
	async forgotPassword(
		dto: ForgotPasswordDto,
		context?: ClientContextDto,
	): Promise<IForgotPasswordResult> {
		const { preAuthToken, password } = dto

		const { preAuthKey, user } = await this.getAndVerifyPreAuthSession(
			preAuthToken,
			{ loadUser: true },
		)

		const passwordHash = await bcrypt.hash(
			password,
			this.BCRYPT_SALT_ROUNDS,
		)
		await UserModel.updateOne(
			{ _id: user._id },
			{ $set: { passwordHash } },
			{ runValidators: true },
		).exec()

		// Burn PreAuthToken
		await redisClient.del(preAuthKey)

		logger.info(
			'User password reset successfully via PreAuthToken',
			'AuthService',
			{
				userId: user._id,
				phone: user.phone,
			},
		)

		await auditLogService.logEvent({
			userId: user._id,
			action: 'PASSWORD_CHANGED',
			ip: context?.ip || '127.0.0.1',
			userAgent: context?.userAgent || 'Unknown',
			metadata: { method: 'FORGOT_PASSWORD' },
		})

		return {
			message: 'Password reset successfully.',
		}
	}

	/**
	 * Changes the password for an authenticated user.
	 * Validates old password, ensures new password differs, and optionally revokes all other active sessions.
	 */
	async changePassword(
		userId: string,
		currentSessionId: string | undefined,
		dto: ChangePasswordDto,
		context?: ClientContextDto,
	): Promise<IChangePasswordResult> {
		const { oldPassword, newPassword, revokeAll } = dto

		const user = await UserModel.findById(userId).exec()
		if (!user) {
			throw new CustomError(404, 'User not found.')
		}

		if (!user.passwordHash) {
			throw new CustomError(
				400,
				'Password has not been set yet. Please use the password set endpoint.',
			)
		}

		const isOldPasswordValid = await bcrypt.compare(
			oldPassword,
			user.passwordHash,
		)
		if (!isOldPasswordValid) {
			throw new CustomError(400, 'Current password is incorrect.')
		}

		if (oldPassword === newPassword) {
			throw new CustomError(
				400,
				'New password cannot be the same as current password.',
			)
		}

		const newPasswordHash = await bcrypt.hash(
			newPassword,
			this.BCRYPT_SALT_ROUNDS,
		)
		await UserModel.updateOne(
			{ _id: userId },
			{ $set: { passwordHash: newPasswordHash } },
			{ runValidators: true },
		).exec()

		logger.info('User password changed successfully', 'AuthService', {
			userId,
			revokeAll: Boolean(revokeAll),
		})

		if (revokeAll) {
			const deleteFilter: Record<string, unknown> = {
				$or: [
					{ 'session.userId': userId },
					{ session: { $regex: `"userId":"${userId}"` } },
				],
			}
			if (currentSessionId) {
				deleteFilter._id = { $ne: currentSessionId }
			}

			const deleteResult =
				await SessionModel.deleteMany(deleteFilter).exec()
			logger.info(
				'Revoked other active sessions on password change',
				'AuthService',
				{
					userId,
					revokedCount: deleteResult.deletedCount,
				},
			)
		}

		await auditLogService.logEvent({
			userId,
			action: 'PASSWORD_CHANGED',
			ip: context?.ip || '127.0.0.1',
			userAgent: context?.userAgent || 'Unknown',
			metadata: {
				method: 'CHANGE_PASSWORD',
				revokeAll: Boolean(revokeAll),
			},
		})

		return {
			message: 'Password changed successfully.',
		}
	}

	/**
	 * Sets the initial password for an authenticated user who has not configured one yet.
	 * User identity and active status are already established and verified by authorize middleware.
	 */
	async setPassword(
		userId: string,
		passwordPlain: string,
		context?: ClientContextDto,
	): Promise<ISetPasswordResult> {
		const user = await UserModel.findById(userId).exec()
		if (!user) {
			throw new CustomError(404, 'User not found.')
		}

		if (user.passwordHash) {
			throw new CustomError(
				400,
				'Password is already set for this account. Please use the password change endpoint.',
			)
		}

		const passwordHash = await bcrypt.hash(
			passwordPlain,
			this.BCRYPT_SALT_ROUNDS,
		)
		await UserModel.updateOne(
			{ _id: userId },
			{ $set: { passwordHash } },
			{ runValidators: true },
		).exec()

		logger.info(
			'User initial password configured successfully',
			'AuthService',
			{
				userId,
			},
		)

		await auditLogService.logEvent({
			userId,
			action: 'PASSWORD_CHANGED',
			ip: context?.ip || '127.0.0.1',
			userAgent: context?.userAgent || 'Unknown',
			metadata: { method: 'INITIAL_SET' },
		})

		return {
			message: 'Password set successfully.',
		}
	}

	/**
	 * Retrieves all active sessions for the specified user from MongoDB session store.
	 */
	async getUserSessions(
		userId: string,
		currentSessionId?: string,
		incomingUserAgent?: string,
	): Promise<IUserSessionDto[]> {
		const activeSessions = await SessionModel.find(
			this.getUserSessionQuery(userId),
		).exec()

		const formattedSessions: IUserSessionDto[] = await Promise.all(
			activeSessions.map(async (doc) => {
				const payload = parseSessionPayload(doc.session)
				const createdAtTimestamp =
					typeof payload.createdAt === 'number'
						? payload.createdAt
						: doc.expires.getTime() - 14 * 24 * 60 * 60 * 1000

				const isCurrent = Boolean(
					currentSessionId && doc._id === currentSessionId,
				)

				let resolvedUa = (payload.userAgent || '').trim()
				const isUaInvalid =
					!resolvedUa ||
					resolvedUa === 'node' ||
					resolvedUa === 'Unknown' ||
					resolvedUa.startsWith('axios')

				const incomingIsValid = Boolean(
					incomingUserAgent &&
					incomingUserAgent !== 'node' &&
					incomingUserAgent !== 'Unknown' &&
					!incomingUserAgent.startsWith('axios'),
				)

				// Auto-heal current session when stored UA was invalid ('node'/'Unknown')
				if (
					isCurrent &&
					isUaInvalid &&
					incomingIsValid &&
					incomingUserAgent
				) {
					resolvedUa = incomingUserAgent
					const newDeviceInfo = parseDeviceMetadata(resolvedUa)
					if (
						typeof doc.session === 'object' &&
						doc.session !== null
					) {
						await SessionModel.updateOne(
							{ _id: doc._id },
							{
								$set: {
									'session.userAgent': resolvedUa,
									'session.deviceInfo': newDeviceInfo,
								},
							},
						).catch(() => {})
					}
					return {
						sessionId: doc._id,
						ip: payload.ip || 'Unknown',
						userAgent: resolvedUa,
						deviceInfo: newDeviceInfo,
						createdAt: new Date(createdAtTimestamp),
						expires: doc.expires,
						isCurrent,
					}
				}

				let resolvedDeviceInfo = payload.deviceInfo
				if (
					(!resolvedDeviceInfo ||
						resolvedDeviceInfo.browser === 'Unknown Browser' ||
						resolvedDeviceInfo.browser === 'node' ||
						resolvedDeviceInfo.os === 'Unknown OS' ||
						resolvedDeviceInfo.os === 'Other OS') &&
					resolvedUa &&
					resolvedUa !== 'node'
				) {
					resolvedDeviceInfo = parseDeviceMetadata(resolvedUa)
				} else if (isUaInvalid) {
					resolvedDeviceInfo = {
						browser: 'Unknown Browser',
						os: 'Unknown OS',
						device: 'Desktop',
					}
				}

				return {
					sessionId: doc._id,
					ip: payload.ip || 'Unknown',
					userAgent: isUaInvalid ? 'Unknown' : resolvedUa,
					deviceInfo: resolvedDeviceInfo || {
						browser: 'Unknown Browser',
						os: 'Unknown OS',
						device: 'Desktop',
					},
					createdAt: new Date(createdAtTimestamp),
					expires: doc.expires,
					isCurrent,
				}
			}),
		)

		return formattedSessions.sort(
			(a, b) => b.createdAt.getTime() - a.createdAt.getTime(),
		)
	}

	/**
	 * Revokes a specific active session for the authenticated user.
	 */
	async revokeSession(
		userId: string,
		sessionId: string,
	): Promise<{ message: string }> {
		const sessionDoc = await SessionModel.findOneAndDelete({
			_id: sessionId,
			...this.getUserSessionQuery(userId),
		}).exec()

		if (!sessionDoc) {
			throw new CustomError(404, 'Session not found or already expired.')
		}

		logger.info('User session revoked successfully', 'AuthService', {
			userId,
			revokedSessionId: sessionId,
		})

		return {
			message: 'Session revoked successfully.',
		}
	}

	/**
	 * Enforces the maximum concurrent active sessions limit for ADMIN users (max 4).
	 * If an admin already has 4 or more active sessions, automatically revokes the oldest session(s)
	 * so that the total active sessions after this login will not exceed 4.
	 */
	async enforceAdminSessionLimit(
		userId: string,
		role?: string,
	): Promise<void> {
		if (role !== 'ADMIN') {
			return
		}

		const activeSessions = await SessionModel.find(
			this.getUserSessionQuery(userId),
		).exec()

		if (activeSessions.length >= 4) {
			// Sort sessions by creation time ascending (oldest first)
			const sortedSessions = activeSessions.sort((a, b) => {
				const aData = parseSessionPayload(a.session)
				const bData = parseSessionPayload(b.session)
				const aTime =
					typeof aData.createdAt === 'number'
						? aData.createdAt
						: a.expires.getTime()
				const bTime =
					typeof bData.createdAt === 'number'
						? bData.createdAt
						: b.expires.getTime()
				return aTime - bTime
			})

			// Revoke enough oldest sessions so existing count becomes 3 (making room for the new 4th session)
			const numToRevoke = activeSessions.length - 3
			const sessionsToRevoke = sortedSessions.slice(0, numToRevoke)
			const idsToRevoke = sessionsToRevoke.map((s) => s._id)

			await SessionModel.deleteMany({ _id: { $in: idsToRevoke } }).exec()

			logger.info(
				`Admin concurrent session limit enforced. Revoked ${idsToRevoke.length} oldest session(s).`,
				'AuthService',
				{
					userId,
					revokedSessionIds: idsToRevoke,
				},
			)
		}
	}

	/**
	 * Reads and verifies a PreAuth token from Redis.
	 * Handles deserialization, expired/corrupted keys, and optionally loads the user and asserts active status.
	 */
	private async getAndVerifyPreAuthSession(
		token: string,
		options: { loadUser: true },
	): Promise<{
		preAuthData: IPreAuthRedisData
		preAuthKey: string
		user: IUser
	}>
	private async getAndVerifyPreAuthSession(
		token: string,
		options?: { loadUser?: boolean },
	): Promise<{
		preAuthData: IPreAuthRedisData
		preAuthKey: string
		user?: IUser
	}>
	private async getAndVerifyPreAuthSession(
		token: string,
		options: { loadUser?: boolean } = {},
	): Promise<{
		preAuthData: IPreAuthRedisData
		preAuthKey: string
		user?: IUser
	}> {
		const preAuthKey = `auth:preauth:${token}`
		const rawData = await redisClient.get(preAuthKey)

		if (!rawData) {
			throw new CustomError(
				400,
				'Pre-authentication session has expired or is invalid. Please start login again.',
			)
		}

		let preAuthData: IPreAuthRedisData
		try {
			preAuthData = JSON.parse(rawData)
		} catch {
			await redisClient.del(preAuthKey)
			throw new CustomError(
				400,
				'Invalid pre-authentication session data. Please start login again.',
			)
		}

		let user: IUser | undefined
		if (options.loadUser) {
			const query = preAuthData.userId
				? { _id: preAuthData.userId }
				: { phone: preAuthData.phone }

			const foundUser = await UserModel.findOne(query).exec()
			if (!foundUser) {
				throw new CustomError(404, 'User account not found.')
			}

			this.assertUserIsActive(foundUser)
			user = foundUser
		}

		return { preAuthData, preAuthKey, user }
	}

	/**
	 * Generates a cryptographically secure PreAuth token, stores payload in Redis with TTL, and returns the token.
	 */
	private async issuePreAuthToken(
		phone: string,
		userId?: string,
		stage:
			| 'REQUIRE_PASSWORD'
			| 'REQUIRE_OTP'
			| 'FORGOT_PASSWORD' = 'REQUIRE_PASSWORD',
	): Promise<string> {
		const preAuthToken = crypto.randomBytes(32).toString('hex')
		const preAuthKey = `auth:preauth:${preAuthToken}`
		const preAuthData: IPreAuthRedisData = {
			userId: userId || '',
			phone,
			stage,
			createdAt: Date.now(),
		}

		await redisClient.set(
			preAuthKey,
			JSON.stringify(preAuthData),
			'EX',
			this.PREAUTH_TOKEN_TTL_SECONDS,
		)

		return preAuthToken
	}

	/**
	 * Asserts that a user account is active and not banned or deactivated.
	 */
	private assertUserIsActive(user: IUser): void {
		if (user.status === 'BANNED') {
			throw new CustomError(
				403,
				'Forbidden. Your account has been banned.',
			)
		}

		if (user.status === 'DEACTIVATED') {
			throw new CustomError(
				403,
				'Forbidden. Your account is deactivated.',
			)
		}
	}

	/**
	 * Finds an existing user by phone or registers a new user resolving referral code / referredBy.
	 */
	private async findOrCreateUserByPhone(
		phone: string,
		referralCode?: string,
		referredBy?: string,
	): Promise<{ user: IUser; isNewUser: boolean }> {
		let user = await UserModel.findOne({ phone }).exec()
		let isNewUser = false

		if (!user) {
			let referrerId: Types.ObjectId | null = null

			if (referredBy && Types.ObjectId.isValid(referredBy)) {
				referrerId = new Types.ObjectId(referredBy)
			} else if (referralCode) {
				const refUser = await UserModel.findOne({
					$or: [
						...(Types.ObjectId.isValid(referralCode)
							? [{ _id: referralCode }]
							: []),
						{ phone: referralCode },
					],
				})
					.select('_id')
					.exec()
				if (refUser) {
					referrerId = refUser._id as Types.ObjectId
				}
			}

			user = await UserModel.create({
				phone,
				role: 'CUSTOMER',
				status: 'ACTIVE',
				twoFactorEnabled: false,
				referredBy: referrerId,
			})

			isNewUser = true

			logger.info(
				'New user automatically registered via OTP',
				'AuthService',
				{
					userId: user._id,
					phone,
					referredBy: referrerId,
				},
			)
		}

		return { user, isNewUser }
	}

	/**
	 * Constructs the MongoDB session filter query for active unexpired sessions of a user.
	 */
	private getUserSessionQuery(userId: string): Record<string, unknown> {
		return {
			expires: { $gt: new Date() },
			$or: [
				{ 'session.userId': userId },
				{ session: { $regex: `"userId":"${userId}"` } },
			],
		}
	}

	/**
	 * Sanitizes user document in-memory by stripping passwordHash without secondary DB queries.
	 */
	private sanitizeUser(user: IUser): IUser {
		const userObj = user.toObject ? user.toObject() : { ...user }
		delete userObj.passwordHash
		return userObj as IUser
	}

	/**
	 * Helper to verify OTP against Redis and enforce max 3 failed attempts before burning code.
	 */
	private async verifyAndBurnOtpCode(
		phone: string,
		code: string,
	): Promise<void> {
		const otpKey = `auth:otp:${phone}`
		const rawData = await redisClient.get(otpKey)

		if (!rawData) {
			throw new CustomError(
				400,
				'OTP code has expired or does not exist. Please request a new one.',
			)
		}

		let otpData: IOtpRedisData
		try {
			otpData = JSON.parse(rawData)
		} catch {
			await redisClient.del(otpKey)
			throw new CustomError(
				400,
				'Invalid OTP session data. Please request a new code.',
			)
		}

		if (otpData.code !== code) {
			const attempts = (otpData.attempts || 0) + 1

			if (attempts >= this.MAX_FAILED_OTP_ATTEMPTS) {
				await redisClient.del(otpKey)
				await redisClient.del(`auth:otp:cooldown:${phone}`)

				logger.warn(
					'Max OTP verification attempts exceeded. Code burned.',
					'AuthService',
					{ phone },
				)

				throw new CustomError(
					400,
					'Maximum verification attempts exceeded. OTP code has been invalidated.',
				)
			}

			const remainingTtl = await redisClient.ttl(otpKey)
			if (remainingTtl > 0) {
				otpData.attempts = attempts
				await redisClient.set(
					otpKey,
					JSON.stringify(otpData),
					'EX',
					remainingTtl,
				)
			}

			const remainingAttempts = this.MAX_FAILED_OTP_ATTEMPTS - attempts
			logger.warn('Failed OTP verification attempt', 'AuthService', {
				phone,
				attempts,
				remainingAttempts,
			})

			throw new CustomError(
				400,
				`Invalid verification code. ${remainingAttempts} attempt(s) remaining.`,
			)
		}

		// Success: Burn OTP & Cooldown keys
		await redisClient.del(otpKey)
		await redisClient.del(`auth:otp:cooldown:${phone}`)
	}

	/**
	 * Helper to track failed password attempts and apply 15-minute lockout when 5 attempts are reached.
	 * Guarantees TTL on key to prevent leaked keys.
	 */
	private async handleFailedPasswordAttempt(
		phone: string,
		failedAttemptsKey: string,
		lockoutKey: string,
	): Promise<never> {
		const failedCount = await redisClient.incr(failedAttemptsKey)
		if (failedCount === 1) {
			await redisClient.expire(
				failedAttemptsKey,
				this.PASSWORD_LOCKOUT_SECONDS,
			)
		} else {
			const ttl = await redisClient.ttl(failedAttemptsKey)
			if (ttl === -1) {
				await redisClient.expire(
					failedAttemptsKey,
					this.PASSWORD_LOCKOUT_SECONDS,
				)
			}
		}

		if (failedCount >= this.MAX_FAILED_PASSWORD_ATTEMPTS) {
			await redisClient.set(
				lockoutKey,
				'1',
				'EX',
				this.PASSWORD_LOCKOUT_SECONDS,
			)
			await redisClient.del(failedAttemptsKey)

			logger.warn(
				'Account locked due to 5 consecutive failed password attempts',
				'AuthService',
				{ phone },
			)

			throw new CustomError(
				423,
				'Account locked due to 5 consecutive failed password attempts. Please try again in 15 minutes.',
			)
		}

		const remainingAttempts =
			this.MAX_FAILED_PASSWORD_ATTEMPTS - failedCount
		logger.warn('Failed password login attempt', 'AuthService', {
			phone,
			failedCount,
			remainingAttempts,
		})

		throw new CustomError(
			401,
			`Invalid phone number or password. ${remainingAttempts} attempt(s) remaining before account lockout.`,
		)
	}

	/**
	 * Helper to execute rate limiting counter in Redis with guaranteed TTL.
	 */
	private async checkRateLimit(
		key: string,
		limit: number,
		windowSeconds: number,
	): Promise<boolean> {
		const count = await redisClient.incr(key)
		if (count === 1) {
			await redisClient.expire(key, windowSeconds)
		} else {
			const ttl = await redisClient.ttl(key)
			if (ttl === -1) {
				await redisClient.expire(key, windowSeconds)
			}
		}
		return count <= limit
	}

	/**
	 * Dispatches SMS via in-memory SmsService.
	 */
	private async dispatchSms(phone: string, code: string): Promise<void> {
		try {
			await smsService.sendSingleSms({
				provider: env.SMS_PROVIDER,
				mobile: phone,
				templateId: env.SMS_OTP_TEMPLATE_ID,
				parameters: [
					{
						name: env.SMS_OTP_PARAM_NAME,
						value: code,
					},
				],
			})

			logger.info(
				'In-memory SMS dispatched successfully',
				'AuthService',
				{
					phone,
				},
			)
		} catch (error) {
			const errorMessage =
				error instanceof Error ? error.message : String(error)

			logger.error(
				'Failed to dispatch SMS via in-memory SmsService',
				'AuthService',
				{
					phone,
					error: errorMessage,
				},
			)

			if (error instanceof CustomError) {
				throw error
			}

			throw new GatewayError(
				'Failed to communicate with SMS notification service.',
				{
					statusCode: 502,
				},
			)
		}
	}
}

export const authService = new AuthService()
