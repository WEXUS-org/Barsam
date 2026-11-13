import 'server-only'
import { z } from 'zod'

const envSchema = z.object({
	INTERNAL_BACKEND_URL: z.string().url('INTERNAL_BACKEND_URL must be a valid URL'),
	SESSION_COOKIE_NAME: z.string().min(1).default('barsam_admin_session'),
	IS_ADMIN: z.enum(['true', 'false']).default('true'),
	NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
})

const parsedEnv = envSchema.safeParse(process.env)

if (!parsedEnv.success) {
	console.error('❌ FATAL: Invalid environment variables configuration:')
	console.error(parsedEnv.error.flatten().fieldErrors)
	throw new Error('Application terminated due to invalid environment variables.')
}

export const env = parsedEnv.data
