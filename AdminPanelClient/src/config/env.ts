import 'server-only'
import { z } from 'zod'

const envSchema = z.object({
	INTERNAL_BACKEND_URL: z
		.string()
		.url('INTERNAL_BACKEND_URL must be a valid URL'),
	SESSION_COOKIE_NAME: z.string().min(1).default('barsam_sid'),
	IS_ADMIN: z.enum(['true', 'false']).default('true'),
	NODE_ENV: z
		.enum(['development', 'production', 'test'])
		.default('development'),
	PORT: z.coerce.number().default(3001),
	NEXT_PUBLIC_APP_NAME: z
		.string()
		.default('Barsam Administrative Management Console'),
	NEXT_PUBLIC_APP_URL: z.string().url().default('http://localhost:3001'),
})

const parsedEnv = envSchema.safeParse(process.env)

if (!parsedEnv.success) {
	console.error('FATAL: Invalid environment variables configuration:')
	console.error(parsedEnv.error.flatten().fieldErrors)
	throw new Error(
		'Application terminated due to invalid environment variables.',
	)
}

export const env = parsedEnv.data
