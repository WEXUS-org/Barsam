import { serverFetch } from '@/lib/api-client'
import { constructMetadata } from '@/lib/seo'
import { JsonLd } from '@/components/common/JsonLd'
import { PlanCard } from '@/components/modules/plans/PlanCard'
import { PlanFilterTabs } from '@/components/modules/plans/PlanFilterTabs'
import { ClientPagination } from '@/components/ui/pagination'

export const metadata = constructMetadata({
	title: 'طرح‌های تسهیلاتی و لیزینگ خودرو',
	description:
		'بررسی و مقایسه شرایط، کارمزد و بازپرداخت انواع طرح‌های تسهیلاتی برسام شامل خودروهای سواری، کار و تجاری و سرمایه در گردش.',
	canonicalUrl: `${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/plans`,
})

interface PageProps {
	searchParams?: Promise<{
		category?: string
		page?: string
	}>
}

interface PlanListResponse {
	plans: any[]
	total: number
	totalPages: number
	page: number
}

export default async function PlansPage({ searchParams }: PageProps) {
	const params = searchParams ? await searchParams : {}
	const page = parseInt(params.page || '1', 10)
	const limit = 6
	const queryCategory = params.category ? `&category=${params.category}` : ''

	const { data, meta } = await serverFetch<PlanListResponse | any[]>(
		`/plans?isActive=true&page=${page}&limit=${limit}${queryCategory}`,
	)

	const plans: any[] = Array.isArray(data) ? data : data?.plans || []
	const totalPages: number =
		(meta?.totalPages as number) ||
		(Array.isArray(data) ? 1 : data?.totalPages || 1)

	const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'

	const productsSchema = (plans || []).map((p) => ({
		'@context': 'https://schema.org',
		'@type': 'FinancialProduct',
		name: p.title,
		description: p.subtitle || p.title,
		provider: {
			'@type': 'Organization',
			name: 'برسام بازرگان ایرانیان',
			url: appUrl,
		},
		feesAndCommissionsSpecification: p.prepaymentText || 'مطابق ضوابط اعتبارسنجی',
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
				name: 'طرح‌های تسهیلاتی',
				item: `${appUrl}/plans`,
			},
		],
	}

	return (
		<div className="w-full max-w-[1240px] mx-auto px-4 sm:px-6 pt-8 sm:pt-12 md:pt-14 pb-6 sm:pb-8 md:pb-10">
			<JsonLd data={[...productsSchema, breadcrumbSchema]} />

			<header className="text-center max-w-2xl mx-auto mb-8 sm:mb-10 px-2">
				<div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-semibold gold-shine-badge shadow-xs mb-4">
					<span className="w-1.5 h-1.5 rounded-full bg-secondary shadow-[0_0_6px_rgba(212,175,55,0.7)]"></span>
					<span>تسهیلات و اعتبارات خودرویی</span>
				</div>
				<h1 className="text-2xl sm:text-3xl md:text-4xl font-extrabold text-primary mb-3 leading-tight break-words">
					طرح‌های تسهیلاتی و <span className="gold-gradient-text">واسپاری برسام</span>
				</h1>
				<p className="text-text-muted text-xs sm:text-sm md:text-base leading-relaxed break-words">
					تسهیلات متناسب با نیاز خود را انتخاب کرده و مراحل ثبت پرونده را در کمترین زمان
					آغاز کنید.
				</p>
			</header>

			<div className="mb-8 sm:mb-10 w-full max-w-full min-w-0">
				<PlanFilterTabs currentCategory={params.category} />
			</div>

			<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 w-full max-w-full">
				{plans && plans.length > 0 ? (
					plans.map((plan, index) => (
						<PlanCard key={plan._id} plan={plan} index={index} />
					))
				) : (
					<div className="col-span-full glass-crystal rounded-2xl sm:rounded-3xl p-6 sm:p-12 text-center text-text-muted break-words text-sm sm:text-base">
						در این دسته‌بندی در حال حاضر طرحی تعریف نشده است.
					</div>
				)}
			</div>

			<ClientPagination currentPage={page} totalPages={totalPages} />
		</div>
	)
}
