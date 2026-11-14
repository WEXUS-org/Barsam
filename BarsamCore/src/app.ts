import express, { Application } from 'express'
import cors from 'cors'
import helmet from 'helmet'
import session from 'express-session'
import MongoStore from 'connect-mongo'
import { env } from './common/config/env'
import {
	errorHandler404,
	errorController,
} from './common/interceptors/error.interceptor'
import { sendResponse } from './common/interceptors/response.interceptor'
import { userRouter } from './modules/users/user.router'
import { authRouter } from './modules/auth/auth.router'
import { auditLogRouter } from './modules/audit-logs/audit-log.router'
import { adminRouter } from './modules/admin/admin.router'
import { smsRouter } from './modules/sms/sms.router'
import { mediaRouter } from './modules/media/media.router'

const app: Application = express()

// Security Middlewares
app.use(helmet())
app.use(
	cors({
		origin: true,
		credentials: true,
	}),
)

// Body Parsers
app.use(express.json())
app.use(express.urlencoded({ extended: true }))

// Session Management (MongoDB Store)
app.use(
	session({
		name: env.SESSION_NAME || 'barsam_sid',
		secret: env.SESSION_SECRET,
		resave: false,
		saveUninitialized: false,
		store: MongoStore.create({
			mongoUrl: env.MONGO_URI,
			collectionName: 'sessions',
			ttl: 14 * 24 * 60 * 60, // 14 days
			stringify: false,
		}),
		cookie: {
			httpOnly: true,
			secure: false,
			sameSite: 'lax',
			maxAge: 1000 * 60 * 60 * 24 * 7, // 7 days
		},
	}),
)

// Health Check
app.get('/health', (_req, res) => {
	sendResponse(res, {
		statusCode: 200,
		data: { status: 'ok', uptime: process.uptime() },
	})
})

// API Routes
app.use('/api/v1/auth', authRouter)
app.use('/api/v1/users', userRouter)
app.use('/api/v1/admin', adminRouter)
app.use('/api/v1/audit-logs', auditLogRouter)
app.use('/api/v1/sms', smsRouter)
app.use('/api/v1/media', mediaRouter)

// 404 Handler
app.use(errorHandler404)

// Global Error Handler
app.use(errorController)

export default app
