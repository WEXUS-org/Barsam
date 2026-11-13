import { MetadataRoute } from 'next'

interface SitemapItem {
	slug: string
	updatedAt?: string
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
	const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'https://barsamco.ir'

	// 1. Static Core Routes
	const staticRoutes: MetadataRoute.Sitemap = [
		{
			url: appUrl,
			lastModified: new Date(),
			changeFrequency: 'daily',
			priority: 1.0,
		},
		{
			url: `${appUrl}/facility-plans`,
			lastModified: new Date(),
			changeFrequency: 'weekly',
			priority: 0.9,
		},
		{
			url: `${appUrl}/loan-application`,
			lastModified: new Date(),
			changeFrequency: 'daily',
			priority: 0.9,
		},
		{
			url: `${appUrl}/articles`,
			lastModified: new Date(),
			changeFrequency: 'daily',
			priority: 0.8,
		},
		{
			url: `${appUrl}/contact-us`,
			lastModified: new Date(),
			changeFrequency: 'monthly',
			priority: 0.5,
		},
		{
			url: `${appUrl}/about-us`,
			lastModified: new Date(),
			changeFrequency: 'monthly',
			priority: 0.5,
		},
	]

	// 2. Dynamic Articles and Facility Plans
	let dynamicRoutes: MetadataRoute.Sitemap = []

	try {
		const backendUrl = process.env.INTERNAL_BACKEND_URL
		if (backendUrl) {
			const res = await fetch(`${backendUrl}/public/sitemap-catalog`, {
				next: { revalidate: 3600 },
			})

			if (res.ok) {
				const { data } = await res.json()
				const plans = (data?.plans || []) as SitemapItem[]
				const articles = (data?.articles || []) as SitemapItem[]

				const planRoutes: MetadataRoute.Sitemap = plans.map((plan) => ({
					url: `${appUrl}/facility-plans/${plan.slug}`,
					lastModified: plan.updatedAt ? new Date(plan.updatedAt) : new Date(),
					changeFrequency: 'weekly',
					priority: 0.8,
				}))

				const articleRoutes: MetadataRoute.Sitemap = articles.map((article) => ({
					url: `${appUrl}/articles/${article.slug}`,
					lastModified: article.updatedAt ? new Date(article.updatedAt) : new Date(),
					changeFrequency: 'weekly',
					priority: 0.8,
				}))

				dynamicRoutes = [...planRoutes, ...articleRoutes]
			}
		}
	} catch {
		// Fallback gracefully during build time or server unavailability
		dynamicRoutes = []
	}

	return [...staticRoutes, ...dynamicRoutes]
}
