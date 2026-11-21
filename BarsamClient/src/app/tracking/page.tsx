import { notFound } from 'next/navigation'

// Temporarily disabled tracking page per user request.
// The original code is preserved below for easy reactivation.

/*
import { constructMetadata } from '@/lib/seo'
import { JsonLd } from '@/components/common/JsonLd'
import { TrackingSearchBox } from '@/components/modules/tracking/TrackingSearchBox'

export const metadata = constructMetadata({
	title: 'پیگیری وضعیت درخواست تسهیلات',
	description:
		'استعلام آنلاین و لحظه‌ای وضعیت پرونده تسهیلات مالی و لیزینگ خودرو در شرکت برسام بازرگان ایرانیان با کد رهگیری یکتا.',
	canonicalUrl: `${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/tracking`,
})

export default function TrackingPage() {
	const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'

	const breadcrumbSchema = {
		'@context': 'https://schema.org',
		'@type': 'BreadcrumbList',
		itemListElement: [
			{
				'@type': 'ListItem',
				position: 1,
				name: 'صفحه اصلی',
				item: appUrl,
			},
			{
				'@type': 'ListItem',
				position: 2,
				name: 'پیگیری پرونده',
				item: `${appUrl}/tracking`,
			},
		],
	}

	return (
		<div className="w-full max-w-[1120px] mx-auto px-4 sm:px-6 pt-8 sm:pt-12 md:pt-14 pb-6 sm:pb-8 md:pb-10">
			<JsonLd data={breadcrumbSchema} />

			<header className="text-center max-w-xl mx-auto mb-10">
				<h1 className="text-3xl sm:text-4xl font-extrabold text-primary mb-3">
					پیگیری وضعیت درخواست تسهیلات
				</h1>
				<p className="text-text-muted text-sm sm:text-base leading-relaxed">
					کد رهگیری دریافتی (مثال: BRS-1405-XXXXX) را وارد نمایید تا آخرین وضعیت بررسی
					پرونده خود را به صورت شفاف مشاهده کنید.
				</p>
			</header>

			<TrackingSearchBox />
		</div>
	)
}
*/

export default function TrackingPage() {
	notFound()
}
