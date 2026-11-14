import bcrypt from 'bcrypt'
import { isValidObjectId } from 'mongoose'
import { redisClient } from '../../common/config/redis'
import { CustomError } from '../../common/exceptions/customError'
import { logger } from '../../common/tools/logger'
import { cleanPayload } from '../../common/tools/object.util'
import { UserModel, IUser, UserGender, UserStatus } from '../users/user.model'
import { auditLogService } from '../audit-logs/audit-log.service'
import { SessionModel, IPreAuthRedisData } from '../auth/auth.model'

export interface AdminPasswordResetDto {
	preAuthToken: string
	password: string
}

export interface AdminClientContextDto {
	ip?: string
	userAgent?: string
	adminId?: string
}

export interface CreateOperatorDto {
	phone: string
	name: string
	email?: string
	password?: string
	gender?: UserGender
	birthDate?: number
	status?: UserStatus
	twoFactorEnabled?: boolean
	metaData?: Record<string, unknown>
}

export interface UpdateOperatorDto {
	phone?: string
	name?: string
	email?: string
	password?: string
	gender?: UserGender
	birthDate?: number
	status?: UserStatus
	twoFactorEnabled?: boolean
	metaData?: Record<string, unknown>
}

export interface AdminPasswordResetResult {
	message: string
}

export class AdminService {
	private readonly BCRYPT_SALT_ROUNDS = 10

	/**
	 * Recovers / resets an Administrator's password using a verified PreAuthToken (OTP verified).
	 * Strictly enforces that the target account has ADMIN role and is not banned or deactivated.
	 * Updates the password hash, revokes existing active sessions, burns the PreAuthToken,
	 * and records a PASSWORD_CHANGED audit log event.
	 */
	async resetAdminPassword(
		dto: AdminPasswordResetDto,
		context?: AdminClientContextDto,
	): Promise<AdminPasswordResetResult> {
		const preAuthKey = `auth:preauth:${dto.preAuthToken}`
		const rawData = await redisClient.get(preAuthKey)

		if (!rawData) {
			throw new CustomError(
				400,
				'Pre-authentication session has expired or is invalid. Please start OTP verification again.',
			)
		}

		let preAuthData: IPreAuthRedisData
		try {
			preAuthData = JSON.parse(rawData)
		} catch {
			await redisClient.del(preAuthKey)
			throw new CustomError(
				400,
				'Invalid pre-authentication session data. Please start OTP verification again.',
			)
		}

		const query = preAuthData.userId
			? { _id: preAuthData.userId }
			: { phone: preAuthData.phone }

		const user = await UserModel.findOne(query).exec()
		if (!user) {
			throw new CustomError(404, 'Admin account not found.')
		}

		if (user.role !== 'ADMIN') {
			logger.warn(
				'Non-admin user attempted admin password recovery',
				'AdminService',
				{
					userId: user._id.toString(),
					role: user.role,
				},
			)
			throw new CustomError(
				403,
				'Forbidden. Account is not an administrator.',
			)
		}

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

		const passwordHash = await bcrypt.hash(
			dto.password,
			this.BCRYPT_SALT_ROUNDS,
		)
		await UserModel.updateOne(
			{ _id: user._id },
			{ $set: { passwordHash } },
			{ runValidators: true },
		).exec()

		// Burn PreAuthToken
		await redisClient.del(preAuthKey)

		// Revoke all active sessions for this admin user
		const userIdStr = user._id.toString()
		const deleteResult = await SessionModel.deleteMany({
			$or: [
				{ 'session.userId': userIdStr },
				{ session: { $regex: `"userId":"${userIdStr}"` } },
			],
		}).exec()

		logger.info(
			'Admin password reset successfully via PreAuthToken',
			'AdminService',
			{
				adminId: userIdStr,
				phone: user.phone,
				revokedSessionsCount: deleteResult.deletedCount,
			},
		)

		await auditLogService.logEvent({
			userId: user._id,
			action: 'PASSWORD_CHANGED',
			ip: context?.ip || '127.0.0.1',
			userAgent: context?.userAgent || 'Unknown',
			metadata: { method: 'ADMIN_PASSWORD_RESET' },
		})

		return {
			message: 'Admin password reset successfully.',
		}
	}

