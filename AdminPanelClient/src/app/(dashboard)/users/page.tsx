import { serverFetch } from '@/lib/api-client'
import { constructMetadata } from '@/lib/seo'
import { IUser } from '@/types/domain'
import { UserTable } from '@/components/modules/users/UserTable'
import { CreateOperatorModal } from '@/components/modules/users/CreateOperatorModal'
import { AdminPagination } from '@/components/ui/pagination'

export const metadata = constructMetadata({
	title: 'مدیریت کاربران و اپراتورها',
	description: 'مدیریت دسترسی‌ها، نقش‌ها و ایجاد اپراتور جدید در سامانه',
	noIndex: true,
})

interface PageProps {
	searchParams: Promise<{
		page?: string
		limit?: string
		role?: string
		status?: string
		search?: string
	}>
}

interface UserListResponse {
	users: IUser[]
	total: number
	totalPages: number
	page: number
}

export default async function UsersPage({ searchParams }: PageProps) {
	const params = await searchParams
	const page = parseInt(params.page || '1', 10)
	const limit = parseInt(params.limit || '15', 10)

	const query = new URLSearchParams()
	query.set('page', String(page))
	query.set('limit', String(limit))
	if (params.role) query.set('role', params.role)
	if (params.status) query.set('status', params.status)
	if (params.search) query.set('search', params.search)

	const { data, error, meta } = await serverFetch<
		UserListResponse | IUser[]
	>(`/users?${query.toString()}`)

	const users: IUser[] = Array.isArray(data) ? data : data?.users || []

	const totalPages: number =
		(meta?.totalPages as number) ||
		(Array.isArray(data) ? 1 : data?.totalPages || 1)

	return (
		<div className="space-y-6">
			{/* Page Header */}
			<div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
				<div>
					<h2 className="text-xl font-extrabold text-[#0B132B]">
						مدیریت کاربران و کارشناسان
					</h2>
					<p className="text-xs text-gray-500">
						تعریف اپراتورهای سامانه، تعیین دسترسی‌ها و مدیریت
						حساب‌های مسدود
					</p>
				</div>
				<CreateOperatorModal />
			</div>

			{/* Users List (Dual-View) */}
			{error ? (
				<div className="rounded-3xl border border-red-200 bg-red-50 p-6 text-xs text-red-700">
					خطا در دریافت کاربران: {error}
				</div>
			) : (
				<>
					<UserTable users={users} />
					<AdminPagination
						currentPage={page}
						totalPages={totalPages}
					/>
				</>
			)}
		</div>
	)
}
