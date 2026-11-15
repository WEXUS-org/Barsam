import { serverFetch } from '@/lib/api-client'
import { constructMetadata } from '@/lib/seo'
import { IApplication, IPlan, IContact } from '@/types/domain'
import { KpiCard } from '@/components/modules/dashboard/KpiCard'
import { RecentApplicationsTable } from '@/components/modules/dashboard/RecentApplicationsTable'
import {
	FileSpreadsheet,
	Clock,
	CheckCircle2,
	BadgePercent,
	Mail,
} from 'lucide-react'

export const metadata = constructMetadata({
	title: 'داشبورد مدیریت',
	description: 'کنسول مدیریت متقاضیان و طرح‌های برسام بازرگان',
	noIndex: true,
})

interface ApplicationListResponse {
	applications: IApplication[]
	total: number
	totalPages: number
	page: number
}

export default async function DashboardPage() {
	const [
		recentAppsResult,
		inReviewAppsResult,
		approvedAppsResult,
		plansResult,
		contactsResult,
	] = await Promise.all([
		serverFetch<ApplicationListResponse | IApplication[]>(
			'/applications?limit=10',
		),
		serverFetch<ApplicationListResponse | IApplication[]>(
			'/applications?status=IN_REVIEW&limit=1',
		),
		serverFetch<ApplicationListResponse | IApplication[]>(
			'/applications?status=APPROVED&limit=1',
		),
		serverFetch<IPlan[]>('/plans/admin/all'),
		serverFetch<IContact[]>('/contacts?status=PENDING&limit=1'),
	])

	const recentApplications: IApplication[] = Array.isArray(
		recentAppsResult.data,
	)
		? recentAppsResult.data
		: recentAppsResult.data?.applications || []

	const totalApplicants: number =
		(recentAppsResult.meta?.total as number) ??
		(Array.isArray(recentAppsResult.data)
			? recentAppsResult.data.length
			: recentAppsResult.data?.total || recentApplications.length)

	const totalInReview: number =
		(inReviewAppsResult.meta?.total as number) ??
		(Array.isArray(inReviewAppsResult.data)
			? inReviewAppsResult.data.length
			: inReviewAppsResult.data?.total || 0)

	const totalApproved: number =
		(approvedAppsResult.meta?.total as number) ??
		(Array.isArray(approvedAppsResult.data)
			? approvedAppsResult.data.length
			: approvedAppsResult.data?.total || 0)

	const totalPlans: number =
		(plansResult.meta?.total as number) ??
		(Array.isArray(plansResult.data) ? plansResult.data.length : 0)

	const totalPendingContacts: number =
		(contactsResult.meta?.total as number) ??
		(Array.isArray(contactsResult.data) ? contactsResult.data.length : 0)

	return (
		<div className="space-y-8">
			{/* Header Greeting */}
			<div>
				<h2 className="text-xl font-extrabold text-[#0B132B]">
					داشبورد ارزیابی و نظارت
				</h2>
				<p className="mt-1 text-xs text-gray-500">
					وضعیت عمومی درخواست‌های تسهیلاتی، کاتالوگ و پیام‌های دریافتی
				</p>
			</div>

			{/* KPI Summary Cards */}
			<div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
				<KpiCard
					title="کل پرونده‌های ثبت‌شده"
					value={totalApplicants}
					icon={FileSpreadsheet}
					color="blue"
					description="متقاضیان تسهیلات"
				/>
				<KpiCard
					title="در حال بررسی کارشناسی"
					value={totalInReview}
					icon={Clock}
					color="amber"
					description="نیازمند تعیین وضعیت"
				/>
				<KpiCard
					title="پرونده‌های تاییدشده"
					value={totalApproved}
					icon={CheckCircle2}
					color="emerald"
					description="آماده تخصیص تسهیلات"
				/>
				<KpiCard
					title="طرح‌های فعال تسهیلاتی"
					value={totalPlans}
					icon={BadgePercent}
					color="gold"
					description="کاتالوگ سامانه‌ای"
				/>
				<KpiCard
					title="پیام‌های تماس بررسی‌نشده"
					value={totalPendingContacts}
					icon={Mail}
					color="purple"
					description="فرم‌های ارتباط با ما"
				/>
			</div>

			{/* Recent Applications Quick Table */}
			<RecentApplicationsTable applications={recentApplications} />
		</div>
	)
}
