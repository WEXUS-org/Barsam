import { Server } from 'http'
import { env } from './common/config/env'
import app from './app'
import { connectDB, disconnectDB } from './common/config/db'
import { connectRedis, disconnectRedis } from './common/config/redis'
import { seedAdmin } from './common/seeding/adminSeeding'
import { logger } from './common/tools/logger'

let server: Server

const bootstrap = async (): Promise<void> => {
	await connectDB()
	await connectRedis()
	await seedAdmin()

	server = app.listen(env.PORT, () => {
		logger.info(
			`BarsamCore server is running on port ${env.PORT} in ${env.NODE_ENV} mode`,
			'Bootstrap',
		)
	})
}

const gracefulShutdown = async (signal: string): Promise<void> => {
	logger.info(`Received ${signal}. Starting graceful shutdown...`, 'Server')
	if (server) {
		server.close(async () => {
			logger.info('HTTP server closed.', 'Server')
			await Promise.allSettled([disconnectDB(), disconnectRedis()])
			process.exit(0)
		})

		setTimeout(() => {
			logger.error('Forceful shutdown after timeout', 'Server')
			process.exit(1)
		}, 10000)
	} else {
		await Promise.allSettled([disconnectDB(), disconnectRedis()])
		process.exit(0)
	}
}

process.on('SIGTERM', () => gracefulShutdown('SIGTERM'))
process.on('SIGINT', () => gracefulShutdown('SIGINT'))

process.on('unhandledRejection', (reason: unknown) => {
	logger.error('Unhandled Promise Rejection', 'Process', { reason })
})

process.on('uncaughtException', (error: Error) => {
	logger.error('Uncaught Exception thrown', 'Process', { error })
	process.exit(1)
})

bootstrap().catch((error) => {
	logger.error('Fatal error during bootstrap', 'Bootstrap', { error })
	process.exit(1)
})