	/**
	 * Creates a new OPERATOR user by an Administrator.
	 * Enforces mandatory phone and name, handles optional schema fields (including metaData and password),
	 * checks phone/email uniqueness, and returns the sanitized user document.
	 */
	async createOperator(
		dto: CreateOperatorDto,
		context?: AdminClientContextDto,
	): Promise<IUser> {
		const existingPhone = await UserModel.findOne({
			phone: dto.phone,
		}).exec()
		if (existingPhone) {
			throw new CustomError(
				409,
				'Phone number is already registered to another account.',
			)
		}

		if (dto.email) {
			const existingEmail = await UserModel.findOne({
				email: dto.email,
			}).exec()
			if (existingEmail) {
				throw new CustomError(
					409,
					'Email address is already registered to another account.',
				)
			}
		}

		let passwordHash: string | null = null
		if (dto.password) {
			passwordHash = await bcrypt.hash(
				dto.password,
				this.BCRYPT_SALT_ROUNDS,
			)
		}

		const operator = await UserModel.create({
			phone: dto.phone,
			name: dto.name,
			email: dto.email || null,
			passwordHash,
			gender: dto.gender || null,
			birthDate: dto.birthDate || null,
			role: 'OPERATOR',
			status: dto.status || 'ACTIVE',
			twoFactorEnabled: dto.twoFactorEnabled ?? false,
			metaData: dto.metaData || null,
		})

		const sanitizedOperator = await UserModel.findById(operator._id)
			.select('-passwordHash')
			.exec()

		logger.info('Operator created successfully by admin', 'AdminService', {
			operatorId: operator._id.toString(),
			phone: operator.phone,
			adminId: context?.adminId,
		})

		return sanitizedOperator!
	}

	/**
	 * Updates an existing OPERATOR user by an Administrator.
	 * Checks that the user exists and is an OPERATOR, handles optional field updates (including metaData and password),
	 * checks unique constraints on phone/email if modified, and returns the sanitized user document.
	 */
	async updateOperator(
		operatorId: string,
		dto: UpdateOperatorDto,
		context?: AdminClientContextDto,
	): Promise<IUser> {
		if (!isValidObjectId(operatorId)) {
			throw new CustomError(422, 'Invalid operator ID format.')
		}

		const operator = await UserModel.findById(operatorId).exec()
		if (!operator) {
			throw new CustomError(404, 'Operator not found.')
		}

		if (operator.role !== 'OPERATOR') {
			throw new CustomError(400, 'Target user is not an operator.')
		}

		if (dto.phone && dto.phone !== operator.phone) {
			const existingPhone = await UserModel.findOne({
				phone: dto.phone,
				_id: { $ne: operator._id },
			}).exec()

			if (existingPhone) {
				throw new CustomError(
					409,
					'Phone number is already registered to another account.',
				)
			}
		}

		if (dto.email && dto.email !== operator.email) {
			const existingEmail = await UserModel.findOne({
				email: dto.email,
				_id: { $ne: operator._id },
			}).exec()

			if (existingEmail) {
				throw new CustomError(
					409,
					'Email address is already registered to another account.',
				)
			}
		}

		const passwordHash = dto.password
			? await bcrypt.hash(dto.password, this.BCRYPT_SALT_ROUNDS)
			: undefined

		const updateFields = cleanPayload({
			phone: dto.phone,
			email: dto.email,
			name: dto.name !== undefined ? dto.name || null : undefined,
			gender: dto.gender,
			birthDate: dto.birthDate,
			status: dto.status,
			twoFactorEnabled: dto.twoFactorEnabled,
			metaData: dto.metaData,
			passwordHash,
		})

		const updatedOperator = await UserModel.findByIdAndUpdate(
			operatorId,
			{ $set: updateFields },
			{ new: true, runValidators: true },
		)
			.select('-passwordHash')
			.exec()

		logger.info('Operator updated successfully by admin', 'AdminService', {
			operatorId,
			updatedFields: Object.keys(dto),
			adminId: context?.adminId,
		})

		return updatedOperator!
	}
}

export const adminService = new AdminService()
