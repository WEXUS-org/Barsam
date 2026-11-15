import { Suspense } from 'react'
import { serverFetch } from '@/lib/api-client'
import { constructMetadata } from '@/lib/seo'
import { IApplication } from '@/types/domain'
import { ApplicationFilterBar } from '@/components/modules/applications/ApplicationFilterBar'
import { ApplicationTable } from '@/components/modules/applications/ApplicationTable'
import { ApplicationPagination } from '@/components/modules/applications/ApplicationPagination'

export const metadata = constructMetadata({
	title: 'مدیریت پرونده‌های متقاضیان',
	description:
		'ارزیابی و تعیین وضعیت پرونده‌های متقاضیان تسهیلات برسام بازرگان',
	noIndex: true,
})

interface PageProps {
	searchParams: Promise<{
		page?: string
		limit?: string
		status?: string
		search?: string
		startDate?: string
		endDate?: string
	}>
}

interface ApplicationListResponse {
	applications: IApplication[]
	total: number
	totalPages: number
	page: number
}

export default async function ApplicationsPage({ searchParams }: PageProps) {
	const params = await searchParams
	const page = parseInt(params.page || '1', 10)
	const limit = parseInt(params.limit || '15', 10)

	const query = new URLSearchParams()
	query.set('page', String(page))
	query.set('limit', String(limit))
	if (params.status) query.set('status', params.status)
	if (params.search) query.set('search', params.search)
	if (params.startDate) query.set('startDate', params.startDate)
	if (params.endDate) query.set('endDate', params.endDate)

	const { data, error, meta } = await serverFetch<
		ApplicationListResponse | IApplication[]
	>(`/applications?${query.toString()}`)

	const applications: IApplication[] = Array.isArray(data)
		? data
		: data?.applications || []

	const totalPages: number =
		(meta?.totalPages as number) ||
		(Array.isArray(data) ? 1 : data?.totalPages || 1)

	return (
		<div className="space-y-6">
			{/* Page Header */}
			<div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
				<div>
					<h2 className="text-xl font-extrabold text-[#0B132B]">
						مدیریت متقاضیان تسهیلات
					</h2>
					<p className="text-xs text-gray-500">
						بررسی مدارک، تغییر وضعیت پرونده‌ها و استخراج گزارش اکسل
					</p>
				</div>
			</div>

			{/* Filter & Search Toolbar */}
			<ApplicationFilterBar />

			{/* Application List (Dual-View) */}
			<Suspense
				fallback={
					<div className="h-64 animate-pulse rounded-3xl bg-white shadow-sm" />
				}
			>
				{error ? (
					<div className="rounded-3xl border border-red-200 bg-red-50 p-6 text-xs text-red-700">
						خطا در دریافت لیست متقاضیان: {error}
					</div>
				) : (
					<div className="space-y-4">
						<ApplicationTable applications={applications} />
						<ApplicationPagination
							currentPage={page}
							totalPages={totalPages}
						/>
					</div>
				)}
			</Suspense>
		</div>
	)
}
