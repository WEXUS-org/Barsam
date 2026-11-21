import Link from 'next/link'
import { notFound } from 'next/navigation'
import { serverFetch } from '@/lib/api-client'
import { constructMetadata } from '@/lib/seo'
import { IApplication, ApplicationStatus } from '@/types/domain'
import { Badge } from '@/components/ui/badge'
import { formatJalaliDate, formatJalaliDateTime, formatPrice } from '@/lib/utils'
import {
	ChevronRight,
	User,
	Phone,
	IdCard,
	Calendar,
	FileText,
	ShieldAlert,
} from 'lucide-react'
import { ApplicationStatusModal } from '@/components/modules/applications/ApplicationStatusModal'
import { ApplicationDetailActions } from '@/components/modules/applications/ApplicationDetailActions'

export const metadata = constructMetadata({
	title: 'پرونده متقاضی',
	description: 'جزئیات کامل پرونده تسهیلاتی متقاضی',
	noIndex: true,
})

interface PageProps {
	params: Promise<{
		id: string
	}>
}

const statusMap: Record<
	ApplicationStatus,
	{
		label: string
		variant: 'info' | 'warning' | 'success' | 'danger' | 'default'
	}
> = {
	SUBMITTED: { label: 'ثبت شده', variant: 'info' },
	IN_REVIEW: { label: 'در حال بررسی', variant: 'warning' },
	APPROVED: { label: 'تایید شده', variant: 'success' },
	REJECTED: { label: 'رد شده', variant: 'danger' },
	CANCELLED: { label: 'لغو شده', variant: 'default' },
}

export default async function ApplicationDetailPage({ params }: PageProps) {
	const { id } = await params
	const { data: application, error } = await serverFetch<IApplication>(
		`/applications/${id}`,
	)

	if (error || !application) {
		notFound()
	}

	const st = statusMap[application.status] || {
		label: application.status,
		variant: 'default',
	}

	const displayPlanTitle =
		application.planTitle ||
		(typeof application.planId === 'object' && application.planId?.title) ||
		'ثبت‌نام عمومی تسهیلات'

	return (
		<div className="space-y-6">
			{/* Breadcrumb & Navigation */}
			<div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
				<div className="flex items-center gap-2 text-xs text-gray-500">
					<Link
						href="/applications"
						className="hover:text-[#0B132B] transition"
					>
						متقاضیان
					</Link>
					<ChevronRight className="h-4 w-4" />
					<span className="font-mono text-[#0B132B]">
						{application.trackingNumber}
					</span>
				</div>

				<ApplicationDetailActions application={application} />
			</div>

			{/* Top Overview Card */}
			<div className="rounded-3xl border border-gray-100 bg-white p-6 shadow-sm">
				<div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
					<div className="flex items-center gap-4">
						<div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#0B132B] text-white font-bold text-xl shadow-sm">
							{application.applicantName.slice(0, 1)}
						</div>
						<div>
							<div className="flex items-center gap-3">
								<h2 className="text-xl font-bold text-[#0B132B]">
									{application.applicantName}
								</h2>
								<Badge variant={st.variant}>{st.label}</Badge>
							</div>
							<p className="font-mono text-xs text-gray-400 mt-1">
								کد رهگیری: {application.trackingNumber}
							</p>
						</div>
					</div>

					<div className="text-start sm:text-end text-xs text-gray-400">
						<p>تاریخ ثبت درخواست:</p>
						<p className="font-medium text-gray-700 mt-0.5">
							{formatJalaliDateTime(application.createdAt)}
						</p>
					</div>
				</div>
			</div>

			{/* Details Grid */}
			<div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
				{/* Applicant Information */}
				<div className="rounded-3xl border border-gray-100 bg-white p-6 shadow-sm space-y-4">
					<div className="flex items-center gap-2 border-b border-gray-100 pb-3">
						<User className="h-5 w-5 text-gray-400" />
						<h3 className="font-bold text-sm text-[#0B132B]">
							مشخصات هویتی و درخواست تسهیلات
						</h3>
					</div>

					<div className="space-y-3 text-xs">
						<div className="flex items-center justify-between py-1 border-b border-gray-50">
							<span className="text-gray-500">
								نام و نام خانوادگی:
							</span>
							<span className="font-semibold text-gray-900">
								{application.applicantName}
							</span>
						</div>
						<div className="flex items-center justify-between py-1 border-b border-gray-50">
							<span className="text-gray-500">
								شماره تلفن همراه:
							</span>
							<span
								className="font-mono font-semibold text-gray-900"
								dir="ltr"
							>
								{application.phone}
							</span>
						</div>
						<div className="flex items-center justify-between py-1 border-b border-gray-50">
							<span className="text-gray-500">کد ملی:</span>
							<span
								className="font-mono font-semibold text-gray-900"
								dir="ltr"
							>
								{application.nationalId || 'ثبت نشده'}
							</span>
						</div>
						<div className="flex items-center justify-between py-1 border-b border-gray-50">
							<span className="text-gray-500">
								طرح تسهیلاتی درخواستی:
							</span>
							<span className="font-semibold text-gray-900">
								{displayPlanTitle}
							</span>
						</div>
						{application.requestedAmount != null && (
							<div className="flex items-center justify-between py-1 border-b border-gray-50">
								<span className="text-gray-500">
									مبلغ تسهیلات درخواستی:
								</span>
								<span className="font-semibold text-emerald-700">
									{formatPrice(application.requestedAmount)} تومان
								</span>
							</div>
						)}
						{application.vehicleDetails && (
							<div className="flex items-start justify-between gap-4 py-1.5">
								<span className="text-gray-500 shrink-0">
									مشخصات خودرو / تجهیزات:
								</span>
								<span className="font-semibold text-gray-900 text-end break-words max-w-[65%]">
									{application.vehicleDetails}
								</span>
							</div>
						)}
					</div>
				</div>

				{/* Expert Notes & Internal Audit */}
				<div className="rounded-3xl border border-gray-100 bg-white p-6 shadow-sm space-y-4">
					<div className="flex items-center gap-2 border-b border-gray-100 pb-3">
						<FileText className="h-5 w-5 text-gray-400" />
						<h3 className="font-bold text-sm text-[#0B132B]">
							یادداشت‌های کارشناسی و سیستمی
						</h3>
					</div>

					<div className="space-y-3 text-xs">
						<div>
							<span className="text-gray-500 block mb-1">
								یادداشت داخلی کارشناس:
							</span>
							<div className="rounded-2xl bg-gray-50 p-4 text-gray-700 leading-relaxed min-h-[80px]">
								{application.adminNotes ||
									'یادداشتی ثبت نشده است.'}
							</div>
						</div>

						{application.notes && (
							<div>
								<span className="text-gray-500 block mb-1">
									توضیحات کاربر متقاضی:
								</span>
								<div className="rounded-2xl bg-gray-50 p-4 text-gray-700 leading-relaxed">
									{application.notes}
								</div>
							</div>
						)}

						<div className="border-t border-gray-100 pt-3 flex items-center justify-between text-[11px] text-gray-400">
							<span>آدرس IP ثبت‌نام: {application.ip}</span>
							<span>
								آخرین بروزرسانی:{' '}
								{formatJalaliDate(application.updatedAt)}
							</span>
						</div>
					</div>
				</div>
			</div>
		</div>
	)
}
