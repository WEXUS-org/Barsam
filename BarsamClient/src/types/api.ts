/**
 * Standard upstream envelope returned by BarsamCore
 */
export interface IApiResponse<T = unknown> {
	success: boolean
	data?: T
	message?: string
	meta?: Record<string, unknown>
}

/**
 * Standard result returned by serverFetch client
 */
export interface FetchResult<T> {
	data: T | null
	error: string | null
	status: number
	meta?: Record<string, unknown>
}

/**
 * Standard state returned by Server Actions to client forms
 */
export interface ActionResult<T = unknown> {
	success: boolean
	data?: T
	message?: string
	errors?: Record<string, string[]>
	status?: number
}

export interface ILeasingPlan {
	_id: string
	title: string
	slug: string
	subtitle: string
	category: 'VEHICLE_LEASING' | 'WORKING_CAPITAL' | 'COMMERCIAL_VEHICLE' | 'OTHER'
	maxAmountTomans: number
	maxAmountText: string
	minRepaymentMonths?: number | null
	maxRepaymentMonths?: number | null
	repaymentText: string
	acceptanceStatus: 'ACCEPTING' | 'PAUSED' | 'COMPLETED'
	acceptanceStatusText: string
	prepaymentText: string
	guaranteeText: string
	requiredDocuments?: string[]
	coverImage?: string | null
	icon?: string | null
	isActive: boolean
	priority?: number
	createdAt?: string
}

export interface IArticle {
	_id: string
	title: string
	slug: string
	excerpt: string
	summary?: string
	content: string
	coverImage?: string | null
	coverImageUrl?: string
	tags?: string[]
	readTimeMinutes: number
	readingTimeMinutes?: number
	viewsCount?: number
	isPublished?: boolean
	publishedAt?: string
	createdAt?: string
}

export interface IAnnouncement {
	_id: string
	title: string
	slug: string
	summary: string
	content: string
	isPinned?: boolean
	publishedAt?: string
	createdAt?: string
	updatedAt?: string
}

export interface IBanner {
	_id: string
	imageUrl: string
	title?: string | null
	subtitle?: string | null
	linkUrl?: string | null
	order?: number
	isActive?: boolean
	createdAt?: string
	updatedAt?: string
}

export interface ITrackingResult {
	trackingNumber: string
	status: 'SUBMITTED' | 'IN_REVIEW' | 'APPROVED' | 'REJECTED' | 'CANCELLED'
	maskedName: string
	planTitle: string
	notes?: string
	createdAt: string
	timelineStep: number
}
