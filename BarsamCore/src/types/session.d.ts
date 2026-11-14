import { IUser, UserRole } from '../modules/users/user.model'

declare module 'express-session' {
	interface SessionData {
		userId?: string
		role?: UserRole
		ip?: string
		userAgent?: string
		deviceInfo?: {
			browser?: string
			os?: string
			device?: string
		}
		createdAt?: number
	}
}

declare global {
	namespace Express {
		interface Request {
			userId?: string
			userRole?: UserRole
			user?: IUser
		}
	}
}
