import { MetadataRoute } from 'next'

export default function robots(): MetadataRoute.Robots {
	const isAdmin = process.env.IS_ADMIN === 'true'
	const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'https://domain.com'

	if (isAdmin) {
		return {
			rules: {
				userAgent: '*',
				disallow: '/',
			},
		}
	}

	return {
		rules: {
			userAgent: '*',
			allow: '/',
			disallow: [
				'/admin',
				'/admin/',
				'/auth',
				'/auth/',
				'/api/',
				'/_next/',
				'/private/',
			],
		},
		sitemap: `${appUrl}/sitemap.xml`,
	}
}
