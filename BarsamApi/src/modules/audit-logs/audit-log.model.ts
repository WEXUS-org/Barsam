import { Schema, model, Document, Model, Types } from 'mongoose'

export type AuditLogAction =
	| 'PASSWORD_CHANGED'
	| 'USER_BANNED'
	| 'USER_DEACTIVATED'
	| '2FA_ENABLED'
	| '2FA_DISABLED'
	| 'PLAN_CREATED'
	| 'PLAN_UPDATED'
	| 'PLAN_DELETED'
	| 'APPLICATION_SUBMITTED'
	| 'APPLICATION_STATUS_UPDATED'
	| 'ARTICLE_CREATED'
	| 'ARTICLE_UPDATED'
	| 'ARTICLE_DELETED'
	| 'ANNOUNCEMENT_CREATED'
	| 'ANNOUNCEMENT_UPDATED'
	| 'ANNOUNCEMENT_DELETED'
	| 'CONTACT_STATUS_UPDATED'
	| 'BANNER_CREATED'
	| 'BANNER_UPDATED'
	| 'BANNER_DELETED'

export const AUDIT_LOG_ACTIONS: AuditLogAction[] = [
	'PASSWORD_CHANGED',
	'USER_BANNED',
	'USER_DEACTIVATED',
	'2FA_ENABLED',
	'2FA_DISABLED',
	'PLAN_CREATED',
	'PLAN_UPDATED',
	'PLAN_DELETED',
	'APPLICATION_SUBMITTED',
	'APPLICATION_STATUS_UPDATED',
	'ARTICLE_CREATED',
	'ARTICLE_UPDATED',
	'ARTICLE_DELETED',
	'ANNOUNCEMENT_CREATED',
	'ANNOUNCEMENT_UPDATED',
	'ANNOUNCEMENT_DELETED',
	'CONTACT_STATUS_UPDATED',
	'BANNER_CREATED',
	'BANNER_UPDATED',
	'BANNER_DELETED',
]

export interface IAuditLog extends Document {
	userId: Types.ObjectId
	action: AuditLogAction
	ip: string
	userAgent: string
	metadata?: Record<string, unknown> | null
	createdAt: Date
	updatedAt: Date
}

const AuditLogSchema = new Schema<IAuditLog>(
	{
		userId: {
			type: Schema.Types.ObjectId,
			ref: 'User',
			required: true,
			index: true,
		},
		action: {
			type: String,
			enum: AUDIT_LOG_ACTIONS,
			required: true,
			index: true,
		},
		ip: {
			type: String,
			required: true,
			trim: true,
		},
		userAgent: {
			type: String,
			required: true,
			trim: true,
		},
		metadata: {
			type: Schema.Types.Mixed,
			default: null,
		},
	},
	{
		timestamps: true,
		versionKey: false,
	},
)

AuditLogSchema.index({ createdAt: -1 })
AuditLogSchema.index({ userId: 1, createdAt: -1 })

export const AuditLogModel: Model<IAuditLog> = model<IAuditLog>(
	'AuditLog',
	AuditLogSchema,
)
