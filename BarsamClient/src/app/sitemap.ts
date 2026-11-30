import { MetadataRoute } from 'next'

interface SitemapItem {
	slug: string
	updatedAt?: string
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
	const appUrl = (process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000').replace(/\/+$/, '')

	// Static Core Routes
	const staticRoutes: MetadataRoute.Sitemap = [
		{
			url: appUrl,
			lastModified: new Date(),
			changeFrequency: 'daily',
			priority: 1.0,
		},
		{
			url: `${appUrl}/plans`,
			lastModified: new Date(),
			changeFrequency: 'daily',
			priority: 0.9,
		},
		// Temporarily commented out tracking page per user request
		// {
		// 	url: `${appUrl}/tracking`,
		// 	lastModified: new Date(),
		// 	changeFrequency: 'daily',
		// 	priority: 0.9,
		// },
		{
			url: `${appUrl}/articles`,
			lastModified: new Date(),
			changeFrequency: 'daily',
			priority: 0.8,
		},
		{
			url: `${appUrl}/announcements`,
			lastModified: new Date(),
			changeFrequency: 'daily',
			priority: 0.8,
		},
		{
			url: `${appUrl}/about`,
			lastModified: new Date(),
			changeFrequency: 'monthly',
			priority: 0.5,
		},
		{
			url: `${appUrl}/contact`,
			lastModified: new Date(),
			changeFrequency: 'monthly',
			priority: 0.5,
		},
	]

	// Dynamic Articles (if available)
	let dynamicRoutes: MetadataRoute.Sitemap = []

	try {
		const backendUrl = process.env.INTERNAL_BACKEND_URL
		if (backendUrl) {
			const res = await fetch(`${backendUrl}/articles?limit=100`, {
				next: { revalidate: 3600 },
			})

			if (res.ok) {
				const body = await res.json()
				const articles = (body?.data || []) as SitemapItem[]

				const articleRoutes: MetadataRoute.Sitemap = articles
					.filter((a) => Boolean(a.slug))
					.map((art) => ({
						url: `${appUrl}/articles/${art.slug}`,
						lastModified: art.updatedAt ? new Date(art.updatedAt) : new Date(),
						changeFrequency: 'weekly',
						priority: 0.8,
					}))

				dynamicRoutes = [...articleRoutes]
			}
		}
	} catch {
		dynamicRoutes = []
	}

	return [...staticRoutes, ...dynamicRoutes]
}
