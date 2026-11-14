export interface ISmsParameter {
	name: string
	value: string
}

export interface ISmsSendResponse {
	status: number
	message: string
	data?: unknown
	[key: string]: unknown
}

export interface ISmsProviderAdapter {
	readonly providerName: string
	sendVerifyOtp(
		mobile: string,
		templateId: number,
		parameters: ISmsParameter[],
	): Promise<ISmsSendResponse>
}
