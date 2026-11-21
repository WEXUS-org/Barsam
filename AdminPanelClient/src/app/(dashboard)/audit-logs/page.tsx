import { serverFetch } from '@/lib/api-client'
import { constructMetadata } from '@/lib/seo'
import { IAuditLog } from '@/types/domain'
import { AuditLogTable } from '@/components/modules/audit-logs/AuditLogTable'
import { AdminPagination } from '@/components/ui/pagination'

export const metadata = constructMetadata({
	title: 'لاگ‌های امنیتی و ممیزی سیستم',
	description: 'نظارت بر رخدادهای امنیتی، تغییرات متقاضیان و نشست‌های ادمین',
	noIndex: true,
})

interface PageProps {
	searchParams: Promise<{
		page?: string
		limit?: string
		action?: string
		userId?: string
	}>
}

interface AuditLogResponse {
	logs: IAuditLog[]
	total: number
	totalPages: number
	page: number
}

export default async function AuditLogsPage({ searchParams }: PageProps) {
	const params = await searchParams
	const page = parseInt(params.page || '1', 10)
	const limit = parseInt(params.limit || '20', 10)

	const query = new URLSearchParams()
	query.set('page', String(page))
	query.set('limit', String(limit))
	if (params.action) query.set('action', params.action)
	if (params.userId) query.set('userId', params.userId)

	const { data, error, meta } = await serverFetch<
		AuditLogResponse | IAuditLog[]
	>(`/audit-logs?${query.toString()}`)

	const logs: IAuditLog[] = Array.isArray(data) ? data : data?.logs || []

	const totalPages: number =
		(meta?.totalPages as number) ||
		(Array.isArray(data) ? 1 : data?.totalPages || 1)

	return (
		<div className="space-y-6">
			{/* Page Header */}
			<div>
				<h2 className="text-xl font-extrabold text-[#0B132B]">
					لاگ‌های ممیزی و امنیت سیستم
				</h2>
				<p className="text-xs text-gray-500">
					ثبت تمامی رویدادها، تغییر وضعیت‌ها و اقدامات کارشناسان به
					همراه IP و مشخصات دستگاه
				</p>
			</div>

			{/* Logs List (Dual-View) */}
			{error ? (
				<div className="rounded-3xl border border-red-200 bg-red-50 p-6 text-xs text-red-700">
					خطا در دریافت لاگ‌های ممیزی: {error}
				</div>
			) : (
				<>
					<AuditLogTable logs={logs} />
					<AdminPagination
						currentPage={page}
						totalPages={totalPages}
					/>
				</>
			)}
		</div>
	)
}
