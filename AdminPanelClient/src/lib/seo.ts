import { Metadata } from 'next'

interface MetadataOptions {
	title?: string
	description?: string
	image?: string
	canonicalUrl?: string
	noIndex?: boolean
}

export function constructMetadata({
	title = 'Barsam Admin Console',
	description = 'Barsam administrative management console',
	image = '/og-image.png',
	canonicalUrl,
	noIndex = true,
}: MetadataOptions = {}): Metadata {
	const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3001'

	return {
		title: {
			default: title,
			template: '%s | Barsam Admin',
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
					siteName:
						process.env.NEXT_PUBLIC_APP_NAME ||
						'Barsam Admin Console',
					images: [{ url: image }],
					locale: 'fa_IR',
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
		icons: {
			icon: '/logo.jpg',
			shortcut: '/logo.jpg',
			apple: '/logo.jpg',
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
