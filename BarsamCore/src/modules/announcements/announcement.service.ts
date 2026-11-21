import { FilterQuery, isValidObjectId } from 'mongoose'
import { AnnouncementModel, IAnnouncement } from './announcement.model'
import { CustomError } from '../../common/exceptions/customError'
import { cleanPayload } from '../../common/tools/object.util'
import { escapeRegex } from '../../common/tools/string.util'
import { logger } from '../../common/tools/logger'
import { auditLogService } from '../audit-logs/audit-log.service'

export interface CreateAnnouncementDto {
	title: string
	slug: string
	summary: string
	content: string
	isPinned?: boolean
	isPublished?: boolean
	publishedAt?: string | Date | null
}

export interface UpdateAnnouncementDto {
	title?: string
	slug?: string
	summary?: string
	content?: string
	isPinned?: boolean
	isPublished?: boolean
	publishedAt?: string | Date | null
}

export interface GetAnnouncementsFilterDto {
	isPinned?: boolean
	search?: string
	isPublished?: boolean
}

export interface PaginationDto {
	page?: number
	limit?: number
}

export interface PaginatedAnnouncementsResult {
	announcements: IAnnouncement[]
	total: number
	page: number
	totalPages: number
}

export const isFutureDateInTehran = (val: string | Date): boolean => {
	const parsed = new Date(val)
	if (isNaN(parsed.getTime())) return false
	const todayTehran = new Date().toLocaleDateString('en-CA', {
		timeZone: 'Asia/Tehran',
	})
	const inputTehran = parsed.toLocaleDateString('en-CA', {
		timeZone: 'Asia/Tehran',
	})
	return inputTehran > todayTehran
}

export class AnnouncementService {
	async getPublishedAnnouncements(
		filter: GetAnnouncementsFilterDto = {},
		pagination: PaginationDto = {},
	): Promise<PaginatedAnnouncementsResult> {
		const { page = 1, limit = 10 } = pagination
		const skip = (page - 1) * limit

		const query: FilterQuery<IAnnouncement> = { isPublished: true }

		if (filter.isPinned !== undefined) {
			query.isPinned = filter.isPinned
		}

		if (filter.search) {
			const searchRegex = new RegExp(escapeRegex(filter.search), 'i')
			query.$or = [
				{ title: searchRegex },
				{ summary: searchRegex },
				{ slug: searchRegex },
			]
		}

		const [announcements, total] = await Promise.all([
			AnnouncementModel.find(query)
				.sort({ isPinned: -1, publishedAt: -1, createdAt: -1 })
				.skip(skip)
				.limit(limit)
				.exec(),
			AnnouncementModel.countDocuments(query).exec(),
		])

		return {
			announcements,
			total,
			page,
			totalPages: Math.ceil(total / limit) || 1,
		}
	}

	async getAnnouncementBySlug(slug: string): Promise<IAnnouncement> {
		const normalizedSlug = slug.toLowerCase().trim()
		const announcement = await AnnouncementModel.findOne({
			slug: normalizedSlug,
			isPublished: true,
		}).exec()

		if (!announcement) {
			throw new CustomError(404, 'Announcement not found.')
		}

		return announcement
	}

	async createAnnouncement(
		dto: CreateAnnouncementDto,
		adminId: string,
		ip: string,
		userAgent: string,
	): Promise<IAnnouncement> {
		const slug = dto.slug.toLowerCase().trim()
		const existing = await AnnouncementModel.exists({ slug })
		if (existing) {
			throw new CustomError(
				409,
				`An announcement with slug '${slug}' already exists.`,
			)
		}

		const isPublished =
			dto.isPublished !== undefined ? Boolean(dto.isPublished) : true

		let publishedAt: Date | null = null
		if (dto.publishedAt) {
			if (isFutureDateInTehran(dto.publishedAt)) {
				throw new CustomError(
					422,
					'Publication date cannot be in the future.',
				)
			}
			publishedAt = new Date(dto.publishedAt)
		} else if (isPublished) {
			publishedAt = new Date()
		}

		const announcement = await AnnouncementModel.create({
			title: dto.title,
			slug,
			summary: dto.summary,
			content: dto.content,
			isPinned: Boolean(dto.isPinned),
			isPublished,
			publishedAt,
		})

		await auditLogService.logEvent({
			userId: adminId,
			action: 'ANNOUNCEMENT_CREATED',
			ip,
			userAgent,
			metadata: {
				announcementId: announcement._id.toString(),
				slug: announcement.slug,
				title: announcement.title,
			},
		})

		logger.info(
			'Announcement created successfully',
			'AnnouncementService',
			{
				announcementId: announcement._id.toString(),
				slug: announcement.slug,
			},
		)

		return announcement
	}

