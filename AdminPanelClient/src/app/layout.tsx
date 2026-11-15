import type { Metadata } from 'next'
import { Toaster } from 'sonner'
import { vazirmatnFont } from '@/lib/fonts'
import { constructMetadata } from '@/lib/seo'
import './globals.css'

export const metadata: Metadata = constructMetadata({
	title: 'کنسول مدیریت برسام',
	description:
		'سامانه مدیریت یکپارچه تسهیلات و مقالات برسام بازرگان ایرانیان',
	noIndex: true,
})

export default function RootLayout({
	children,
}: Readonly<{
	children: React.ReactNode
}>) {
	return (
		<html lang="fa" dir="rtl" className={vazirmatnFont.variable}>
			<body className="min-h-screen bg-[#F4F5F7] text-[#0B132B] font-sans antialiased">
				{children}
				<Toaster
					richColors
					dir="rtl"
					position="top-center"
					closeButton
					toastOptions={{
						style: {
							fontFamily:
								'var(--font-vazirmatn), system-ui, sans-serif',
						},
					}}
				/>
			</body>
		</html>
	)
}
