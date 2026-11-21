import type { Metadata } from 'next'
import { Toaster } from 'sonner'
import { vazirmatnFont } from '@/lib/fonts'
import { Navbar } from '@/components/modules/layout/Navbar'
import { Footer } from '@/components/modules/layout/Footer'
import { ApplicationModalProvider } from '@/context/ApplicationModalContext'
import { constructMetadata } from '@/lib/seo'
import './globals.css'

export const metadata: Metadata = constructMetadata()

export default function RootLayout({ children }: { children: React.ReactNode }) {
	return (
		<html lang="fa" dir="rtl" className={vazirmatnFont.variable}>
			<body className="bg-canvas text-primary font-sans antialiased min-h-screen flex flex-col ambient-glow-mesh">
				<Toaster
					richColors
					dir="rtl"
					position="top-center"
					closeButton
					toastOptions={{
						style: { fontFamily: 'var(--font-vazirmatn), system-ui, sans-serif' },
					}}
				/>
				<ApplicationModalProvider>
					<Navbar />
					<main className="flex-1 pt-20 w-full max-w-full overflow-x-clip">{children}</main>
					<Footer />
				</ApplicationModalProvider>
			</body>
		</html>
	)
}
