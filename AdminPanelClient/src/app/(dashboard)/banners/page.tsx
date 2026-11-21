import Link from 'next/link'
import { serverFetch } from '@/lib/api-client'
import { constructMetadata } from '@/lib/seo'
import { IBanner } from '@/types/domain'
import { BannerTable } from '@/components/modules/banners/BannerTable'
import { Plus, SlidersHorizontal, AlertCircle } from 'lucide-react'

export const metadata = constructMetadata({
	title: 'مدیریت اسلایدر بنرهای صفحه اصلی',
	description: 'مدیریت تصاویر و متون اسلایدر صفحه اصلی وبسایت برسام',
	noIndex: true,
})

export default async function BannersPage() {
	const { data } = await serverFetch<IBanner[]>('/banners/admin/all')
	const banners: IBanner[] = data || []
	const maxAllowed = 5
	const isLimitReached = banners.length >= maxAllowed

	return (
		<div className="space-y-6">
			{/* Page Header */}
			<div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
				<div>
					<div className="flex items-center gap-2">
						<SlidersHorizontal className="w-5 h-5 text-[#C59B27]" />
						<h2 className="text-xl font-extrabold text-[#0B132B]">
							اسلایدر بنرهای صفحه اصلی
						</h2>
					</div>
					<p className="text-xs text-gray-500 mt-1">
						تعریف و مدیریت تصاویر بنر هدر اصلی (حداقل ۱ و حداکثر ۵ اسلاید)
					</p>
				</div>

				<div className="flex items-center gap-3">
					<div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-gray-100 text-xs font-semibold text-gray-700">
						<span>تعداد اسلایدها:</span>
						<span className="font-mono text-[#0B132B]">
							{banners.length} / {maxAllowed}
						</span>
					</div>

					{isLimitReached ? (
						<div
							className="inline-flex min-h-[44px] cursor-not-allowed items-center gap-2 rounded-xl bg-gray-200 px-4 py-2.5 text-xs font-semibold text-gray-500 opacity-80"
							title="حداکثر سقف مجاز (۵ اسلاید) تکمیل شده است. برای افزودن بنر جدید، ابتدا یکی از موارد قبلی را حذف کنید."
						>
							<AlertCircle className="h-4 w-4 text-amber-600" />
							<span>سقف ۵ اسلاید تکمیل است</span>
						</div>
					) : (
						<Link
							href="/banners/new"
							className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#0B132B] px-4 py-2.5 text-xs font-semibold text-white shadow-sm hover:bg-[#1C2541] transition"
						>
							<Plus className="h-4 w-4" />
							<span>افزودن بنر جدید</span>
						</Link>
					)}
				</div>
			</div>

			{/* Main Table */}
			<BannerTable banners={banners} />
		</div>
	)
}
