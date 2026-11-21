import { serverFetch } from '@/lib/api-client'
import { constructMetadata } from '@/lib/seo'
import { JsonLd } from '@/components/common/JsonLd'
import { formatJalaliDate } from '@/lib/utils'
import { AnnouncementTimelineItem } from '@/components/modules/announcements/AnnouncementTimelineItem'
import { ClientPagination } from '@/components/ui/pagination'

export const metadata = constructMetadata({
	title: 'اطلاعیه‌ها و اخبار رسمی واسپاری و تسهیلات برسام',
	description:
		'اطلاعیه‌های رسمی پیرامون زمان‌بندی ثبت‌نام، بخشنامه‌های جدید، شرایط تغییر تعرفه‌ها و اخبار مهم شرکت برسام بازرگان ایرانیان.',
	canonicalUrl: `${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/announcements`,
})

interface PageProps {
	searchParams?: Promise<{
		page?: string
	}>
}

interface AnnouncementListResponse {
	announcements: any[]
	total: number
	totalPages: number
	page: number
}

export default async function AnnouncementsPage({ searchParams }: PageProps) {
	const params = searchParams ? await searchParams : {}
	const page = parseInt(params.page || '1', 10)
	const limit = 8

	const { data, meta } = await serverFetch<AnnouncementListResponse | any[]>(
		`/announcements?page=${page}&limit=${limit}`,
	)

	const announcements: any[] = Array.isArray(data)
		? data
		: data?.announcements || []
	const totalPages: number =
		(meta?.totalPages as number) ||
		(Array.isArray(data) ? 1 : data?.totalPages || 1)

	const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'

	const announcementsSchema = (announcements || []).map((ann) => ({
		'@context': 'https://schema.org',
		'@type': 'NewsArticle',
		headline: ann.title,
		description: ann.summary || ann.content?.slice(0, 150),
		datePublished: ann.publishedAt || ann.createdAt,
		publisher: {
			'@type': 'Organization',
			name: 'برسام بازرگان ایرانیان',
			url: appUrl,
		},
	}))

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
				name: 'اطلاعیه‌ها',
				item: `${appUrl}/announcements`,
			},
		],
	}

	return (
		<div className="w-full max-w-[1120px] mx-auto px-4 sm:px-6 pt-8 sm:pt-12 md:pt-14 pb-6 sm:pb-8 md:pb-10">
			<JsonLd data={[...announcementsSchema, breadcrumbSchema]} />

			<header className="text-center max-w-2xl mx-auto mb-8 sm:mb-10 px-2">
				<div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-semibold gold-shine-badge shadow-xs mb-4">
					<span className="w-1.5 h-1.5 rounded-full bg-secondary shadow-[0_0_6px_rgba(212,175,55,0.7)]"></span>
					<span>اخبار رسمی و بخشنامه‌ها</span>
				</div>
				<h1 className="text-2xl sm:text-3xl md:text-4xl font-extrabold text-primary mb-3 leading-tight break-words">
					اطلاعیه‌ها و <span className="gold-gradient-text">اخبار رسمی برسام</span>
				</h1>
				<p className="text-text-muted text-xs sm:text-sm md:text-base leading-relaxed break-words">
					مهم‌ترین اعلانات در خصوص زمان‌بندی ثبت‌نام طرح‌ها، شرایط تخصیص و ضوابط اداری را
					اینجا دنبال کنید.
				</p>
			</header>

			<div className="max-w-3xl mx-auto space-y-6 sm:space-y-8 w-full">
				{announcements && announcements.length > 0 ? (
					announcements.map((ann: any, index: number) => (
						<AnnouncementTimelineItem
							key={ann._id}
							announcement={ann}
							isFirst={index === 0}
							isLast={index === announcements.length - 1}
						/>
					))
				) : (
					<div className="glass-crystal rounded-3xl p-8 sm:p-12 text-center text-text-muted">
						در حال حاضر اطلاعیه جدیدی منتشر نشده است.
					</div>
				)}
			</div>

			<ClientPagination currentPage={page} totalPages={totalPages} />
		</div>
	)
}
