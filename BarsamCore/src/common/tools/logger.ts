import pino from 'pino'
import { env } from '../config/env'

const isProduction = env.NODE_ENV === 'production'

const pinoLogger = pino({
	level: env.LOG_LEVEL || (isProduction ? 'info' : 'debug'),
	timestamp: pino.stdTimeFunctions.isoTime,
	transport: isProduction
		? undefined
		: {
				target: 'pino-pretty',
				options: {
					colorize: true,
					translateTime: 'SYS:yyyy-mm-dd HH:MM:ss',
					ignore: 'pid,hostname',
				},
			},
})

export interface LogContext {
	[key: string]: unknown
}

export class AppLogger {
	info(message: string, context?: string, extra?: LogContext): void {
		pinoLogger.info({ context, ...extra }, message)
	}

	warn(message: string, context?: string, extra?: LogContext): void {
		pinoLogger.warn({ context, ...extra }, message)
	}

	error(message: string, context?: string, extra?: LogContext): void {
		pinoLogger.error({ context, ...extra }, message)
	}

	debug(message: string, context?: string, extra?: LogContext): void {
		pinoLogger.debug({ context, ...extra }, message)
	}
}

export const logger = new AppLogger()
export { pinoLogger }
