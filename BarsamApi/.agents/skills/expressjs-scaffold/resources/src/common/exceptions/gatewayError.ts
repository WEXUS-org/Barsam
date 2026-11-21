import { CustomError } from './customError'

export interface GatewayErrorOptions {
	statusCode?: number
	rawResponse?: unknown
	gatewayPayload?: unknown
}

export class GatewayError extends CustomError {
	public readonly rawResponse?: unknown
	public readonly gatewayPayload?: unknown

	constructor(message: string, options: GatewayErrorOptions = {}) {
		super(options.statusCode || 502, message)
		this.name = 'GatewayError'
		this.rawResponse = options.rawResponse
		this.gatewayPayload = options.gatewayPayload

		Object.setPrototypeOf(this, new.target.prototype)
	}
}
