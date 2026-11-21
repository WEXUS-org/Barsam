import { Banner, IBanner } from './banner.model'
import { CustomError } from '../../common/exceptions/customError'
import { cleanPayload } from '../../common/tools/object.util'
import { auditLogService } from '../audit-logs/audit-log.service'
import { isValidObjectId } from 'mongoose'
import { logger } from '../../common/tools/logger'

export interface CreateBannerDto {
	imageUrl: string
	title?: string | null
	subtitle?: string | null
	linkUrl?: string | null
	order?: number
	isActive?: boolean
}

export interface UpdateBannerDto {
	imageUrl?: string
	title?: string | null
	subtitle?: string | null
	linkUrl?: string | null
	order?: number
	isActive?: boolean
}

export const MAX_HERO_BANNERS = 5

export class BannerService {
	async getActiveBanners(): Promise<IBanner[]> {
		return Banner.find({ isActive: true })
			.sort({ order: 1, createdAt: -1 })
			.exec()
	}

	async getAllBanners(): Promise<{ banners: IBanner[]; total: number; maxAllowed: number }> {
		const banners = await Banner.find()
			.sort({ order: 1, createdAt: -1 })
			.exec()

		return {
			banners,
			total: banners.length,
			maxAllowed: MAX_HERO_BANNERS,
		}
	}

	async getBannerById(id: string): Promise<IBanner> {
		if (!isValidObjectId(id)) {
			throw new CustomError(400, 'Invalid banner ID format.')
		}

		const banner = await Banner.findById(id).exec()
		if (!banner) {
			throw new CustomError(404, 'Hero banner not found.')
		}

		return banner
	}

	async createBanner(
		dto: CreateBannerDto,
		adminId: string,
		ip: string,
		userAgent: string,
	): Promise<IBanner> {
		const count = await Banner.countDocuments().exec()
		if (count >= MAX_HERO_BANNERS) {
			throw new CustomError(
				400,
				`Maximum limit of ${MAX_HERO_BANNERS} hero banners has been reached.`,
			)
		}

		const payload = {
			imageUrl: dto.imageUrl,
			title: dto.title ?? null,
			subtitle: dto.subtitle ?? null,
			linkUrl: dto.linkUrl ?? null,
			order: dto.order ?? count,
			isActive: dto.isActive ?? true,
		}

		const banner = await Banner.create(payload)

		await auditLogService.logEvent({
			userId: adminId,
			action: 'BANNER_CREATED',
			ip,
			userAgent,
			metadata: {
				bannerId: banner._id.toString(),
				title: banner.title,
			},
		})

		logger.info('Hero banner created successfully', 'BannerService', {
			bannerId: banner._id.toString(),
			title: banner.title,
		})

		return banner
	}

	async updateBanner(
		id: string,
		dto: UpdateBannerDto,
		adminId: string,
		ip: string,
		userAgent: string,
	): Promise<IBanner> {
		if (!isValidObjectId(id)) {
			throw new CustomError(400, 'Invalid banner ID format.')
		}

		const payload = cleanPayload({
			imageUrl: dto.imageUrl,
			title: dto.title !== undefined ? dto.title : undefined,
			subtitle: dto.subtitle !== undefined ? dto.subtitle : undefined,
			linkUrl: dto.linkUrl !== undefined ? dto.linkUrl : undefined,
			order: dto.order,
			isActive: dto.isActive,
		})

		const updatedBanner = await Banner.findByIdAndUpdate(
			id,
			{ $set: payload },
			{ new: true, runValidators: true },
		).exec()

		if (!updatedBanner) {
			throw new CustomError(404, 'Hero banner not found.')
		}

		await auditLogService.logEvent({
			userId: adminId,
			action: 'BANNER_UPDATED',
			ip,
			userAgent,
			metadata: {
				bannerId: id,
				updatedFields: Object.keys(payload),
			},
		})

		logger.info('Hero banner updated successfully', 'BannerService', {
			bannerId: id,
			updatedFields: Object.keys(payload),
		})

		return updatedBanner
	}

	async deleteBanner(
		id: string,
		adminId: string,
		ip: string,
		userAgent: string,
	): Promise<{ id: string }> {
		if (!isValidObjectId(id)) {
			throw new CustomError(400, 'Invalid banner ID format.')
		}

		const banner = await Banner.findByIdAndDelete(id).exec()
		if (!banner) {
			throw new CustomError(404, 'Hero banner not found.')
		}

		await auditLogService.logEvent({
			userId: adminId,
			action: 'BANNER_DELETED',
			ip,
			userAgent,
			metadata: {
				bannerId: id,
				title: banner.title,
			},
		})

		logger.info('Hero banner deleted successfully', 'BannerService', {
			bannerId: id,
		})

		return { id }
	}
}

export const bannerService = new BannerService()
