import https from 'https'
import axios, { AxiosInstance } from 'axios'
import { env } from '../config/env'
import {
	ISmsParameter,
	ISmsProviderAdapter,
	ISmsSendResponse,
} from './smsProvider.interface'
import { GatewayError } from '../exceptions/gatewayError'
import { logger } from '../tools/logger'

export class SmsIrAdapter implements ISmsProviderAdapter {
	public readonly providerName = 'SMS_IR'
	private readonly client: AxiosInstance

	constructor() {
		const httpsAgent = new https.Agent({
			keepAlive: true,
			maxSockets: 100,
			maxFreeSockets: 10,
			timeout: 60000,
		})

		this.client = axios.create({
			baseURL: env.SMS_URL || 'https://api.sms.ir',
			timeout: 7000,
			proxy: false,
			httpsAgent,
			headers: {
				'x-api-key': env.SMS_IR_API_KEY,
				'Content-Type': 'application/json',
				Accept: 'application/json',
			},
		})
	}

	/**
	 * Translates E.164 formatted phone number (+989XXXXXXXXX) into the local format (09XXXXXXXXX) expected by SMS.ir.
	 */
	public formatPhoneForProvider(phone: string): string {
		const trimmed = phone.trim()
		if (trimmed.startsWith('+98')) {
			return '0' + trimmed.slice(3)
		}
		if (trimmed.startsWith('98') && trimmed.length === 12) {
			return '0' + trimmed.slice(2)
		}
		if (trimmed.startsWith('09')) {
			return trimmed
		}
		return trimmed
	}

	async sendVerifyOtp(
		mobile: string,
		templateId: number,
		parameters: Array<ISmsParameter>,
	): Promise<ISmsSendResponse> {
		const formattedMobile = this.formatPhoneForProvider(mobile)

		const payload = {
			mobile: formattedMobile,
			templateId,
			parameters,
		}

		// Development mock when using mock key
		if (
			env.NODE_ENV === 'development' &&
			(env.SMS_IR_API_KEY === 'mock_key_for_dev' || !env.SMS_IR_API_KEY)
		) {
			logger.info(
				`[DEV MODE MOCK SMS.ir] Dispatched verify OTP to ${formattedMobile} with template ${templateId}`,
				'SmsIrAdapter',
				{ mobile: formattedMobile, templateId, parameters },
			)
			return {
				status: 1,
				message:
					'Mock SMS dispatched successfully in development mode.',
				data: { mock: true, timestamp: Date.now() },
			}
		}

		try {
			const response = await this.client.post<ISmsSendResponse>(
				'/v1/send/verify',
				payload,
			)

			return response.data
		} catch (error) {
			const sanitizedPayload = {
				...payload,
				parameters: parameters.map((p) => ({
					name: p.name,
					value: '***',
				})),
			}

			if (axios.isAxiosError(error)) {
				const statusCode = error.response?.status || 502
				const responseData = error.response?.data
				const gatewayMessage =
					(responseData as { message?: string })?.message ||
					error.message ||
					'Failed to communicate with SMS.ir gateway.'

				throw new GatewayError(
					`[SMS.ir Gateway Error] Status: ${statusCode}, Message: ${gatewayMessage}`,
					{
						statusCode,
						rawResponse: responseData,
						gatewayPayload: sanitizedPayload,
					},
				)
			}

			throw new GatewayError(
				error instanceof Error
					? error.message
					: 'Unknown error during SMS.ir dispatch.',
				{
					statusCode: 502,
					gatewayPayload: sanitizedPayload,
				},
			)
		}
	}
}

export const smsIrAdapter = new SmsIrAdapter()
