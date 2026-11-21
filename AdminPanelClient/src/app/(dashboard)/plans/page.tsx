import Link from 'next/link'
import { serverFetch } from '@/lib/api-client'
import { constructMetadata } from '@/lib/seo'
import { IPlan } from '@/types/domain'
import { PlanTable } from '@/components/modules/plans/PlanTable'
import { AdminPagination } from '@/components/ui/pagination'
import { Plus } from 'lucide-react'

export const metadata = constructMetadata({
	title: 'کاتالوگ طرح‌های تسهیلاتی',
	description: 'مدیریت و پیکربندی طرح‌های اعتباری و تسهیلاتی برسام بازرگان',
	noIndex: true,
})

interface PageProps {
	searchParams: Promise<{
		page?: string
		limit?: string
		category?: string
		search?: string
	}>
}

interface PlanListResponse {
	plans: IPlan[]
	total: number
	totalPages: number
	page: number
}

export default async function PlansPage({ searchParams }: PageProps) {
	const params = await searchParams
	const page = parseInt(params.page || '1', 10)
	const limit = parseInt(params.limit || '10', 10)

	const query = new URLSearchParams()
	query.set('page', String(page))
	query.set('limit', String(limit))
	if (params.category) query.set('category', params.category)
	if (params.search) query.set('search', params.search)

	const { data, error, meta } = await serverFetch<
		PlanListResponse | IPlan[]
	>(`/plans/admin/all?${query.toString()}`)

	const plans: IPlan[] = Array.isArray(data) ? data : data?.plans || []

	const totalPages: number =
		(meta?.totalPages as number) ||
		(Array.isArray(data) ? 1 : data?.totalPages || 1)

	return (
		<div className="space-y-6">
			{/* Page Header */}
			<div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
				<div>
					<h2 className="text-xl font-extrabold text-[#0B132B]">
						کاتالوگ طرح‌های تسهیلاتی
					</h2>
					<p className="text-xs text-gray-500">
						پیکربندی سقف مبالغ، دوره‌های بازپرداخت و فعال‌سازی
						طرح‌ها
					</p>
				</div>
				<Link
					href="/plans/new"
					className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-[#0B132B] px-4 py-2.5 text-xs font-semibold text-white shadow-sm transition hover:bg-[#0B132B]/90"
				>
					<Plus className="h-4 w-4" />
					<span>ایجاد طرح تسهیلاتی جدید</span>
				</Link>
			</div>

			{/* Plans List (Dual-View) */}
			{error ? (
				<div className="rounded-3xl border border-red-200 bg-red-50 p-6 text-xs text-red-700">
					خطا در دریافت لیست طرح‌ها: {error}
				</div>
			) : (
				<>
					<PlanTable plans={plans} />
					<AdminPagination
						currentPage={page}
						totalPages={totalPages}
					/>
				</>
			)}
		</div>
	)
}
