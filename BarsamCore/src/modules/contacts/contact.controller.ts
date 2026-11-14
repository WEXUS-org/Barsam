import { Request, Response, NextFunction } from 'express'
import { contactService } from './contact.service'
import { sendResponse } from '../../common/interceptors/response.interceptor'
import { extractClientContext } from '../../common/tools/clientContext.helper'
import { CustomError } from '../../common/exceptions/customError'

export class ContactController {
	submitContact = async (
		req: Request,
		res: Response,
		next: NextFunction,
	): Promise<void> => {
		try {
			const clientContext = extractClientContext(req)
			const contact = await contactService.submitContact(
				req.body,
				clientContext,
			)

			sendResponse(res, {
				statusCode: 201,
				message: 'Contact message submitted successfully.',
				data: contact,
			})
		} catch (error) {
			next(error)
		}
	}

	getContacts = async (
		req: Request,
		res: Response,
		next: NextFunction,
	): Promise<void> => {
		try {
			const { page, limit, status, subject, search, startDate, endDate } =
				req.query
			const result = await contactService.getContacts(
				{
					status: status as any,
					subject: subject as any,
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
				message: 'Contact messages retrieved successfully.',
				data: result.contacts,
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

	getContactById = async (
		req: Request,
		res: Response,
		next: NextFunction,
	): Promise<void> => {
		try {
			const { id } = req.params
			const contact = await contactService.getContactById(id)

			sendResponse(res, {
				statusCode: 200,
				message: 'Contact message retrieved successfully.',
				data: contact,
			})
		} catch (error) {
			next(error)
		}
	}

	updateContactStatus = async (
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
			const contact = await contactService.updateContactStatus(
				id,
				req.body,
				req.userId,
				clientContext.ip,
				clientContext.userAgent,
			)

			sendResponse(res, {
				statusCode: 200,
				message: 'Contact message status updated successfully.',
				data: contact,
			})
		} catch (error) {
			next(error)
		}
	}
}

export const contactController = new ContactController()
