import { constructMetadata } from '@/lib/seo'
import { LoginForm } from '@/components/modules/auth/LoginForm'

export const metadata = constructMetadata({
	title: 'ورود به پنل مدیریت',
	description: 'صفحه احراز هویت و ورود مدیران سامانه برسام بازرگان',
	noIndex: true,
})

export default function LoginPage() {
	return (
		<main className="flex min-h-screen items-center justify-center p-4 bg-[#F4F5F7]">
			<LoginForm />
		</main>
	)
}
