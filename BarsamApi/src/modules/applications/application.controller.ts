import { Request, Response, NextFunction } from 'express'
import { applicationService } from './application.service'
import { sendResponse } from '../../common/interceptors/response.interceptor'
import { extractClientContext } from '../../common/tools/clientContext.helper'
import { CustomError } from '../../common/exceptions/customError'

export class ApplicationController {
	requestOtp = async (
		req: Request,
		res: Response,
		next: NextFunction,
	): Promise<void> => {
		try {
			const { phone } = req.body
			const clientContext = extractClientContext(req)
			const result = await applicationService.requestOtp(
				phone,
				clientContext.ip,
			)

			sendResponse(res, {
				statusCode: 200,
				message: result.message,
				data: result,
			})
		} catch (error) {
			next(error)
		}
	}

	submitApplication = async (
		req: Request,
		res: Response,
		next: NextFunction,
	): Promise<void> => {
		try {
			const clientContext = extractClientContext(req)
			const application = await applicationService.submitApplication(
				req.body,
				clientContext,
			)

			sendResponse(res, {
				statusCode: 201,
				message: 'Application submitted successfully.',
				data: application,
			})
		} catch (error) {
			next(error)
		}
	}

	getApplications = async (
		req: Request,
		res: Response,
		next: NextFunction,
	): Promise<void> => {
		try {
			const { page, limit, status, planId, search, startDate, endDate } =
				req.query

			const result = await applicationService.getApplications(
				{
					status: status as any,
					planId: planId as string,
					search: search as string,
					startDate: startDate
						? new Date(startDate as string)
						: undefined,
					endDate: endDate ? new Date(endDate as string) : undefined,
				},
				{
					page: page ? Number(page) : undefined,
					limit: limit ? Number(limit) : undefined,
				},
			)

			sendResponse(res, {
				statusCode: 200,
				message: 'Applications retrieved successfully.',
				data: result.applications,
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

	getApplicationById = async (
		req: Request,
		res: Response,
		next: NextFunction,
	): Promise<void> => {
		try {
			const { id } = req.params
			const application = await applicationService.getApplicationById(id)

			sendResponse(res, {
				statusCode: 200,
				message: 'Application retrieved successfully.',
				data: application,
			})
		} catch (error) {
			next(error)
		}
	}

	updateApplicationStatus = async (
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
			const application =
				await applicationService.updateApplicationStatus(
					id,
					req.body,
					req.userId,
					clientContext.ip,
					clientContext.userAgent,
				)

			sendResponse(res, {
				statusCode: 200,
				message: 'Application status updated successfully.',
				data: application,
			})
		} catch (error) {
			next(error)
		}
	}

	getMyApplications = async (
		req: Request,
		res: Response,
		next: NextFunction,
	): Promise<void> => {
		try {
			if (!req.userId) {
				throw new CustomError(401, 'Unauthorized.')
			}

			const applications = await applicationService.getMyApplications(
				req.userId,
			)

			sendResponse(res, {
				statusCode: 200,
				message: 'Applicant applications retrieved successfully.',
				data: applications,
			})
		} catch (error) {
			next(error)
		}
	}

	exportExcel = async (
		req: Request,
		res: Response,
		next: NextFunction,
	): Promise<void> => {
		try {
			const { status, planId, search, startDate, endDate } = req.query

			res.setHeader(
				'Content-Type',
				'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
			)
			res.setHeader(
				'Content-Disposition',
				'attachment; filename="barsam-applications.xlsx"',
			)

			await applicationService.exportToExcel(res, {
				status: status as any,
				planId: planId as string,
				search: search as string,
				startDate: startDate
					? new Date(startDate as string)
					: undefined,
				endDate: endDate ? new Date(endDate as string) : undefined,
			})
			res.end()
		} catch (error) {
			next(error)
		}
	}

	trackApplication = async (
		req: Request,
		res: Response,
		next: NextFunction,
	): Promise<void> => {
		try {
			const { trackingNumber } = req.params
			const clientContext = extractClientContext(req)
			const result = await applicationService.trackApplication(
				trackingNumber,
				clientContext.ip,
			)

			sendResponse(res, {
				statusCode: 200,
				message: 'Application tracking status retrieved successfully.',
				data: result,
			})
		} catch (error) {
			next(error)
		}
	}
}

export const applicationController = new ApplicationController()
