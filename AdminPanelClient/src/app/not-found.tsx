import Link from 'next/link'
import { FileQuestion, ArrowRight } from 'lucide-react'

export default function NotFound() {
	return (
		<div className="flex min-h-[70vh] flex-col items-center justify-center p-6 text-center">
			<div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-amber-50 text-amber-600">
				<FileQuestion className="h-8 w-8" />
			</div>
			<h1 className="text-2xl font-bold text-gray-900">
				صفحه مورد نظر یافت نشد
			</h1>
			<p className="mt-2 max-w-md text-sm text-gray-600">
				صفحه‌ای که به دنبال آن هستید وجود ندارد یا تغییر مکان داده است.
			</p>
			<Link
				href="/"
				className="mt-6 inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#0B132B] px-5 py-2.5 text-sm font-medium text-white transition hover:bg-[#0B132B]/90"
			>
				<ArrowRight className="h-4 w-4" />
				بازگشت به داشبورد
			</Link>
		</div>
	)
}
