import { Schema, model, Document, Model, Types } from 'mongoose'

export type UserGender = 'MALE' | 'FEMALE' | 'OTHER'
export type UserRole = 'ADMIN' | 'CUSTOMER' | 'OPERATOR' | 'APPLICANT'
export type UserStatus = 'ACTIVE' | 'BANNED' | 'DEACTIVATED'

export interface IUser extends Document {
	phone: string
	passwordHash?: string | null
	name?: string | null
	email?: string | null
	gender?: UserGender | null
	birthDate?: number | null
	role: UserRole
	status: UserStatus
	twoFactorEnabled: boolean
	referredBy?: Types.ObjectId | null
	metaData?: Record<string, unknown> | null
	createdAt: Date
	updatedAt: Date
}

const UserSchema = new Schema<IUser>(
	{
		phone: {
			type: String,
			required: true,
			unique: true,
			index: true,
			trim: true,
			match: [
				/^\+989\d{9}$/,
				'Invalid phone number format. Must follow E.164 standard (+989XXXXXXXXX).',
			],
		},
		passwordHash: {
			type: String,
			default: null,
		},
		name: {
			type: String,
			trim: true,
			default: null,
		},
		email: {
			type: String,
			lowercase: true,
			trim: true,
			default: null,
		},
		gender: {
			type: String,
			enum: ['MALE', 'FEMALE', 'OTHER'],
			default: null,
		},
		birthDate: {
			type: Number,
			default: null,
		},
		role: {
			type: String,
			enum: ['ADMIN', 'CUSTOMER', 'OPERATOR', 'APPLICANT'],
			default: 'CUSTOMER',
			index: true,
		},
		status: {
			type: String,
			enum: ['ACTIVE', 'BANNED', 'DEACTIVATED'],
			default: 'ACTIVE',
			index: true,
		},
		twoFactorEnabled: {
			type: Boolean,
			default: false,
		},
		referredBy: {
			type: Schema.Types.ObjectId,
			ref: 'User',
			default: null,
		},
		metaData: {
			type: Schema.Types.Mixed,
			default: null,
		},
	},
	{
		timestamps: true,
		versionKey: false,
	},
)

export const UserModel: Model<IUser> = model<IUser>('User', UserSchema)
