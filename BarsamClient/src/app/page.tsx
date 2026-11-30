import Link from 'next/link'
import { serverFetch } from '@/lib/api-client'
import { constructMetadata } from '@/lib/seo'
import { JsonLd } from '@/components/common/JsonLd'
import { PlanCard } from '@/components/modules/plans/PlanCard'
import { AnnouncementCard } from '@/components/modules/announcements/AnnouncementCard'
import { ArticleCard } from '@/components/modules/articles/ArticleCard'
import { HeroSlider } from '@/components/modules/home/HeroSlider'
import { OFFICIAL_SOCIAL_NETWORKS } from '@/components/common/SocialIcons'
import { IBanner } from '@/types/api'
import { ShieldCheck, Zap, Headphones, ArrowLeft } from 'lucide-react'

export const metadata = constructMetadata({
	absoluteTitle: 'شرکت برسام بازرگان ایرانیان | تسهیلات مالی و لیزینگ خودرو',
	description:
		'شرکت برسام بازرگان ایرانیان؛ ارائه دهنده تسهیلات مالی و لیزینگ انواع خودرو صفر و کارکرده، ثبت آنلاین درخواست و پیگیری مستقیم پرونده توسط کارشناسان برسام.',
})

export default async function HomePage() {
	const [
		{ data: plans },
		{ data: announcementsData },
		{ data: articles },
		{ data: banners },
	] = await Promise.all([
		serverFetch<any[]>('/plans?isActive=true&limit=3'),
		serverFetch<any[]>('/announcements?limit=3'),
		serverFetch<any[]>('/articles?limit=3'),
		serverFetch<IBanner[]>('/banners'),
	])

	const announcementList = Array.isArray(announcementsData)
		? announcementsData
		: (announcementsData as any)?.announcements || []

	const appUrl = (process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000').replace(/\/+$/, '')

	const schemaData = [
		{
			'@context': 'https://schema.org',
			'@type': 'Organization',
			name: 'شرکت برسام بازرگان ایرانیان',
			alternateName: ['برسام بازرگان', 'برسام بازرگان ایرانیان', 'برسام'],
			description:
				'ارائه دهنده خدمات تسهیلات مالی و لیزینگ انواع خودروهای سواری، کار و تجاری با شفافیت کامل و فرآیند آنلاین.',
			url: appUrl,
			logo: `${appUrl}/logo.jpg`,
			sameAs: OFFICIAL_SOCIAL_NETWORKS.map((social) => social.url),
			address: {
				'@type': 'PostalAddress',
				streetAddress: 'فاز ۲، بلوار ولایت، خیابان گل میخک، پلاک ۱',
				addressLocality: 'اندیشه',
				addressRegion: 'تهران',
				addressCountry: 'IR',
			},
			contactPoint: {
				'@type': 'ContactPoint',
				telephone: '+98-21-91098183',
				contactType: 'customer service',
				areaServed: 'IR',
				availableLanguage: 'Persian',
			},
		},
		{
			'@context': 'https://schema.org',
			'@type': 'WebSite',
			name: 'شرکت برسام بازرگان ایرانیان',
			alternateName: ['برسام بازرگان', 'برسام'],
			url: appUrl,
		},
	]

	return (
		<>
			<JsonLd data={schemaData} />

			{/* SECTION 1: HERO SLIDER SECTION */}
			<section className="pt-2 sm:pt-4 md:pt-6 pb-2 sm:pb-4 max-w-[1240px] mx-auto px-4 sm:px-6 w-full">
				<HeroSlider banners={banners || []} />

				{/* 3 Trust Strip Highlights */}
				<div className="mt-8 max-w-4xl mx-auto glass-crystal rounded-3xl p-6 grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x md:divide-x-reverse divide-slate-100 text-center">
					<div className="py-3 md:py-0 md:px-4 flex items-center justify-center gap-2 font-medium text-sm text-primary">
						<ShieldCheck className="w-5 h-5 text-secondary shrink-0" />
						<span>فرآیند کاملاً شفاف و قانون‌مند</span>
					</div>
					<div className="py-3 md:py-0 md:px-4 flex items-center justify-center gap-2 font-medium text-sm text-primary">
						<Zap className="w-5 h-5 text-secondary shrink-0" />
						<span>ثبت درخواست در کمتر از ۲ دقیقه</span>
					</div>
					<div className="py-3 md:py-0 md:px-4 flex items-center justify-center gap-2 font-medium text-sm text-primary">
						<Headphones className="w-5 h-5 text-secondary shrink-0" />
						<span>پشتیبانی و پیگیری مستقیم کارشناسان</span>
					</div>
				</div>
			</section>

			{/* SECTION 2: ACTIVE SCHEMES */}
			<section className="pt-4 sm:pt-6 pb-12 md:pb-16 max-w-[1240px] mx-auto px-4 sm:px-6 w-full">
				<div className="flex items-center justify-between mb-8">
					<div>
						<h2 className="text-2xl font-bold text-primary">طرح‌های تسهیلاتی فعال</h2>
						<p className="text-sm text-text-muted mt-1">
							تسهیلات متنوع متناسب با بودجه و نیاز شما
						</p>
					</div>
					<Link
						href="/plans"
						className="inline-flex items-center gap-1 text-sm font-semibold text-secondary hover:text-[#9A7D1C] transition-colors min-h-[44px]"
					>
						<span>همه طرح‌ها</span>
						<ArrowLeft className="w-4 h-4" />
					</Link>
				</div>

				<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
					{plans && plans.length > 0 ? (
						plans.slice(0, 3).map((plan: any, index: number) => (
							<PlanCard key={plan._id} plan={plan} index={index} />
						))
					) : (
						<div className="col-span-full glass-crystal rounded-3xl p-8 text-center text-text-muted">
							در حال حاضر طرح فعالی جهت نمایش وجود ندارد.
						</div>
					)}
				</div>
			</section>

			{/* SECTION 3: ANNOUNCEMENTS & NEWS */}
			<section className="py-10 md:py-12 max-w-[1240px] mx-auto px-4 sm:px-6 w-full">
				<div className="flex items-center justify-between mb-8">
					<div>
						<h2 className="text-2xl font-bold text-primary">اطلاعیه‌ها و اخبار</h2>
						<p className="text-sm text-text-muted mt-1">
							تازه‌ترین بخشنامه‌ها، زمان‌بندی ثبت‌نام و اخبار رسمی برسام
						</p>
					</div>
					<Link
						href="/announcements"
						className="inline-flex items-center gap-1 text-sm font-semibold text-secondary hover:text-[#9A7D1C] transition-colors min-h-[44px]"
					>
						<span>همه اطلاعیه‌ها</span>
						<ArrowLeft className="w-4 h-4" />
					</Link>
				</div>

				<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
					{announcementList && announcementList.length > 0 ? (
						announcementList.slice(0, 3).map((ann: any) => (
							<AnnouncementCard key={ann._id} announcement={ann} />
						))
					) : (
						<div className="col-span-full glass-crystal rounded-3xl p-8 text-center text-text-muted">
							در حال حاضر اطلاعیه جدیدی منتشر نشده است.
						</div>
					)}
				</div>
			</section>

			{/* SECTION 4: ARTICLES PREVIEW */}
			{articles && articles.length > 0 && (
				<section className="pt-10 md:pt-12 pb-6 sm:pb-8 md:pb-10 max-w-[1240px] mx-auto px-4 sm:px-6 w-full">
					<div className="flex items-center justify-between mb-8">
						<div>
							<h2 className="text-2xl font-bold text-primary">
								آخرین مقالات و آموزش‌ها
							</h2>
							<p className="text-sm text-text-muted mt-1">
								راهنمای اعتبارسنجی و نکات خرید اقساطی خودرو
							</p>
						</div>
						<Link
							href="/articles"
							className="inline-flex items-center gap-1 text-sm font-semibold text-secondary hover:text-[#9A7D1C] transition-colors min-h-[44px]"
						>
							<span>مشاهده همه</span>
							<ArrowLeft className="w-4 h-4" />
						</Link>
					</div>

					<div className="grid grid-cols-1 md:grid-cols-3 gap-6">
						{articles.map((article: any) => (
							<ArticleCard key={article._id} article={article} />
						))}
					</div>
				</section>
			)}
		</>
	)
}
