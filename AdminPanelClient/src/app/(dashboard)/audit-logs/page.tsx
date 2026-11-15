import { serverFetch } from '@/lib/api-client'
import { constructMetadata } from '@/lib/seo'
import { IAuditLog } from '@/types/domain'
import { AuditLogTable } from '@/components/modules/audit-logs/AuditLogTable'

export const metadata = constructMetadata({
	title: 'لاگ‌های امنیتی و ممیزی سیستم',
	description: 'نظارت بر رخدادهای امنیتی، تغییرات متقاضیان و نشست‌های ادمین',
	noIndex: true,
})

interface AuditLogResponse {
	logs: IAuditLog[]
	total: number
	totalPages: number
	page: number
}

export default async function AuditLogsPage() {
	const { data, error } = await serverFetch<AuditLogResponse | IAuditLog[]>(
		'/audit-logs',
	)

	const logs: IAuditLog[] = Array.isArray(data) ? data : data?.logs || []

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
				<AuditLogTable logs={logs} />
			)}
		</div>
	)
}
