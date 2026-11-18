import { serverFetch } from '@/lib/api-client'
import { constructMetadata } from '@/lib/seo'
import { JsonLd } from '@/components/common/JsonLd'
import { formatJalaliDate } from '@/lib/utils'
import { Bell, Pin, Calendar } from 'lucide-react'

export const metadata = constructMetadata({
	title: 'اطلاعیه‌ها و اخبار رسمی واسپاری و تسهیلات برسام',
	description:
		'اطلاعیه‌های رسمی پیرامون زمان‌بندی ثبت‌نام، بخشنامه‌های جدید، شرایط تغییر تعرفه‌ها و اخبار مهم شرکت برسام بازرگان ایرانیان.',
	canonicalUrl: `${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/announcements`,
})

export default async function AnnouncementsPage() {
	const { data: announcements } = await serverFetch<any[]>('/announcements')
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
		<div className="w-full max-w-[1120px] mx-auto px-4 sm:px-6 py-8 sm:py-12 md:py-16">
			<JsonLd data={[...announcementsSchema, breadcrumbSchema]} />

			<header className="text-center max-w-2xl mx-auto mb-8 sm:mb-10 px-2">
				<h1 className="text-2xl sm:text-3xl md:text-4xl font-extrabold text-primary mb-3 leading-tight break-words">
					اطلاعیه‌ها و اخبار رسمی برسام
				</h1>
				<p className="text-text-muted text-xs sm:text-sm md:text-base leading-relaxed break-words">
					مهم‌ترین اعلانات در خصوص زمان‌بندی ثبت‌نام طرح‌ها، شرایط تخصیص و ضوابط اداری را
					اینجا دنبال کنید.
				</p>
			</header>

			<div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8 w-full max-w-full">
				{announcements && announcements.length > 0 ? (
					announcements.map((ann: any) => (
						<article
							key={ann._id}
							className="bg-surface rounded-3xl p-6 sm:p-8 md:p-9 shadow-[0_10px_30px_-10px_rgba(11,19,43,0.05)] hover:shadow-xl border border-outline-variant/60 hover:border-outline-variant transition-all duration-300 flex flex-col justify-between h-full"
						>
							<div className="space-y-4">
								<div className="flex items-center justify-between gap-3 text-xs sm:text-sm">
									<div className="flex items-center gap-2">
										{ann.isPinned && (
											<span className="inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-0.5 rounded-full bg-secondary-container text-secondary">
												<Pin className="w-3 h-3" />
												مهم و فوری
											</span>
										)}
										<span className="flex items-center gap-1 text-xs text-text-muted">
											<Calendar className="w-3.5 h-3.5 text-secondary" />
											<span>
												{formatJalaliDate(
													ann.publishedAt || ann.createdAt || new Date(),
												)}
											</span>
										</span>
									</div>
									{ann.announcementNumber ? (
										<span className="text-[11px] font-mono text-text-muted bg-canvas px-2.5 py-1 rounded-md border border-outline-variant/60">
											{ann.announcementNumber}
										</span>
									) : (
										<Bell className="w-4 h-4 text-text-muted" />
									)}
								</div>

								<div className="space-y-2">
									<h3 className="text-xl sm:text-2xl font-bold leading-snug break-words text-[#0B132B]">
										{ann.title}
									</h3>
									<p className="text-xs sm:text-sm text-text-muted leading-relaxed break-words">
										{ann.summary || ann.content}
									</p>
								</div>
							</div>
						</article>
					))
				) : (
					<div className="col-span-full bg-surface rounded-2xl sm:rounded-3xl p-6 sm:p-12 text-center text-text-muted border border-outline-variant/60 break-words text-sm sm:text-base">
						در حال حاضر اطلاعیه جدیدی منتشر نشده است.
					</div>
				)}
			</div>
		</div>
	)
}
