import { FilterQuery, Types, isValidObjectId } from 'mongoose'
import {
	ContactModel,
	IContact,
	ContactStatus,
	ContactSubject,
} from './contact.model'
import { CustomError } from '../../common/exceptions/customError'
import { cleanPayload } from '../../common/tools/object.util'
import { escapeRegex } from '../../common/tools/string.util'
import { logger } from '../../common/tools/logger'
import { auditLogService } from '../audit-logs/audit-log.service'
import { redisClient } from '../../common/config/redis'
import { env } from '../../common/config/env'
import { smsService } from '../sms/sms.service'

export interface SubmitContactDto {
	fullName: string
	phone: string
	subject: ContactSubject
	message: string
}

export interface UpdateContactStatusDto {
	status: ContactStatus
	adminNotes?: string | null
}

export interface GetContactsFilterDto {
	status?: ContactStatus
	subject?: ContactSubject
	search?: string
	startDate?: Date
	endDate?: Date
}

export interface PaginationDto {
	page?: number
	limit?: number
}

export interface PaginatedContactsResult {
	contacts: IContact[]
	total: number
	page: number
	totalPages: number
}

export class ContactService {
	async submitContact(
		dto: SubmitContactDto,
		context: { ip: string; userAgent: string },
	): Promise<IContact> {
		// 1. Rate Limiting via Redis (both IP and Phone)
		const ipLimitKey = `contact:ratelimit:ip:${context.ip}`
		const phoneLimitKey = `contact:ratelimit:phone:${dto.phone}`

		const [currentIpCountStr, currentPhoneCountStr] = await Promise.all([
			redisClient.get(ipLimitKey),
			redisClient.get(phoneLimitKey),
		])

		const currentIpCount = Number(currentIpCountStr || 0)
		const currentPhoneCount = Number(currentPhoneCountStr || 0)

		if (currentIpCount >= env.CONTACT_DAILY_LIMIT_PER_IP) {
			throw new CustomError(
				429,
				'Daily contact message submission limit exceeded for this IP address.',
			)
		}

		if (currentPhoneCount >= env.CONTACT_DAILY_LIMIT_PER_PHONE) {
			throw new CustomError(
				429,
				'Daily contact message submission limit exceeded for this phone number.',
			)
		}

		// 2. Persist Contact Message
		const contact = await ContactModel.create({
			fullName: dto.fullName,
			phone: dto.phone,
			subject: dto.subject,
			message: dto.message,
			status: 'PENDING',
			ip: context.ip,
			userAgent: context.userAgent,
		})

		// 3. Increment Rate Limit Counters in Redis
		const [newIpCount, newPhoneCount] = await Promise.all([
			redisClient.incr(ipLimitKey),
			redisClient.incr(phoneLimitKey),
		])

		if (newIpCount === 1) {
			await redisClient.expire(ipLimitKey, 86400)
		}
		if (newPhoneCount === 1) {
			await redisClient.expire(phoneLimitKey, 86400)
		}

		// 4. Dispatch Confirmation SMS (Non-blocking / resilient)
		try {
			await smsService.sendSingleSms({
				provider: env.SMS_PROVIDER,
				mobile: dto.phone,
				templateId: env.SMS_CONTACT_CONFIRM_TEMPLATE_ID,
				parameters: [
					{
						name: 'NAME',
						value: dto.fullName,
					},
				],
			})
		} catch (smsError: any) {
			logger.warn(
				`Failed to dispatch contact confirmation SMS to ${dto.phone}: ${smsError?.message || smsError}`,
				'ContactService',
			)
		}

		logger.info('Contact message submitted', 'ContactService', {
			contactId: contact._id.toString(),
			phone: contact.phone,
			subject: contact.subject,
		})

		return contact
	}

	async getContacts(
		filter: GetContactsFilterDto = {},
		pagination: PaginationDto = {},
	): Promise<PaginatedContactsResult> {
		const { page = 1, limit = 10 } = pagination
		const skip = (page - 1) * limit

		const query: FilterQuery<IContact> = {}

		if (filter.status) {
			query.status = filter.status
		}

		if (filter.subject) {
			query.subject = filter.subject
		}

		if (filter.search) {
			const searchRegex = new RegExp(escapeRegex(filter.search), 'i')
			query.$or = [
				{ fullName: searchRegex },
				{ phone: searchRegex },
				{ message: searchRegex },
			]
		}

		if (filter.startDate || filter.endDate) {
			query.createdAt = {}
			if (filter.startDate) {
				query.createdAt.$gte = filter.startDate
			}
			if (filter.endDate) {
				query.createdAt.$lte = filter.endDate
			}
		}

		const [contacts, total] = await Promise.all([
			ContactModel.find(query)
				.populate('respondedBy', 'name phone role')
				.sort({ createdAt: -1 })
				.skip(skip)
				.limit(limit)
				.exec(),
			ContactModel.countDocuments(query).exec(),
		])

		return {
			contacts,
			total,
			page,
			totalPages: Math.ceil(total / limit) || 1,
		}
	}

	async getContactById(id: string): Promise<IContact> {
		if (!isValidObjectId(id)) {
			throw new CustomError(422, 'Invalid contact ID format.')
		}

		const contact = await ContactModel.findById(id)
			.populate('respondedBy', 'name phone role')
			.exec()

		if (!contact) {
			throw new CustomError(404, 'Contact message not found.')
		}

		return contact
	}

	async updateContactStatus(
		id: string,
		dto: UpdateContactStatusDto,
		adminId: string,
		ip: string,
		userAgent: string,
	): Promise<IContact> {
		const payload = cleanPayload({
			status: dto.status,
			adminNotes: dto.adminNotes,
			respondedBy: new Types.ObjectId(adminId),
		})

		const contact = await ContactModel.findByIdAndUpdate(
			id,
			{ $set: payload },
			{ new: true, runValidators: true },
		)

		if (!contact) {
			throw new CustomError(404, 'Contact message not found.')
		}

		await auditLogService.logEvent({
			userId: adminId,
			action: 'CONTACT_STATUS_UPDATED',
			ip,
			userAgent,
			metadata: {
				contactId: id,
				newStatus: dto.status,
			},
		})

		logger.info('Contact status updated', 'ContactService', {
			contactId: id,
			newStatus: dto.status,
		})

		return contact
	}
}

export const contactService = new ContactService()
