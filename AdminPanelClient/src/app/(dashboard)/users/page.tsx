import { serverFetch } from '@/lib/api-client'
import { constructMetadata } from '@/lib/seo'
import { IUser } from '@/types/domain'
import { UserTable } from '@/components/modules/users/UserTable'
import { CreateOperatorModal } from '@/components/modules/users/CreateOperatorModal'

export const metadata = constructMetadata({
	title: 'مدیریت کاربران و اپراتورها',
	description: 'مدیریت دسترسی‌ها، نقش‌ها و ایجاد اپراتور جدید در سامانه',
	noIndex: true,
})

interface UserListResponse {
	users: IUser[]
	total: number
	totalPages: number
	page: number
}

export default async function UsersPage() {
	const { data, error } = await serverFetch<UserListResponse | IUser[]>(
		'/users',
	)

	const users: IUser[] = Array.isArray(data) ? data : data?.users || []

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
				<UserTable users={users} />
			)}
		</div>
	)
}
