import { Schema, model, Document, Model } from 'mongoose'

export interface IAnnouncement extends Document {
	title: string
	slug: string
	summary: string
	content: string
	announcementNumber?: string | null
	isPinned: boolean
	isPublished: boolean
	publishedAt?: Date | null
	createdAt: Date
	updatedAt: Date
}

const AnnouncementSchema = new Schema<IAnnouncement>(
	{
		title: {
			type: String,
			required: true,
			trim: true,
		},
		slug: {
			type: String,
			required: true,
			unique: true,
			lowercase: true,
			trim: true,
		},
		summary: {
			type: String,
			required: true,
			trim: true,
		},
		content: {
			type: String,
			required: true,
		},
		announcementNumber: {
			type: String,
			default: null,
			trim: true,
		},
		isPinned: {
			type: Boolean,
			default: false,
		},
		isPublished: {
			type: Boolean,
			default: true,
		},
		publishedAt: {
			type: Date,
			default: null,
		},
	},
	{
		timestamps: true,
		versionKey: false,
	},
)

AnnouncementSchema.index({ isPublished: 1, isPinned: -1, publishedAt: -1 })

export const AnnouncementModel: Model<IAnnouncement> = model<IAnnouncement>(
	'Announcement',
	AnnouncementSchema,
)
