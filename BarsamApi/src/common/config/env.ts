import dotenv from 'dotenv'
dotenv.config()

const REQUIRED_ENV_VARS = [
	'PORT',
	'NODE_ENV',
	'MONGO_URI',
	'REDIS_URI',
	'SESSION_SECRET',
	'MINIO_ACCESS_KEY',
	'MINIO_SECRET_KEY',
	'SMS_PROVIDER',
	'SMS_OTP_TEMPLATE_ID',
	'SMS_OTP_PARAM_NAME',
	'ADMIN_DEFAULT_PHONE',
	'ADMIN_DEFAULT_PASSWORD',
	'ADMIN_DEFAULT_NAME',
	'ADMIN_DEFAULT_EMAIL',
] as const

export interface AppEnv {
	PORT: number
	NODE_ENV: string
	MONGO_URI: string
	REDIS_URI: string
	SESSION_SECRET: string
	SESSION_NAME: string
	LOG_LEVEL: string
	MINIO_ENDPOINT: string
	MINIO_PORT: number
	MINIO_USE_SSL: boolean
	MINIO_ACCESS_KEY: string
	MINIO_SECRET_KEY: string
	MINIO_BUCKET_NAME: string
	MINIO_PUBLIC_URL: string
	MEDIA_MAX_FILE_SIZE_MB: number
	SMS_PROVIDER: string
	SMS_URL: string
	SMS_IR_API_KEY: string
	SMS_OTP_TEMPLATE_ID: number
	SMS_OTP_PARAM_NAME: string
	ADMIN_DEFAULT_PHONE: string
	ADMIN_DEFAULT_PASSWORD: string
	ADMIN_DEFAULT_NAME: string
	ADMIN_DEFAULT_EMAIL: string
	APP_DAILY_LIMIT_PER_PHONE: number
	APP_DAILY_LIMIT_PER_IP: number
	CONTACT_DAILY_LIMIT_PER_IP: number
	CONTACT_DAILY_LIMIT_PER_PHONE: number
	SMS_APP_CONFIRM_TEMPLATE_ID: number
	SMS_CONTACT_CONFIRM_TEMPLATE_ID: number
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

	const smsOtpTemplateId = Number(process.env.SMS_OTP_TEMPLATE_ID)
	if (isNaN(smsOtpTemplateId) || smsOtpTemplateId <= 0) {
		throw new Error(
			`[Startup Error] Invalid environment variable SMS_OTP_TEMPLATE_ID: '${process.env.SMS_OTP_TEMPLATE_ID}'. Must be a positive integer.`,
		)
	}

	const minioPort = Number(process.env.MINIO_PORT) || 9000
	const minioBucket = process.env.MINIO_BUCKET_NAME?.trim() || 'barsam'
	const defaultMinioPublicUrl = `http://localhost:${minioPort}/${minioBucket}`

	return {
		PORT: port,
		NODE_ENV: process.env.NODE_ENV!.trim(),
		MONGO_URI: process.env.MONGO_URI!.trim(),
		REDIS_URI: process.env.REDIS_URI!.trim(),
		SESSION_SECRET: process.env.SESSION_SECRET!.trim(),
		SESSION_NAME: process.env.SESSION_NAME?.trim() || 'barsam_sid',
		LOG_LEVEL: process.env.LOG_LEVEL?.trim() || 'info',
		MINIO_ENDPOINT: process.env.MINIO_ENDPOINT?.trim() || 'localhost',
		MINIO_PORT: minioPort,
		MINIO_USE_SSL: process.env.MINIO_USE_SSL === 'true',
		MINIO_ACCESS_KEY: process.env.MINIO_ACCESS_KEY!.trim(),
		MINIO_SECRET_KEY: process.env.MINIO_SECRET_KEY!.trim(),
		MINIO_BUCKET_NAME: minioBucket,
		MINIO_PUBLIC_URL: (
			process.env.MINIO_PUBLIC_URL?.trim() || defaultMinioPublicUrl
		).replace(/\/+$/, ''),
		MEDIA_MAX_FILE_SIZE_MB:
			Number(process.env.MEDIA_MAX_FILE_SIZE_MB) || 10,
		SMS_PROVIDER: process.env.SMS_PROVIDER!.trim(),
		SMS_URL: (process.env.SMS_URL || 'https://api.sms.ir')
			.trim()
			.replace(/\/+$/, ''),
		SMS_IR_API_KEY: (
			process.env.SMS_IR_API_KEY ||
			process.env.SMS_API_KEY ||
			'mock_key_for_dev'
		).trim(),
		SMS_OTP_TEMPLATE_ID: smsOtpTemplateId,
		SMS_OTP_PARAM_NAME: process.env.SMS_OTP_PARAM_NAME!.trim(),
		ADMIN_DEFAULT_PHONE: process.env.ADMIN_DEFAULT_PHONE!.trim(),
		ADMIN_DEFAULT_PASSWORD: process.env.ADMIN_DEFAULT_PASSWORD!.trim(),
		ADMIN_DEFAULT_NAME: process.env.ADMIN_DEFAULT_NAME!.trim(),
		ADMIN_DEFAULT_EMAIL: process.env.ADMIN_DEFAULT_EMAIL!.trim(),
		APP_DAILY_LIMIT_PER_PHONE:
			Number(process.env.APP_DAILY_LIMIT_PER_PHONE) || 3,
		APP_DAILY_LIMIT_PER_IP:
			Number(process.env.APP_DAILY_LIMIT_PER_IP) || 10,
		CONTACT_DAILY_LIMIT_PER_IP:
			Number(process.env.CONTACT_DAILY_LIMIT_PER_IP) || 5,
		CONTACT_DAILY_LIMIT_PER_PHONE:
			Number(process.env.CONTACT_DAILY_LIMIT_PER_PHONE) || 3,
		SMS_APP_CONFIRM_TEMPLATE_ID:
			Number(process.env.SMS_APP_CONFIRM_TEMPLATE_ID) || 100001,
		SMS_CONTACT_CONFIRM_TEMPLATE_ID:
			Number(process.env.SMS_CONTACT_CONFIRM_TEMPLATE_ID) || 100002,
	}
}

export const env: AppEnv = validateEnv()
