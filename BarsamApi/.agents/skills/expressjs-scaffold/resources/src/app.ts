import express, { Application } from 'express'
import cors from 'cors'
import helmet from 'helmet'
import {
	errorHandler404,
	errorController,
} from './common/interceptors/error.interceptor'
import { sendResponse } from './common/interceptors/response.interceptor'

const app: Application = express()

// Security Middlewares
app.use(helmet())
app.use(cors())

// Body Parsers
app.use(express.json())
app.use(express.urlencoded({ extended: true }))

// Health Check
app.get('/health', (_req, res) => {
	sendResponse(res, {
		statusCode: 200,
		data: { status: 'ok', uptime: process.uptime() },
	})
})

// API Routes (Mount feature routes here)
// e.g., app.use('/api/v1/resource', resourceRouter);

// 404 Handler
app.use(errorHandler404)

// Global Error Handler
app.use(errorController)

export default app
