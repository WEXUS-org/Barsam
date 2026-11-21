export type UserRole = 'ADMIN' | 'CUSTOMER' | 'OPERATOR' | 'APPLICANT'

export type UserStatus = 'ACTIVE' | 'BANNED' | 'DEACTIVATED'

export interface IUser {
	_id: string
	phone: string
	name?: string | null
	email?: string | null
	gender?: 'MALE' | 'FEMALE' | 'OTHER' | null
	birthDate?: number | null
	role: UserRole
	status: UserStatus
	twoFactorEnabled: boolean
	createdAt: string
	updatedAt: string
}

export type ApplicationStatus =
	'SUBMITTED' | 'IN_REVIEW' | 'APPROVED' | 'REJECTED' | 'CANCELLED'

export interface IApplication {
	_id: string
	trackingNumber: string
	applicantName: string
	phone: string
	nationalId?: string | null
	planId?:
		| string
		| {
				_id: string
				title: string
				slug: string
				category?: string
				maxAmountText?: string
		  }
		| null
	planTitle?: string | null
	requestedAmount?: number | null
	vehicleDetails?: string | null
	notes?: string | null
	status: ApplicationStatus
	userId: string | { _id: string; phone: string; name?: string }
	adminNotes?: string | null
	reviewedBy?: string | { _id: string; phone: string; name?: string } | null
	ip: string
	userAgent: string
	createdAt: string
	updatedAt: string
}

export type PlanCategory =
	'VEHICLE_LEASING' | 'WORKING_CAPITAL' | 'COMMERCIAL_VEHICLE' | 'OTHER'

export type PlanAcceptanceStatus = 'ACCEPTING' | 'PAUSED' | 'COMPLETED'

export interface IPlan {
	_id: string
	title: string
	slug: string
	subtitle: string
	category: PlanCategory
	maxAmountTomans: number
	maxAmountText: string
	minRepaymentMonths?: number | null
	maxRepaymentMonths?: number | null
	repaymentText: string
	acceptanceStatus: PlanAcceptanceStatus
	acceptanceStatusText: string
	prepaymentText: string
	guaranteeText: string
	requiredDocuments: string[]
	coverImage?: string | null
	icon?: string | null
	priority: number
	isActive: boolean
	createdAt: string
	updatedAt: string
}

export interface IArticle {
	_id: string
	title: string
	slug: string
	excerpt: string
	content: string
	coverImage?: string | null
	category?: string | null
	author: string | { _id: string; name?: string; phone?: string }
	tags: string[]
	readTimeMinutes: number
	viewsCount: number
	isPublished: boolean
	publishedAt?: string | null
	createdAt: string
	updatedAt: string
}

export interface IAnnouncement {
	_id: string
	title: string
	slug: string
	summary: string
	content: string
	isPinned: boolean
	isPublished: boolean
	publishedAt?: string | null
	createdAt: string
	updatedAt: string
}

export type ContactSubject =
	'leasing-plans' | 'tracking' | 'partnership' | 'other'

export type ContactStatus = 'PENDING' | 'IN_PROGRESS' | 'RESOLVED' | 'CLOSED'

export interface IContact {
	_id: string
	fullName: string
	phone: string
	subject: ContactSubject
	message: string
	status: ContactStatus
	adminNotes?: string | null
	respondedBy?: string | { _id: string; name?: string; phone?: string } | null
	ip: string
	userAgent: string
	createdAt: string
	updatedAt: string
}

export interface IAuditLog {
	_id: string
	userId:
		string | { _id: string; name?: string; phone?: string; role?: string }
	action: string
	ip: string
	userAgent: string
	metadata?: Record<string, unknown> | null
	createdAt: string
	updatedAt: string
}

export interface ISession {
	id: string
	ip: string
	userAgent: string
	lastActivity: number
	createdAt: number
	isCurrent?: boolean
}

export interface IBanner {
	_id: string
	imageUrl: string
	title?: string | null
	subtitle?: string | null
	linkUrl?: string | null
	order: number
	isActive: boolean
	createdAt: string
	updatedAt: string
}
