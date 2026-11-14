import { FilterQuery, isValidObjectId } from 'mongoose'
import {
	UserModel,
	IUser,
	UserRole,
	UserStatus,
	UserGender,
} from './user.model'
import { CustomError } from '../../common/exceptions/customError'
import { logger } from '../../common/tools/logger'
import { cleanPayload } from '../../common/tools/object.util'
import { auditLogService } from '../audit-logs/audit-log.service'
import { redisClient } from '../../common/config/redis'
import { SessionModel, IPreAuthRedisData } from '../auth/auth.model'

export interface GetUsersFilterDto {
	role?: UserRole
	status?: UserStatus
	search?: string
}

export interface CreateCustomerDto {
	phone: string
	name: string
	email?: string
}

export interface PaginationDto {
	page?: number
	limit?: number
}

export interface PaginatedUsersResult {
	users: IUser[]
	total: number
	page: number
	totalPages: number
}

export interface UpdateProfileDto {
	name?: string
	email?: string
	gender?: UserGender
	birthDate?: number
	metaData?: Record<string, unknown>
}

export interface UserContextDto {
	ip?: string
	userAgent?: string
	adminId?: string
}

export interface BanUserContextDto {
	ip?: string
	userAgent?: string
	adminId?: string
}

export interface DeactivateAccountDto {
	preAuthToken: string
}

export interface DeactivateUserContextDto {
	ip?: string
	userAgent?: string
}

export interface DeactivateAccountResult {
	message: string
}

export class UserService {
	/**
	 * Updates the metaData field for a specific user.
	 * Can be invoked by the user themselves (for their own account) or by an administrator.
	 */
	async updateUserMetadata(
		userId: string,
		metaData: Record<string, unknown>,
		context?: UserContextDto,
	): Promise<IUser> {
		if (!isValidObjectId(userId)) {
			throw new CustomError(422, 'Invalid user ID format.')
		}

		const updatedUser = await UserModel.findByIdAndUpdate(
			userId,
			{ $set: { metaData } },
			{ new: true, runValidators: true },
		)
			.select('-passwordHash')
			.exec()

		if (!updatedUser) {
			throw new CustomError(404, 'User not found.')
		}

		logger.info('User metadata updated successfully', 'UserService', {
			userId,
			adminId: context?.adminId,
		})

		return updatedUser
	}

	async updateProfile(userId: string, dto: UpdateProfileDto): Promise<IUser> {
		if (!isValidObjectId(userId)) {
			throw new CustomError(422, 'Invalid user ID format.')
		}

		const user = await UserModel.findById(userId).exec()
		if (!user) {
			throw new CustomError(404, 'User not found.')
		}

		if (dto.email && dto.email !== user.email) {
			const existingEmailUser = await UserModel.findOne({
				email: dto.email,
				_id: { $ne: user._id },
			}).exec()

			if (existingEmailUser) {
				throw new CustomError(
					409,
					'Email address is already registered to another account.',
				)
			}
		}

		const updatePayload = cleanPayload({
			name: dto.name,
			email: dto.email,
			gender: dto.gender,
			birthDate: dto.birthDate,
			metaData: dto.metaData,
		})

		const updatedUser = await UserModel.findByIdAndUpdate(
			userId,
			{ $set: updatePayload },
			{ new: true, runValidators: true },
		)
			.select('-passwordHash')
			.exec()

		logger.info('User profile updated successfully', 'UserService', {
			userId,
			updatedFields: Object.keys(updatePayload),
		})

		return updatedUser!
	}

	async getUsers(
		filter: GetUsersFilterDto = {},
		pagination: PaginationDto = {},
	): Promise<PaginatedUsersResult> {
		const { page = 1, limit = 10 } = pagination
		const skip = (page - 1) * limit

		const query: FilterQuery<IUser> = {}
		if (filter.role) {
			query.role = filter.role
		}
		if (filter.status) {
			query.status = filter.status
		}
		if (filter.search) {
			const cleanSearch = filter.search.replace(
				/[.*+?^${}()|[\]\\]/g,
				'\\$&',
			)
			const searchRegex = new RegExp(cleanSearch, 'i')
			query.$or = [{ name: searchRegex }, { phone: searchRegex }]
		}

		const [users, total] = await Promise.all([
			UserModel.find(query)
				.select('-passwordHash')
				.sort({ createdAt: -1 })
				.skip(skip)
				.limit(limit)
				.exec(),
			UserModel.countDocuments(query).exec(),
		])

		logger.info('Fetched users list', 'UserService', {
			filter,
			page,
			limit,
			total,
		})

		return {
			users,
			total,
			page,
			totalPages: Math.ceil(total / limit) || 1,
		}
	}

	async getUserById(id: string): Promise<IUser> {
		if (!isValidObjectId(id)) {
			throw new CustomError(422, 'Invalid user ID format.')
		}

		const user = await UserModel.findById(id).select('-passwordHash').exec()

		if (!user) {
			throw new CustomError(404, 'User not found.')
		}

		return user
	}

