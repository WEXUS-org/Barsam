import { redirect } from 'next/navigation'
import { cookies } from 'next/headers'
import { constructMetadata } from '@/lib/seo'
import { LoginForm } from '@/components/modules/auth/LoginForm'
import { serverFetch } from '@/lib/api-client'
import { IUser } from '@/types/domain'
import { env } from '@/config/env'

export const metadata = constructMetadata({
	title: 'ورود به پنل مدیریت',
	description: 'صفحه احراز هویت و ورود مدیران سامانه برسام بازرگان',
	noIndex: true,
})

export default async function LoginPage() {
	const { data: user } = await serverFetch<IUser>('/users/me')
	if (user) {
		redirect('/')
	} else {
		try {
			const cookieStore = await cookies()
			if (cookieStore.get(env.SESSION_COOKIE_NAME)) {
				cookieStore.delete(env.SESSION_COOKIE_NAME)
			}
		} catch {}
	}

	return (
		<main className="flex min-h-screen items-center justify-center p-4 bg-[#F4F5F7]">
			<LoginForm />
		</main>
	)
}
