import { serverFetch } from '@/lib/api-client'
import { constructMetadata } from '@/lib/seo'
import { JsonLd } from '@/components/common/JsonLd'
import { PlanCard } from '@/components/modules/plans/PlanCard'
import { PlanFilterTabs } from '@/components/modules/plans/PlanFilterTabs'

export const metadata = constructMetadata({
	title: 'طرح‌های تسهیلاتی و لیزینگ خودرو',
	description:
		'بررسی و مقایسه شرایط، کارمزد و بازپرداخت انواع طرح‌های تسهیلاتی برسام شامل خودروهای سواری، کار و تجاری و سرمایه در گردش.',
	canonicalUrl: `${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/plans`,
})

export default async function PlansPage({
	searchParams,
}: {
	searchParams?: Promise<{ category?: string }>
}) {
	const params = searchParams ? await searchParams : {}
	const queryCategory = params.category ? `&category=${params.category}` : ''
	const { data: plans } = await serverFetch<any[]>(`/plans?isActive=true${queryCategory}`)

	const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'

	const productsSchema = (plans || []).map((p) => ({
		'@context': 'https://schema.org',
		'@type': 'FinancialProduct',
		name: p.title,
		description: p.description,
		provider: {
			'@type': 'Organization',
			name: 'برسام بازرگان ایرانیان',
			url: appUrl,
		},
		feesAndCommissionsSpecification: `سود سالیانه ${p.interestRatePercent || 23}%`,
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
		<div className="w-full max-w-[1120px] mx-auto px-4 sm:px-6 py-8 sm:py-12 md:py-16">
			<JsonLd data={[...productsSchema, breadcrumbSchema]} />

			<header className="text-center max-w-2xl mx-auto mb-8 sm:mb-10 px-2">
				<h1 className="text-2xl sm:text-3xl md:text-4xl font-extrabold text-primary mb-3 leading-tight break-words">
					طرح‌های تسهیلاتی و واسپاری برسام
				</h1>
				<p className="text-text-muted text-xs sm:text-sm md:text-base leading-relaxed break-words">
					تسهیلات متناسب با نیاز خود را انتخاب کرده و مراحل ثبت پرونده را در کمترین زمان
					آغاز کنید.
				</p>
			</header>

			<div className="mb-8 sm:mb-10 w-full max-w-full min-w-0">
				<PlanFilterTabs currentCategory={params.category} />
			</div>

			<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 w-full max-w-full">
				{plans && plans.length > 0 ? (
					plans.map((plan, index) => (
						<PlanCard key={plan._id} plan={plan} index={index} />
					))
				) : (
					<div className="col-span-full bg-surface rounded-2xl sm:rounded-3xl p-6 sm:p-12 text-center text-text-muted border border-outline-variant/60 break-words text-sm sm:text-base">
						در این دسته‌بندی در حال حاضر طرحی تعریف نشده است.
					</div>
				)}
			</div>
		</div>
	)
}
