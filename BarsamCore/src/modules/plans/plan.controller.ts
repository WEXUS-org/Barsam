import { Request, Response, NextFunction } from 'express'
import { planService } from './plan.service'
import { sendResponse } from '../../common/interceptors/response.interceptor'
import { extractClientContext } from '../../common/tools/clientContext.helper'
import { CustomError } from '../../common/exceptions/customError'

export class PlanController {
	getPublicPlans = async (
		req: Request,
		res: Response,
		next: NextFunction,
	): Promise<void> => {
		try {
			const { page, limit, category, search } = req.query
			const result = await planService.getPublicPlans(
				{
					category: category as any,
					search: search as string,
				},
				{
					page: page ? Number(page) : undefined,
					limit: limit ? Number(limit) : undefined,
				},
			)

			sendResponse(res, {
				statusCode: 200,
				message: 'Active leasing plans retrieved successfully.',
				data: result.plans,
				meta: {
					total: result.total,
					page: result.page,
					totalPages: result.totalPages,
				},
			})
		} catch (error) {
			next(error)
		}
	}

	getPlanByIdOrSlug = async (
		req: Request,
		res: Response,
		next: NextFunction,
	): Promise<void> => {
		try {
			const { idOrSlug } = req.params
			const plan = await planService.getPlanByIdOrSlug(idOrSlug)

			sendResponse(res, {
				statusCode: 200,
				message: 'Leasing plan retrieved successfully.',
				data: plan,
			})
		} catch (error) {
			next(error)
		}
	}

	getAdminPlans = async (
		req: Request,
		res: Response,
		next: NextFunction,
	): Promise<void> => {
		try {
			const { page, limit, category, isActive, search } = req.query
			const result = await planService.getAdminPlans(
				{
					category: category as any,
					isActive:
						isActive !== undefined
							? isActive === 'true'
							: undefined,
					search: search as string,
				},
				{
					page: page ? Number(page) : undefined,
					limit: limit ? Number(limit) : undefined,
				},
			)

			sendResponse(res, {
				statusCode: 200,
				message: 'Admin leasing plans list retrieved successfully.',
				data: result.plans,
				meta: {
					total: result.total,
					page: result.page,
					totalPages: result.totalPages,
				},
			})
		} catch (error) {
			next(error)
		}
	}

	createPlan = async (
		req: Request,
		res: Response,
		next: NextFunction,
	): Promise<void> => {
		try {
			if (!req.userId) {
				throw new CustomError(401, 'Unauthorized.')
			}

			const clientContext = extractClientContext(req)
			const plan = await planService.createPlan(
				req.body,
				req.userId,
				clientContext.ip,
				clientContext.userAgent,
			)

			sendResponse(res, {
				statusCode: 201,
				message: 'Leasing plan created successfully.',
				data: plan,
			})
		} catch (error) {
			next(error)
		}
	}

	updatePlan = async (
		req: Request,
		res: Response,
		next: NextFunction,
	): Promise<void> => {
		try {
			if (!req.userId) {
				throw new CustomError(401, 'Unauthorized.')
			}

			const { id } = req.params
			const clientContext = extractClientContext(req)
			const plan = await planService.updatePlan(
				id,
				req.body,
				req.userId,
				clientContext.ip,
				clientContext.userAgent,
			)

			sendResponse(res, {
				statusCode: 200,
				message: 'Leasing plan updated successfully.',
				data: plan,
			})
		} catch (error) {
			next(error)
		}
	}

	deletePlan = async (
		req: Request,
		res: Response,
		next: NextFunction,
	): Promise<void> => {
		try {
			if (!req.userId) {
				throw new CustomError(401, 'Unauthorized.')
			}

			const { id } = req.params
			const clientContext = extractClientContext(req)
			const result = await planService.deletePlan(
				id,
				req.userId,
				clientContext.ip,
				clientContext.userAgent,
			)

			sendResponse(res, {
				statusCode: 200,
				message: 'Leasing plan deleted successfully.',
				data: result,
			})
		} catch (error) {
			next(error)
		}
	}
}

export const planController = new PlanController()
