import { Request, Response, NextFunction } from 'express'
import { userService, UserService } from './user.service'
import { UserRole, UserStatus } from './user.model'
import { sendResponse } from '../../common/interceptors/response.interceptor'
import { extractClientIp } from '../../common/tools/session.helper'

export class UserController {
	constructor(private readonly service: UserService = userService) {}

	getProfile = async (
		req: Request,
		res: Response,
		next: NextFunction,
	): Promise<void> => {
		try {
			sendResponse(res, {
				statusCode: 200,
				data: req.user,
			})
		} catch (error) {
			next(error)
		}
	}

	updateProfile = async (
		req: Request,
		res: Response,
		next: NextFunction,
	): Promise<void> => {
		try {
			const { name, email, gender, birthDate, metaData } = req.body

			const result = await this.service.updateProfile(req.userId!, {
				name,
				email,
				gender,
				birthDate,
				metaData,
			})

			sendResponse(res, {
				statusCode: 200,
				data: result,
			})
		} catch (error) {
			next(error)
		}
	}

	updateMyMetadata = async (
		req: Request,
		res: Response,
		next: NextFunction,
	): Promise<void> => {
		try {
			const { metaData } = req.body
			const ip = extractClientIp(req)
			const userAgent = (req.headers['user-agent'] as string) || 'Unknown'

			const result = await this.service.updateUserMetadata(
				req.userId!,
				metaData,
				{ ip, userAgent },
			)

			sendResponse(res, {
				statusCode: 200,
				data: result,
			})
		} catch (error) {
			next(error)
		}
	}

	updateUserMetadata = async (
		req: Request,
		res: Response,
		next: NextFunction,
	): Promise<void> => {
		try {
			const { id } = req.params
			const { metaData } = req.body
			const ip = extractClientIp(req)
			const userAgent = (req.headers['user-agent'] as string) || 'Unknown'

			const result = await this.service.updateUserMetadata(id, metaData, {
				ip,
				userAgent,
				adminId: req.userId,
			})

			sendResponse(res, {
				statusCode: 200,
				data: result,
			})
		} catch (error) {
			next(error)
		}
	}

	getUsers = async (
		req: Request,
		res: Response,
		next: NextFunction,
	): Promise<void> => {
		try {
			const { role, status, search, page, limit } = req.query

			const filter = {
				...(role && { role: role as UserRole }),
				...(status && { status: status as UserStatus }),
				...(search && { search: String(search) }),
			}

			const pagination = {
				...(page && { page: Number(page) }),
				...(limit && { limit: Number(limit) }),
			}

			const result = await this.service.getUsers(filter, pagination)

			sendResponse(res, {
				statusCode: 200,
				data: result,
			})
		} catch (error) {
			next(error)
		}
	}

	createCustomer = async (
		req: Request,
		res: Response,
		next: NextFunction,
	): Promise<void> => {
		try {
			const { phone, name, email } = req.body
			const ip = extractClientIp(req)
			const userAgent = (req.headers['user-agent'] as string) || 'Unknown'

			const result = await this.service.createCustomer(
				{ phone, name, email },
				{ ip, userAgent, adminId: req.userId },
			)

			sendResponse(res, {
				statusCode: 201,
				data: result,
			})
		} catch (error) {
			next(error)
		}
	}

	getUserById = async (
		req: Request,
		res: Response,
		next: NextFunction,
	): Promise<void> => {
		try {
			const { id } = req.params
			const result = await this.service.getUserById(id)

			sendResponse(res, {
				statusCode: 200,
				data: result,
			})
		} catch (error) {
			next(error)
		}
	}

	banUser = async (
		req: Request,
		res: Response,
		next: NextFunction,
	): Promise<void> => {
		try {
			const { id } = req.params
			const ip = extractClientIp(req)
			const userAgent = (req.headers['user-agent'] as string) || 'Unknown'

			const result = await this.service.banUser(id, {
				ip,
				userAgent,
				adminId: req.userId,
			})

			sendResponse(res, {
				statusCode: 200,
				data: result,
			})
		} catch (error) {
			next(error)
		}
	}

	updateUserStatus = async (
		req: Request,
		res: Response,
		next: NextFunction,
	): Promise<void> => {
		try {
			const { id } = req.params
			const { status } = req.body
			const ip = extractClientIp(req)
			const userAgent = (req.headers['user-agent'] as string) || 'Unknown'

			const result = await this.service.updateUserStatus(id, status, {
				ip,
				userAgent,
				adminId: req.userId,
			})

			sendResponse(res, {
				statusCode: 200,
				data: result,
				message: `User status updated to ${status}.`,
			})
		} catch (error) {
			next(error)
		}
	}

	deactivateAccount = async (
		req: Request,
		res: Response,
		next: NextFunction,
	): Promise<void> => {
		try {
			const { preAuthToken } = req.body
			const ip = extractClientIp(req)
			const userAgent = (req.headers['user-agent'] as string) || 'Unknown'

			const result = await this.service.deactivateAccount(
				{ preAuthToken },
				{ ip, userAgent },
			)

			if (req.session) {
				req.session.destroy(() => {})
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
}

export const userController = new UserController()