	async banUser(id: string, context?: BanUserContextDto): Promise<IUser> {
		if (!isValidObjectId(id)) {
			throw new CustomError(422, 'Invalid user ID format.')
		}

		const user = await UserModel.findById(id).exec()

		if (!user) {
			throw new CustomError(404, 'User not found.')
		}

		if (user.role === 'ADMIN') {
			logger.warn(
				'Attempted to ban an administrator account',
				'UserService',
				{
					targetUserId: id,
					adminId: context?.adminId,
				},
			)
			throw new CustomError(
				403,
				'Forbidden. Administrator accounts cannot be banned.',
			)
		}

		const sanitizedUser = await UserModel.findByIdAndUpdate(
			id,
			{ $set: { status: 'BANNED' } },
			{ new: true, runValidators: true },
		)
			.select('-passwordHash')
			.exec()

		logger.warn('User status updated to BANNED', 'UserService', {
			userId: id,
			adminId: context?.adminId,
		})

		await auditLogService.logEvent({
			userId: id,
			action: 'USER_BANNED',
			ip: context?.ip || '127.0.0.1',
			userAgent: context?.userAgent || 'Unknown',
			metadata: context?.adminId ? { bannedBy: context.adminId } : null,
		})

		return sanitizedUser!
	}

	async updateUserStatus(
		id: string,
		status: 'ACTIVE' | 'BANNED' | 'DEACTIVATED',
		context?: BanUserContextDto,
	): Promise<IUser> {
		if (!isValidObjectId(id)) {
			throw new CustomError(422, 'Invalid user ID format.')
		}

		const user = await UserModel.findById(id).exec()
		if (!user) {
			throw new CustomError(404, 'User not found.')
		}

		if (user.role === 'ADMIN' && status === 'BANNED') {
			throw new CustomError(
				403,
				'Forbidden. Administrator accounts cannot be banned.',
			)
		}

		const sanitizedUser = await UserModel.findByIdAndUpdate(
			id,
			{ $set: { status } },
			{ new: true, runValidators: true },
		)
			.select('-passwordHash')
			.exec()

		if (status === 'BANNED') {
			await auditLogService.logEvent({
				userId: id,
				action: 'USER_BANNED',
				ip: context?.ip || '127.0.0.1',
				userAgent: context?.userAgent || 'Unknown',
				metadata: { newStatus: status, updatedBy: context?.adminId },
			})
		}

		return sanitizedUser!
	}

	/**
	 * Deactivates a user account using a verified PreAuthToken (OTP verified).
	 * Sets user status to DEACTIVATED, burns the PreAuthToken, revokes all user sessions,
	 * and records a USER_DEACTIVATED audit log entry.
	 */
	async deactivateAccount(
		dto: DeactivateAccountDto,
		context?: DeactivateUserContextDto,
	): Promise<DeactivateAccountResult> {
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

		if (preAuthData.userId && !isValidObjectId(preAuthData.userId)) {
			throw new CustomError(
				400,
				'Invalid user ID in pre-authentication session data.',
			)
		}

		const query = preAuthData.userId
			? { _id: preAuthData.userId }
			: { phone: preAuthData.phone }

		const user = await UserModel.findOne(query).exec()
		if (!user) {
			throw new CustomError(404, 'User account not found.')
		}

		if (user.role === 'ADMIN') {
			logger.warn(
				'Attempted to deactivate an administrator account',
				'UserService',
				{
					userId: user._id.toString(),
					phone: user.phone,
				},
			)
			throw new CustomError(
				403,
				'Forbidden. Administrator accounts cannot be deactivated.',
			)
		}

		if (user.status === 'DEACTIVATED') {
			throw new CustomError(400, 'Account is already deactivated.')
		}

		if (user.status === 'BANNED') {
			throw new CustomError(
				403,
				'Forbidden. Your account has been banned.',
			)
		}

		await UserModel.updateOne(
			{ _id: user._id },
			{ $set: { status: 'DEACTIVATED' } },
			{ runValidators: true },
		).exec()

		// Burn PreAuthToken
		await redisClient.del(preAuthKey)

		// Revoke all active sessions for this user from MongoDB Session store
		const userIdStr = user._id.toString()
		const deleteResult = await SessionModel.deleteMany({
			$or: [
				{ 'session.userId': userIdStr },
				{ session: { $regex: `"userId":"${userIdStr}"` } },
			],
		}).exec()

		logger.warn(
			'User account status set to DEACTIVATED and sessions revoked',
			'UserService',
			{
				userId: userIdStr,
				phone: user.phone,
				revokedSessionsCount: deleteResult.deletedCount,
			},
		)

		await auditLogService.logEvent({
			userId: user._id,
			action: 'USER_DEACTIVATED',
			ip: context?.ip || '127.0.0.1',
			userAgent: context?.userAgent || 'Unknown',
			metadata: { method: 'PREAUTH_TOKEN_DEACTIVATION' },
		})

		return {
			message: 'Account deactivated successfully.',
		}
	}

	async createCustomer(
		dto: CreateCustomerDto,
		context?: UserContextDto,
	): Promise<IUser> {
		const existingUser = await UserModel.findOne({
			phone: dto.phone,
		}).exec()

		if (existingUser) {
			throw new CustomError(
				409,
				'A user with this mobile phone number already exists in the system.',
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

		const newUser = await UserModel.create({
			phone: dto.phone,
			name: dto.name,
			email: dto.email || null,
			role: 'CUSTOMER',
			status: 'ACTIVE',
		})

		logger.info('New customer created successfully', 'UserService', {
			userId: newUser._id,
			phone: dto.phone,
			adminId: context?.adminId,
		})

		return newUser
	}
}

export const userService = new UserService()
