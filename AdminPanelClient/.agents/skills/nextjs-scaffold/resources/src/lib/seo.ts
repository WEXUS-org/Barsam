import { Metadata } from 'next'

interface MetadataOptions {
	title?: string
	description?: string
	image?: string
	canonicalUrl?: string
	noIndex?: boolean
}

export function constructMetadata({
	title = 'Admin Operations Console',
	description = 'Internal Operations and Management Platform',
	image = '/og-image.png',
	canonicalUrl,
	noIndex = process.env.IS_ADMIN !== 'false',
}: MetadataOptions = {}): Metadata {
	const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'

	return {
		title: {
			default: title,
			template: '%s | Core Platform',
		},
		description,
		metadataBase: new URL(appUrl),
		...(canonicalUrl && {
			alternates: {
				canonical: canonicalUrl,
			},
		}),
		openGraph: noIndex
			? undefined
			: {
					title,
					description,
					url: canonicalUrl || appUrl,
					siteName: process.env.NEXT_PUBLIC_APP_NAME || 'Platform',
					images: [{ url: image }],
					locale: 'en_US',
					type: 'website',
				},
		twitter: noIndex
			? undefined
			: {
					card: 'summary_large_image',
					title,
					description,
					images: [image],
				},
		robots: noIndex
			? {
					index: false,
					follow: false,
					noarchive: true,
					nocache: true,
					googleBot: {
						index: false,
						follow: false,
						noarchive: true,
					},
				}
			: {
					index: true,
					follow: true,
					googleBot: {
						index: true,
						follow: true,
					},
				},
	}
}
