import mongoose from 'mongoose'
import { env } from './env'
import { logger } from '../tools/logger'

export const connectDB = async (): Promise<void> => {
	mongoose.connection.on('connected', () => {
		logger.info(
			`MongoDB connected successfully to ${mongoose.connection.host}:${mongoose.connection.port}/${mongoose.connection.name}`,
			'Database',
		)
	})

	mongoose.connection.on('error', (err) => {
		logger.error('MongoDB connection error', 'Database', { error: err })
	})

	mongoose.connection.on('disconnected', () => {
		logger.warn('MongoDB connection disconnected', 'Database')
	})

	try {
		await mongoose.connect(env.MONGO_URI)
	} catch (error) {
		logger.error('Initial MongoDB connection failed', 'Database', { error })
		process.exit(1)
	}
}

export const disconnectDB = async (): Promise<void> => {
	try {
		await mongoose.connection.close()
		logger.info('MongoDB connection closed', 'Database')
	} catch (error) {
		logger.error('Error closing MongoDB connection', 'Database', { error })
	}
}
