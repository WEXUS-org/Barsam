import { Request, Response, NextFunction } from 'express'
import { isValidObjectId } from 'mongoose'
import { CustomError } from '../exceptions/customError'
import { UserModel, UserRole } from '../../modules/users/user.model'
import {
	extractClientUserAgent,
	parseDeviceMetadata,
} from '../tools/session.helper'

export const requireAuth = (
	rolesOrFirstRole?: UserRole[] | UserRole,
	...restRoles: UserRole[]
) => {
	let allowedRoles: UserRole[] = []
	if (Array.isArray(rolesOrFirstRole)) {
		allowedRoles = rolesOrFirstRole
	} else if (rolesOrFirstRole) {
		allowedRoles = [rolesOrFirstRole, ...restRoles]
	}

	return async (
		req: Request,
		_res: Response,
		next: NextFunction,
	): Promise<void> => {
		try {
			const sessionUserId = req.session?.userId

			if (!sessionUserId) {
				throw new CustomError(
					401,
					'Unauthorized. Session not found or expired.',
				)
			}

			if (!isValidObjectId(sessionUserId)) {
				throw new CustomError(
					401,
					'Unauthorized. Invalid session user identifier.',
				)
			}

			const user = await UserModel.findById(sessionUserId)
				.select('-passwordHash')
				.exec()

			if (!user) {
				throw new CustomError(
					401,
					'Unauthorized. User account no longer exists.',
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

			if (allowedRoles.length > 0 && !allowedRoles.includes(user.role)) {
				throw new CustomError(
					403,
					'Forbidden. Insufficient permissions.',
				)
			}

			req.userId = user._id.toString()
			req.userRole = user.role
			req.user = user

			if (req.session && req.session.userId) {
				const currentUa = extractClientUserAgent(req)
				const isCurrentUaValid =
					currentUa &&
					currentUa !== 'Unknown' &&
					currentUa !== 'node' &&
					!currentUa.startsWith('axios')

				const sessionUaIsNodeOrEmpty =
					!req.session.userAgent ||
					req.session.userAgent === 'node' ||
					req.session.userAgent === 'Unknown' ||
					req.session.deviceInfo?.browser === 'node' ||
					req.session.deviceInfo?.browser === 'Unknown Browser'

				if (isCurrentUaValid && sessionUaIsNodeOrEmpty) {
					req.session.userAgent = currentUa
					req.session.deviceInfo = parseDeviceMetadata(currentUa)
					req.session.save((_err) => {})
				}
			}

			next()
		} catch (error) {
			next(error)
		}
	}
}

export const authorize = requireAuth
