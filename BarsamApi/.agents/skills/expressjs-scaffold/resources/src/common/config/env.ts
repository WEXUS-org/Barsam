import dotenv from 'dotenv'
dotenv.config()

const REQUIRED_ENV_VARS = ['PORT', 'NODE_ENV', 'MONGO_URI'] as const

export interface AppEnv {
	PORT: number
	NODE_ENV: string
	MONGO_URI: string
	[key: string]: unknown
}

const validateEnv = (): AppEnv => {
	const missingVars: string[] = []

	for (const envVar of REQUIRED_ENV_VARS) {
		if (!process.env[envVar] || process.env[envVar]!.trim() === '') {
			missingVars.push(envVar)
		}
	}

	if (missingVars.length > 0) {
		throw new Error(
			`[Startup Error] Missing required environment variables: ${missingVars.join(', ')}. Please set them in your environment or .env file.`,
		)
	}

	const port = Number(process.env.PORT)
	if (isNaN(port) || port <= 0) {
		throw new Error(
			`[Startup Error] Invalid environment variable PORT: '${process.env.PORT}'. Must be a positive integer.`,
		)
	}

	return {
		PORT: port,
		NODE_ENV: process.env.NODE_ENV!.trim(),
		MONGO_URI: process.env.MONGO_URI!.trim(),
	}
}

export const env: AppEnv = validateEnv()
