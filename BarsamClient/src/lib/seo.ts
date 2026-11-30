import { Metadata } from 'next'

interface MetadataOptions {
	title?: string
	absoluteTitle?: string
	description?: string
	image?: string
	canonicalUrl?: string
	keywords?: string[]
	noIndex?: boolean
}

const DEFAULT_BRAND_NAME = process.env.NEXT_PUBLIC_APP_NAME || 'برسام بازرگان ایرانیان'
const DEFAULT_DESCRIPTION =
	'دریافت تسهیلات مالی و لیزینگ خودرو، شفاف و بدون پیچیدگی. ثبت درخواست آنلاین تسهیلات و پیگیری مستقیم توسط کارشناسان برسام.'

/**
 * Centralized SEO & Metadata helper for Next.js 15 App Router.
 * Formats localized Persian page titles, handles canonical links,
 * social OpenGraph/Twitter cards (fa_IR), and robots indexing directives.
 */
export function constructMetadata({
	title,
	absoluteTitle,
	description = DEFAULT_DESCRIPTION,
	image = '/og-image.png',
	canonicalUrl,
	keywords = [],
	noIndex = process.env.IS_ADMIN === 'true',
}: MetadataOptions = {}): Metadata {
	const appUrl = (process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000').replace(/\/+$/, '')
	const formattedTitle =
		absoluteTitle || (title ? `${title} | ${DEFAULT_BRAND_NAME}` : DEFAULT_BRAND_NAME)

	return {
		title: absoluteTitle
			? { absolute: absoluteTitle }
			: {
					default: formattedTitle,
					template: `%s | ${DEFAULT_BRAND_NAME}`,
				},
		description,
		keywords: [
			'برسام بازرگان',
			'برسام بازرگان ایرانیان',
			'شرکت برسام بازرگان ایرانیان',
			'لیزینگ خودرو',
			'تسهیلات مالی',
			'سرمایه در گردش',
			'ثبت درخواست تسهیلات',
			'خرید اقساطی خودرو',
			DEFAULT_BRAND_NAME,
			...keywords,
		],
		metadataBase: new URL(appUrl),
		alternates: {
			canonical: canonicalUrl || appUrl,
		},
		openGraph: noIndex
			? undefined
			: {
					title: formattedTitle,
					description,
					url: canonicalUrl || appUrl,
					siteName: DEFAULT_BRAND_NAME,
					images: [{ url: image, width: 1200, height: 630, alt: formattedTitle }],
					locale: 'fa_IR',
					type: 'website',
				},
		twitter: noIndex
			? undefined
			: {
					card: 'summary_large_image',
					title: formattedTitle,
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
						'max-image-preview': 'large',
						'max-snippet': -1,
					},
				},
	}
}
