import { Request } from 'express'

export interface ClientContext {
	ip: string
	userAgent: string
	cookie?: string
}

export const extractClientContext = (req: Request): ClientContext => {
	const forwarded = req.headers['x-forwarded-for']
	const ip =
		typeof forwarded === 'string'
			? forwarded.split(',')[0].trim()
			: Array.isArray(forwarded)
				? forwarded[0].trim()
				: req.ip || req.socket?.remoteAddress || '127.0.0.1'

	const bodyUa =
		typeof req.body?.clientUserAgent === 'string'
			? req.body.clientUserAgent.trim()
			: ''
	const headerClientUa =
		(req.headers['x-client-user-agent'] as string) ||
		(req.headers['x-user-agent'] as string) ||
		(req.headers['x-original-user-agent'] as string) ||
		''
	const rawUa = (req.headers['user-agent'] as string) || ''
	const isNodeOrAxios =
		!rawUa ||
		rawUa === 'node' ||
		rawUa.startsWith('axios') ||
		rawUa.startsWith('node-fetch')

	const userAgent =
		bodyUa ||
		headerClientUa ||
		(!isNodeOrAxios ? rawUa : '') ||
		rawUa ||
		'Unknown'

	const cookie = req.headers.cookie

	return {
		ip,
		userAgent,
		cookie,
	}
}
