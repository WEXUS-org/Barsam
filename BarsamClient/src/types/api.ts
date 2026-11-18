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
	category: 'VEHICLE_LEASING' | 'WORKING_CAPITAL' | 'COMMERCIAL_VEHICLE' | 'OTHER'
	minAmountTomans: number
	maxAmountTomans: number
	minRepaymentMonths?: number | null
	maxRepaymentMonths?: number | null
	repaymentText?: string
	interestRatePercent: number
	description?: string
	requiredDocuments?: string[]
	isActive: boolean
	priority?: number
	createdAt?: string
}

export interface IArticle {
	_id: string
	title: string
	slug: string
	summary: string
	content: string
	coverImageUrl?: string
	tags?: string[]
	publishedAt: string
	readingTimeMinutes?: number
}

export interface IAnnouncement {
	_id: string
	title: string
	slug: string
	summary: string
	content: string
	isPinned?: boolean
	publishedAt: string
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
