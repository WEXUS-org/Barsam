import { MetadataRoute } from 'next'

export default function robots(): MetadataRoute.Robots {
	const isAdmin = process.env.IS_ADMIN !== 'false'

	if (isAdmin) {
		return {
			rules: {
				userAgent: '*',
				disallow: '/',
			},
		}
	}

	const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'https://domain.com'

	return {
		rules: {
			userAgent: '*',
			allow: '/',
			disallow: ['/api/', '/_next/', '/private/'],
		},
		sitemap: `${appUrl}/sitemap.xml`,
	}
}
