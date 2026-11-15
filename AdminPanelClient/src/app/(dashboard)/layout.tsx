import { redirect } from 'next/navigation'
import { serverFetch } from '@/lib/api-client'
import { IUser } from '@/types/domain'
import { DashboardShell } from '@/components/layout/DashboardShell'

export default async function DashboardLayout({
	children,
}: {
	children: React.ReactNode
}) {
	const { data: user } = await serverFetch<IUser>('/users/me')

	if (!user) {
		redirect('/login')
	}

	return <DashboardShell user={user}>{children}</DashboardShell>
}
