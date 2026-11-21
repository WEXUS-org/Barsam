import { redirect } from 'next/navigation'
import { cookies } from 'next/headers'
import { serverFetch } from '@/lib/api-client'
import { IUser } from '@/types/domain'
import { DashboardShell } from '@/components/layout/DashboardShell'
import { env } from '@/config/env'

export default async function DashboardLayout({
	children,
}: {
	children: React.ReactNode
}) {
	const { data: user } = await serverFetch<IUser>('/users/me')

	if (!user) {
		try {
			const cookieStore = await cookies()
			cookieStore.delete(env.SESSION_COOKIE_NAME)
		} catch {}
		redirect('/login')
	}

	return <DashboardShell user={user}>{children}</DashboardShell>
}
