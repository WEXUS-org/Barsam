import { serverFetch } from '@/lib/api-client'
import { constructMetadata } from '@/lib/seo'
import { IUser, ISession } from '@/types/domain'
import { ChangePasswordForm } from '@/components/modules/settings/ChangePasswordForm'
import { TwoFactorToggle } from '@/components/modules/settings/TwoFactorToggle'
import { SessionsList } from '@/components/modules/settings/SessionsList'

export const metadata = constructMetadata({
	title: 'تنظیمات حساب و امنیت',
	description: 'تنظیمات امنیتی، تغییر کلمه عبور و مدیریت نشست‌های فعال',
	noIndex: true,
})

export default async function SettingsPage() {
	const [userResult, sessionsResult] = await Promise.all([
		serverFetch<IUser>('/users/me'),
		serverFetch<ISession[]>('/auth/sessions'),
	])

	const user = userResult.data
	const sessions = sessionsResult.data || []

	return (
		<div className="space-y-6 max-w-4xl">
			{/* Page Header */}
			<div>
				<h2 className="text-xl font-extrabold text-[#0B132B]">
					تنظیمات حساب و امنیت کاربری
				</h2>
				<p className="text-xs text-gray-500">
					مدیریت رمز عبور، فعال‌سازی تایید دومرحله‌ای و نظارت بر
					نشست‌های فعال
				</p>
			</div>

			{/* 2FA Toggle */}
			<TwoFactorToggle initialEnabled={user?.twoFactorEnabled ?? false} />

			{/* Password Change Form */}
			<ChangePasswordForm />

			{/* Active Sessions List */}
			<SessionsList sessions={sessions} />
		</div>
	)
}
