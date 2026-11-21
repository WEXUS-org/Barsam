import { Schema, model, Document, Model } from 'mongoose'
import { IUser } from '../users/user.model'

export interface IOtpRedisData {
	code: string
	attempts: number
	createdAt: number
}

export interface IPreAuthRedisData {
	userId: string
	phone: string
	stage: 'REQUIRE_PASSWORD' | 'REQUIRE_OTP' | 'FORGOT_PASSWORD'
	createdAt: number
}

export interface IOtpSendResult {
	message: string
	expiresInSeconds: number
	cooldownSeconds: number
}

export interface IOtpVerifyResult {
	preAuthToken: string
	expiresInSeconds: number
}

export interface IOtpLoginResult {
	user?: IUser
	preAuthToken?: string
	expiresInSeconds?: number
	requires2FA?: boolean
	isNewUser?: boolean
}

export interface IPasswordLoginResult {
	user?: IUser
	preAuthToken?: string
	expiresInSeconds?: number
	requires2FA?: boolean
}

export interface ISetPasswordResult {
	message: string
}

export interface IToggle2FaResult {
	twoFactorEnabled: boolean
	message: string
}

export interface IForgotPasswordResult {
	message: string
}

export interface IChangePasswordResult {
	message: string
}

export interface IDeviceInfo {
	browser?: string
	os?: string
	device?: string
}

export interface ISessionPayload {
	userId?: string
	role?: string
	ip?: string
	userAgent?: string
	deviceInfo?: IDeviceInfo
	createdAt?: number
	[key: string]: unknown
}

export interface ISessionDocument extends Document<string> {
	_id: string
	session: ISessionPayload | string
	expires: Date
	lastModified?: Date
}

export interface IUserSessionDto {
	sessionId: string
	ip: string
	userAgent: string
	deviceInfo: IDeviceInfo
	createdAt: Date
	expires: Date
	isCurrent: boolean
}

const SessionSchema = new Schema<ISessionDocument>(
	{
		_id: {
			type: String,
			required: true,
		},
		session: {
			type: Schema.Types.Mixed,
			required: true,
		},
		expires: {
			type: Date,
			required: true,
		},
		lastModified: {
			type: Date,
		},
	},
	{
		collection: 'sessions',
		timestamps: false,
		versionKey: false,
	},
)

SessionSchema.index({ 'session.userId': 1 })

export const SessionModel: Model<ISessionDocument> = model<ISessionDocument>(
	'Session',
	SessionSchema,
)

export const parseSessionPayload = (
	rawSession: ISessionPayload | string,
): ISessionPayload => {
	if (typeof rawSession === 'string') {
		try {
			return JSON.parse(rawSession)
		} catch {
			return {}
		}
	}
	return rawSession || {}
}