	async updateAnnouncement(
		id: string,
		dto: UpdateAnnouncementDto,
		adminId: string,
		ip: string,
		userAgent: string,
	): Promise<IAnnouncement> {
		if (dto.slug) {
			const slug = dto.slug.toLowerCase().trim()
			const slugConflict = await AnnouncementModel.findOne({
				slug,
				_id: { $ne: id },
			})
			if (slugConflict) {
				throw new CustomError(
					409,
					`An announcement with slug '${slug}' already exists.`,
				)
			}
		}

		let publishedAt: Date | null | undefined = undefined
		if (dto.publishedAt !== undefined) {
			if (dto.publishedAt) {
				if (isFutureDateInTehran(dto.publishedAt)) {
					throw new CustomError(
						422,
						'Publication date cannot be in the future.',
					)
				}
				publishedAt = new Date(dto.publishedAt)
			} else {
				publishedAt = null
			}
		} else if (dto.isPublished !== undefined) {
			if (dto.isPublished) {
				const existing = await AnnouncementModel.findById(id).exec()
				if (existing && !existing.publishedAt) {
					publishedAt = new Date()
				}
			}
		}

		const payload = cleanPayload({
			title: dto.title,
			slug: dto.slug?.toLowerCase().trim(),
			summary: dto.summary,
			content: dto.content,
			isPinned: dto.isPinned,
			isPublished: dto.isPublished,
			publishedAt,
		})

		const announcement = await AnnouncementModel.findByIdAndUpdate(
			id,
			{ $set: payload },
			{ new: true, runValidators: true },
		)

		if (!announcement) {
			throw new CustomError(404, 'Announcement not found.')
		}

		await auditLogService.logEvent({
			userId: adminId,
			action: 'ANNOUNCEMENT_UPDATED',
			ip,
			userAgent,
			metadata: {
				announcementId: id,
				updatedFields: Object.keys(payload),
			},
		})

		logger.info(
			'Announcement updated successfully',
			'AnnouncementService',
			{
				announcementId: id,
				updatedFields: Object.keys(payload),
			},
		)

		return announcement
	}

	async deleteAnnouncement(
		id: string,
		adminId: string,
		ip: string,
		userAgent: string,
	): Promise<{ id: string }> {
		const announcement = await AnnouncementModel.findByIdAndDelete(id)
		if (!announcement) {
			throw new CustomError(404, 'Announcement not found.')
		}

		await auditLogService.logEvent({
			userId: adminId,
			action: 'ANNOUNCEMENT_DELETED',
			ip,
			userAgent,
			metadata: {
				announcementId: id,
				slug: announcement.slug,
			},
		})

		logger.info(
			'Announcement deleted successfully',
			'AnnouncementService',
			{
				announcementId: id,
			},
		)

		return { id }
	}

	async getAdminAnnouncements(
		filter: GetAnnouncementsFilterDto = {},
		pagination: PaginationDto = {},
	): Promise<PaginatedAnnouncementsResult> {
		const { page = 1, limit = 10 } = pagination
		const skip = (page - 1) * limit

		const query: FilterQuery<IAnnouncement> = {}

		if (filter.isPublished !== undefined) {
			query.isPublished = filter.isPublished
		}

		if (filter.isPinned !== undefined) {
			query.isPinned = filter.isPinned
		}

		if (filter.search) {
			const searchRegex = new RegExp(escapeRegex(filter.search), 'i')
			query.$or = [
				{ title: searchRegex },
				{ summary: searchRegex },
				{ slug: searchRegex },
			]
		}

		const [announcements, total] = await Promise.all([
			AnnouncementModel.find(query)
				.sort({ createdAt: -1 })
				.skip(skip)
				.limit(limit)
				.exec(),
			AnnouncementModel.countDocuments(query).exec(),
		])

		return {
			announcements,
			total,
			page,
			totalPages: Math.ceil(total / limit) || 1,
		}
	}

	async getAnnouncementById(id: string): Promise<IAnnouncement> {
		if (!isValidObjectId(id)) {
			throw new CustomError(422, 'Invalid announcement ID format.')
		}

		const announcement = await AnnouncementModel.findById(id).exec()
		if (!announcement) {
			throw new CustomError(404, 'Announcement not found.')
		}

		return announcement
	}
}

export const announcementService = new AnnouncementService()
