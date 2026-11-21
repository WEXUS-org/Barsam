import { serverFetch } from '@/lib/api-client'
import { constructMetadata } from '@/lib/seo'
import { IContact } from '@/types/domain'
import { ContactTable } from '@/components/modules/contacts/ContactTable'
import { AdminPagination } from '@/components/ui/pagination'

export const metadata = constructMetadata({
	title: 'پیام‌های تماس با ما',
	description: 'بررسی و پاسخ‌دهی به پیام‌های ارسالی کاربران از طریق فرم تماس',
	noIndex: true,
})

interface PageProps {
	searchParams: Promise<{
		page?: string
		limit?: string
		status?: string
		search?: string
	}>
}

interface ContactListResponse {
	contacts: IContact[]
	total: number
	totalPages: number
	page: number
}

export default async function ContactsPage({ searchParams }: PageProps) {
	const params = await searchParams
	const page = parseInt(params.page || '1', 10)
	const limit = parseInt(params.limit || '15', 10)

	const query = new URLSearchParams()
	query.set('page', String(page))
	query.set('limit', String(limit))
	if (params.status) query.set('status', params.status)
	if (params.search) query.set('search', params.search)

	const { data, error, meta } = await serverFetch<
		ContactListResponse | IContact[]
	>(`/contacts?${query.toString()}`)

	const contacts: IContact[] = Array.isArray(data)
		? data
		: data?.contacts || []

	const totalPages: number =
		(meta?.totalPages as number) ||
		(Array.isArray(data) ? 1 : data?.totalPages || 1)

	return (
		<div className="space-y-6">
			{/* Page Header */}
			<div>
				<h2 className="text-xl font-extrabold text-[#0B132B]">
					پیام‌های تماس دریافتی
				</h2>
				<p className="text-xs text-gray-500">
					پیام‌های ارسالی مخاطبان و مشتریان از طریق فرم تماس با ما
				</p>
			</div>

			{/* Contacts List (Dual-View) */}
			{error ? (
				<div className="rounded-3xl border border-red-200 bg-red-50 p-6 text-xs text-red-700">
					خطا در دریافت پیام‌ها: {error}
				</div>
			) : (
				<>
					<ContactTable contacts={contacts} />
					<AdminPagination
						currentPage={page}
						totalPages={totalPages}
					/>
				</>
			)}
		</div>
	)
}
