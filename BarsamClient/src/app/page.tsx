import Link from 'next/link'
import { serverFetch } from '@/lib/api-client'
import { constructMetadata } from '@/lib/seo'
import { JsonLd } from '@/components/common/JsonLd'
import { PlanCard } from '@/components/modules/plans/PlanCard'
import { AnnouncementCard } from '@/components/modules/announcements/AnnouncementCard'
import { ArticleCard } from '@/components/modules/articles/ArticleCard'
import { ApplyModalTrigger } from '@/components/modules/application/ApplyModalTrigger'
import { ShieldCheck, Zap, Headphones, ArrowLeft } from 'lucide-react'

export const metadata = constructMetadata({
	title: 'دریافت تسهیلات مالی و لیزینگ خودرو، شفاف و بدون پیچیدگی',
	description:
		'معرفی شفاف طرح‌های تسهیلاتی و لیزینگ انواع خودرو صفر و کارکرده، ثبت آنلاین درخواست و پیگیری مستقیم پرونده توسط کارشناسان برسام.',
})

export default async function HomePage() {
	const [{ data: plans }, { data: announcementsData }, { data: articles }] =
		await Promise.all([
			serverFetch<any[]>('/plans?isActive=true&limit=3'),
			serverFetch<any[]>('/announcements?limit=3'),
			serverFetch<any[]>('/articles?limit=3'),
		])

	const announcementList = Array.isArray(announcementsData)
		? announcementsData
		: (announcementsData as any)?.announcements || []

	const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'

	const schemaData = [
		{
			'@context': 'https://schema.org',
			'@type': 'Organization',
			name: 'برسام بازرگان ایرانیان',
			url: appUrl,
			logo: `${appUrl}/logo.jpg`,
			contactPoint: {
				'@type': 'ContactPoint',
				telephone: '+98-21-88000000',
				contactType: 'customer service',
				areaServed: 'IR',
				availableLanguage: 'Persian',
			},
		},
		{
			'@context': 'https://schema.org',
			'@type': 'WebSite',
			name: 'برسام بازرگان ایرانیان',
			alternateName: 'برسام',
			url: appUrl,
		},
	]

	return (
		<>
			<JsonLd data={schemaData} />

			{/* SECTION 1: HERO SECTION WITH SINGLE <h1> */}
			<section className="py-16 md:py-24 text-center max-w-[1120px] mx-auto px-4 sm:px-6 w-full">
				<div className="inline-flex items-center gap-2 px-5 py-2 rounded-full text-xs sm:text-sm font-semibold gold-shine-badge shadow-xs mb-6">
					<span className="w-2 h-2 rounded-full bg-secondary shadow-[0_0_8px_rgba(212,175,55,0.7)]"></span>
					<span>لیزینگ خودرو و خدمات مالی • اعتماد امروز، آسایش فردا</span>
				</div>

				<h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold text-primary max-w-3xl mx-auto leading-tight md:leading-snug mb-6">
					دریافت تسهیلات مالی و لیزینگ خودرو،{' '}
					<span className="gold-gradient-text">شفاف و بدون پیچیدگی</span>
				</h1>

				<p className="text-base sm:text-lg text-text-muted max-w-2xl mx-auto leading-relaxed mb-10">
					معرفی شفاف طرح‌های تسهیلاتی و ثبت درخواست آنلاین با تایید پیامکی جهت بررسی
					مستقیم توسط کارشناسان برسام.
				</p>

				<div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-16">
					<ApplyModalTrigger className="w-full sm:w-auto inline-flex items-center justify-center bg-primary text-on-primary px-8 py-3.5 rounded-full font-medium shadow-[0_8px_25px_-5px_rgba(11,19,43,0.35)] hover:shadow-[0_12px_32px_-5px_rgba(11,19,43,0.5)] hover:bg-[#162244] transition-all min-h-[44px] cursor-pointer">
						ثبت درخواست تسهیلات
					</ApplyModalTrigger>
					<Link
						href="/plans"
						className="w-full sm:w-auto inline-flex items-center justify-center bg-white/85 text-primary border border-slate-200/90 px-8 py-3.5 rounded-full font-medium shadow-crystal hover:border-secondary/40 hover:bg-white transition-all min-h-[44px]"
					>
						مشاهده طرح‌های فعال
					</Link>
				</div>

				{/* 3 Trust Strip Highlights */}
				<div className="max-w-4xl mx-auto glass-crystal rounded-3xl p-6 grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x md:divide-x-reverse divide-slate-100 text-center">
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
			<section className="py-12 md:py-16 max-w-[1240px] mx-auto px-4 sm:px-6 w-full">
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
			<section className="py-12 md:py-16 max-w-[1240px] mx-auto px-4 sm:px-6 w-full">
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
				<section className="py-12 md:py-16 max-w-[1240px] mx-auto px-4 sm:px-6 w-full">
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
