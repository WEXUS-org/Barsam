'use client'

import { useEffect } from 'react'
import { AlertCircle, RotateCcw } from 'lucide-react'

export default function ErrorBoundary({
	error,
	reset,
}: {
	error: Error & { digest?: string }
	reset: () => void
}) {
	useEffect(() => {
		console.error('Unhandled app error:', error)
	}, [error])

	return (
		<div className="flex min-h-[60vh] flex-col items-center justify-center p-6 text-center">
			<div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-red-50 text-red-600">
				<AlertCircle className="h-8 w-8" />
			</div>
			<h2 className="text-xl font-bold text-gray-900">
				خطایی رخ داده است
			</h2>
			<p className="mt-2 max-w-md text-sm text-gray-600">
				متاسفانه در بارگذاری این صفحه مشکلی پیش آمد. لطفاً مجدداً تلاش
				کنید.
			</p>
			<button
				onClick={reset}
				className="mt-6 inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#0B132B] px-5 py-2.5 text-sm font-medium text-white transition hover:bg-[#0B132B]/90"
			>
				<RotateCcw className="h-4 w-4" />
				تلاش مجدد
			</button>
		</div>
	)
}
