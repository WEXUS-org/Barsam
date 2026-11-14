import { Request } from 'express'
import { UAParser } from 'ua-parser-js'
import { IUser } from '../../modules/users/user.model'

export const extractClientIp = (req: Request): string => {
	const forwarded = req.headers['x-forwarded-for']
	if (typeof forwarded === 'string') {
		return forwarded.split(',')[0].trim()
	}
	if (Array.isArray(forwarded) && forwarded.length > 0) {
		return forwarded[0].trim()
	}
	return req.ip || req.socket?.remoteAddress || '127.0.0.1'
}

export const extractClientUserAgent = (req: Request): string => {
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

	return userAgent
}

export const parseDeviceMetadata = (
	userAgentHeader?: string,
): { browser?: string; os?: string; device?: string } => {
	const ua = (userAgentHeader || '').trim()

	if (!ua || ua === 'Unknown' || ua === 'node' || ua.startsWith('axios')) {
		return {
			browser: 'Unknown Browser',
			os: 'Unknown OS',
			device: 'Desktop',
		}
	}

	const parser = new UAParser(ua)
	const browser = parser.getBrowser()
	const os = parser.getOS()
	const device = parser.getDevice()

	let browserName = browser.name
		? `${browser.name}${browser.version ? ' ' + browser.version : ''}`
		: ''

	let osName = os.name
		? `${os.name}${os.version ? ' ' + os.version : ''}`
		: ''

	let deviceType = device.type || device.vendor || device.model || ''

	// Heuristic fallbacks when UAParser returns empty on specialized or proxy user-agents
	if (!browserName) {
		if (ua.includes('Edg/')) {
			browserName = 'Edge'
		} else if (ua.includes('Chrome/')) {
			browserName = 'Chrome'
		} else if (ua.includes('Firefox/')) {
			browserName = 'Firefox'
		} else if (ua.includes('Safari/') && !ua.includes('Chrome/')) {
			browserName = 'Safari'
		} else if (ua.includes('Opera') || ua.includes('OPR/')) {
			browserName = 'Opera'
		} else if (ua.includes('Postman')) {
			browserName = 'Postman'
		} else if (ua.includes('curl')) {
			browserName = 'cURL'
		} else {
			const candidate = ua.split('/')[0].slice(0, 30).trim()
			if (
				candidate &&
				candidate.toLowerCase() !== 'node' &&
				!candidate.toLowerCase().startsWith('axios')
			) {
				browserName = candidate
			} else {
				browserName = 'Unknown Browser'
			}
		}
	}

	if (!osName) {
		if (ua.includes('Windows')) {
			osName = 'Windows'
		} else if (ua.includes('Android')) {
			osName = 'Android'
		} else if (
			ua.includes('iPhone') ||
			ua.includes('iPad') ||
			ua.includes('iOS')
		) {
			osName = 'iOS'
		} else if (ua.includes('Macintosh') || ua.includes('Mac OS')) {
			osName = 'macOS'
		} else if (ua.includes('Linux') || ua.includes('X11')) {
			osName = 'Linux'
		} else {
			osName = 'Unknown OS'
		}
	}

	if (!deviceType) {
		if (
			ua.includes('Mobile') ||
			ua.includes('iPhone') ||
			ua.includes('Android')
		) {
			deviceType = 'Mobile'
		} else if (ua.includes('iPad') || ua.includes('Tablet')) {
			deviceType = 'Tablet'
		} else {
			deviceType = 'Desktop'
		}
	}

	return {
		browser: browserName,
		os: osName,
		device: deviceType,
	}
}

export const populateSession = (req: Request, user: IUser): void => {
	const clientIp = extractClientIp(req)
	const userAgent = extractClientUserAgent(req)
	const deviceInfo = parseDeviceMetadata(userAgent)

	req.session.userId = user._id.toString()
	req.session.role = user.role
	req.session.ip = clientIp
	req.session.userAgent = userAgent
	req.session.deviceInfo = deviceInfo
	req.session.createdAt = Date.now()
}
