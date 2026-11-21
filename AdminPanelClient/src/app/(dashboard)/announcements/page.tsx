import Link from 'next/link'
import { serverFetch } from '@/lib/api-client'
import { constructMetadata } from '@/lib/seo'
import { IAnnouncement } from '@/types/domain'
import { AnnouncementTable } from '@/components/modules/announcements/AnnouncementTable'
import { AdminPagination } from '@/components/ui/pagination'
import { Plus } from 'lucide-react'

export const metadata = constructMetadata({
	title: 'مدیریت اطلاعیه‌ها و بخشنامه‌ها',
	description: 'انتشار و مدیریت بخشنامه‌های رسمی برسام بازرگان',
	noIndex: true,
})

interface PageProps {
	searchParams: Promise<{
		page?: string
		limit?: string
		search?: string
	}>
}

interface AnnouncementListResponse {
	announcements: IAnnouncement[]
	total: number
	totalPages: number
	page: number
}

export default async function AnnouncementsPage({ searchParams }: PageProps) {
	const params = await searchParams
	const page = parseInt(params.page || '1', 10)
	const limit = parseInt(params.limit || '10', 10)

	const query = new URLSearchParams()
	query.set('page', String(page))
	query.set('limit', String(limit))
	if (params.search) query.set('search', params.search)

	const { data, error, meta } = await serverFetch<
		AnnouncementListResponse | IAnnouncement[]
	>(`/announcements/admin/all?${query.toString()}`)

	const announcements: IAnnouncement[] = Array.isArray(data)
		? data
		: data?.announcements || []

	const totalPages: number =
		(meta?.totalPages as number) ||
		(Array.isArray(data) ? 1 : data?.totalPages || 1)

	return (
		<div className="space-y-6">
			{/* Page Header */}
			<div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
				<div>
					<h2 className="text-xl font-extrabold text-[#0B132B]">
						اطلاعیه‌ها و بخشنامه‌های رسمی
					</h2>
					<p className="text-xs text-gray-500">
						انتشار اخبار رسمی، بخشنامه‌های تسهیلاتی و تغییرات
						آیین‌نامه‌ای
					</p>
				</div>
				<Link
					href="/announcements/new"
					className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-[#0B132B] px-4 py-2.5 text-xs font-semibold text-white shadow-sm transition hover:bg-[#0B132B]/90"
				>
					<Plus className="h-4 w-4" />
					<span>انتشار اطلاعیه جدید</span>
				</Link>
			</div>

			{/* Announcements List (Dual-View) */}
			{error ? (
				<div className="rounded-3xl border border-red-200 bg-red-50 p-6 text-xs text-red-700">
					خطا در دریافت اطلاعیه‌ها: {error}
				</div>
			) : (
				<>
					<AnnouncementTable announcements={announcements} />
					<AdminPagination
						currentPage={page}
						totalPages={totalPages}
					/>
				</>
			)}
		</div>
	)
}
