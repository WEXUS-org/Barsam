import { serverFetch } from '@/lib/api-client'
import { constructMetadata } from '@/lib/seo'
import { JsonLd } from '@/components/common/JsonLd'
import { ArticleCard } from '@/components/modules/articles/ArticleCard'
import { ClientPagination } from '@/components/ui/pagination'

export const metadata = constructMetadata({
	title: 'مقالات و راهنمای جامع تسهیلات و لیزینگ خودرو',
	description:
		'آموزش‌ها و راهنماهای کاربردی پیرامون نحوه دریافت تسهیلات، اعتبارسنجی بانکی، مدارک لازم برای لیزینگ خودرو و سرمایه در گردش.',
	canonicalUrl: `${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/articles`,
})

interface PageProps {
	searchParams?: Promise<{
		page?: string
	}>
}

interface ArticleListResponse {
	articles: any[]
	total: number
	totalPages: number
	page: number
}

export default async function ArticlesPage({ searchParams }: PageProps) {
	const params = searchParams ? await searchParams : {}
	const page = parseInt(params.page || '1', 10)
	const limit = 9

	const { data, meta } = await serverFetch<ArticleListResponse | any[]>(
		`/articles?page=${page}&limit=${limit}`,
	)

	const articles: any[] = Array.isArray(data) ? data : data?.articles || []
	const totalPages: number =
		(meta?.totalPages as number) ||
		(Array.isArray(data) ? 1 : data?.totalPages || 1)

	const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'

	const articlesSchema = (articles || []).map((art) => ({
		'@context': 'https://schema.org',
		'@type': 'Article',
		headline: art.title,
		description: art.excerpt || art.summary,
		url: `${appUrl}/articles/${art.slug || art._id}`,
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
				name: 'مقالات و آموزش‌ها',
				item: `${appUrl}/articles`,
			},
		],
	}

	return (
		<div className="w-full max-w-[1120px] mx-auto px-4 sm:px-6 pt-8 sm:pt-12 md:pt-14 pb-6 sm:pb-8 md:pb-10">
			<JsonLd data={[...articlesSchema, breadcrumbSchema]} />

			<header className="text-center max-w-2xl mx-auto mb-12">
				<div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-semibold gold-shine-badge shadow-xs mb-4">
					<span className="w-1.5 h-1.5 rounded-full bg-secondary shadow-[0_0_6px_rgba(212,175,55,0.7)]"></span>
					<span>وبلاگ و مقالات آموزشی</span>
				</div>
				<h1 className="text-3xl sm:text-4xl font-extrabold text-primary mb-3">
					مقالات و <span className="gold-gradient-text">راهنمای جامع تسهیلات مالی</span>
				</h1>
				<p className="text-text-muted text-sm sm:text-base leading-relaxed">
					آخرین تحلیل‌ها، راهنماهای گام‌به‌گام و نکات کلیدی در زمینه دریافت انواع تسهیلات
					و خرید اقساطی خودرو را اینجا بخوانید.
				</p>
			</header>

			<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
				{articles && articles.length > 0 ? (
					articles.map((article) => <ArticleCard key={article._id} article={article} />)
				) : (
					<div className="col-span-full glass-crystal rounded-3xl p-12 text-center text-text-muted">
						در حال حاضر مقاله‌ای منتشر نشده است.
					</div>
				)}
			</div>

			<ClientPagination currentPage={page} totalPages={totalPages} />
		</div>
	)
}
