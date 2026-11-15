import Link from 'next/link'
import { serverFetch } from '@/lib/api-client'
import { constructMetadata } from '@/lib/seo'
import { IArticle } from '@/types/domain'
import { ArticleTable } from '@/components/modules/articles/ArticleTable'
import { Plus } from 'lucide-react'

export const metadata = constructMetadata({
	title: 'مدیریت مقالات وبلاگ',
	description: 'تولید محتوا، ویرایش و مدیریت مقالات وبلاگ برسام بازرگان',
	noIndex: true,
})

interface ArticleListResponse {
	articles: IArticle[]
	total: number
	totalPages: number
	page: number
}

export default async function ArticlesPage() {
	const { data, error } = await serverFetch<ArticleListResponse | IArticle[]>(
		'/articles/admin/all',
	)

	const articles: IArticle[] = Array.isArray(data)
		? data
		: data?.articles || []

	return (
		<div className="space-y-6">
			{/* Page Header */}
			<div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
				<div>
					<h2 className="text-xl font-extrabold text-[#0B132B]">
						مدیریت مقالات و وبلاگ
					</h2>
					<p className="text-xs text-gray-500">
						انتشار، به‌روزرسانی و مانیتورینگ مقالات آموزشی
					</p>
				</div>
				<Link
					href="/articles/new"
					className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-[#0B132B] px-4 py-2.5 text-xs font-semibold text-white shadow-sm transition hover:bg-[#0B132B]/90"
				>
					<Plus className="h-4 w-4" />
					<span>نگارش مقاله جدید</span>
				</Link>
			</div>

			{/* Articles List (Dual-View) */}
			{error ? (
				<div className="rounded-3xl border border-red-200 bg-red-50 p-6 text-xs text-red-700">
					خطا در دریافت مقالات: {error}
				</div>
			) : (
				<ArticleTable articles={articles} />
			)}
		</div>
	)
}
