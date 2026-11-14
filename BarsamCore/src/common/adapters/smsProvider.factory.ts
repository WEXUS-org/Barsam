import { ISmsProviderAdapter } from './smsProvider.interface'
import { smsIrAdapter } from './smsIr.adapter'
import { CustomError } from '../exceptions/customError'

export class SmsProviderFactory {
	private static providers: Map<string, ISmsProviderAdapter> = new Map([
		['SMS_IR', smsIrAdapter],
		['SMSIR', smsIrAdapter],
	])

	public static registerProvider(
		providerName: string,
		adapter: ISmsProviderAdapter,
	): void {
		this.providers.set(providerName.toUpperCase(), adapter)
	}

	public static getSupportedProviders(): string[] {
		return Array.from(this.providers.keys())
	}

	public static isSupportedProvider(provider: string): boolean {
		return this.providers.has(provider.trim().toUpperCase())
	}

	public static getProvider(provider: string): ISmsProviderAdapter {
		const normalizedProvider = provider.trim().toUpperCase()
		const adapter = this.providers.get(normalizedProvider)

		if (!adapter) {
			const availableProviders = this.getSupportedProviders().join(', ')
			throw new CustomError(
				400,
				`Unsupported SMS provider '${provider}'. Supported providers are: ${availableProviders}.`,
			)
		}

		return adapter
	}
}
