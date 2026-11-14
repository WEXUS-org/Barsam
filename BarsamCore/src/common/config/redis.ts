import Redis from 'ioredis'
import { env } from './env'
import { logger } from '../tools/logger'

export const redisClient = new Redis(env.REDIS_URI, {
	lazyConnect: true,
	maxRetriesPerRequest: 3,
	retryStrategy(times) {
		const delay = Math.min(times * 200, 2000)
		logger.warn(
			`Redis reconnecting attempt #${times} in ${delay}ms...`,
			'Redis',
		)
		return delay
	},
})

redisClient.on('connect', () => {
	logger.info('Redis client connected', 'Redis')
})

redisClient.on('ready', () => {
	logger.info('Redis client ready to accept commands', 'Redis')
})

redisClient.on('error', (err: Error) => {
	logger.error('Redis client error', 'Redis', {
		error: err.message,
		stack: err.stack,
	})
})

redisClient.on('close', () => {
	logger.warn('Redis connection closed', 'Redis')
})

export const connectRedis = async (): Promise<void> => {
	try {
		if (
			redisClient.status !== 'ready' &&
			redisClient.status !== 'connecting'
		) {
			await redisClient.connect()
		}
	} catch (error) {
		logger.error('Failed to connect to Redis', 'Redis', {
			error: error instanceof Error ? error.message : String(error),
		})
		throw error
	}
}

export const disconnectRedis = async (): Promise<void> => {
	try {
		if (redisClient.status !== 'end') {
			await redisClient.quit()
			logger.info('Redis client disconnected gracefully.', 'Redis')
		}
	} catch (error) {
		logger.error('Error during Redis disconnection', 'Redis', {
			error: error instanceof Error ? error.message : String(error),
		})
	}
}
