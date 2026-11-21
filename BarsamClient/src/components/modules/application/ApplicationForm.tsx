'use client'

import * as React from 'react'
import { toast } from 'sonner'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { OtpModal } from './OtpModal'
import { ApplicationSuccessCard } from './ApplicationSuccessCard'
import {
	requestApplicationOtpAction,
	submitApplicationAction,
} from '@/actions/application.actions'
import { formatPrice, toLatinDigits, cn } from '@/lib/utils'

interface PlanOption {
	_id: string
	title: string
	slug?: string
	maxAmountTomans?: number
	maxAmountText?: string
}

interface ApplicationFormProps {
	plans?: PlanOption[]
	preSelectedPlanId?: string
	isInsideModal?: boolean
	className?: string
}

export function ApplicationForm({
	plans = [],
	preSelectedPlanId,
	isInsideModal = false,
	className,
}: ApplicationFormProps = {}) {
	const [availablePlans, setAvailablePlans] = React.useState<PlanOption[]>(plans)
	const [selectedPlanId, setSelectedPlanId] = React.useState(preSelectedPlanId || '')
	const [fullName, setFullName] = React.useState('')
	const [nationalId, setNationalId] = React.useState('')
	const [phone, setPhone] = React.useState('')
	const [requestedAmount, setRequestedAmount] = React.useState('500000000')
	const [vehicleDetails, setVehicleDetails] = React.useState('')
	const [description, setDescription] = React.useState('')

	const [errors, setErrors] = React.useState<Record<string, boolean>>({})
	const [isSubmittingOtp, setIsSubmittingOtp] = React.useState(false)
	const [isOtpModalOpen, setIsOtpModalOpen] = React.useState(false)
	const [trackingResult, setTrackingResult] = React.useState<string | null>(null)

	const hasFetchedPlans = React.useRef(false)

	React.useEffect(() => {
		if (plans && plans.length > 0) {
			setAvailablePlans(plans)
			return
		}
		if (hasFetchedPlans.current) return
		hasFetchedPlans.current = true

		fetch('/api/plans')
			.then((res) => res.json())
			.then((json) => {
				if (json?.success && Array.isArray(json?.data)) {
					setAvailablePlans(json.data)
				}
			})
			.catch(() => {})
	}, [plans?.length])

	React.useEffect(() => {
		if (preSelectedPlanId) {
			setSelectedPlanId(preSelectedPlanId)
		}
	}, [preSelectedPlanId])

	React.useEffect(() => {
		const updateFromUrl = () => {
			if (typeof window === 'undefined') return
			const urlParams = new URLSearchParams(window.location.search)
			const qPlanId = urlParams.get('planId')
			if (qPlanId) {
				setSelectedPlanId(qPlanId)
				return
			}
			const hash = window.location.hash
			if (hash && hash.includes('planId=')) {
				const match = hash.match(/planId=([^&]+)/)
				if (match && match[1]) {
					setSelectedPlanId(match[1])
				}
			}
		}

		if (preSelectedPlanId) {
			setSelectedPlanId(preSelectedPlanId)
		} else {
			updateFromUrl()
		}

		window.addEventListener('popstate', updateFromUrl)
		window.addEventListener('hashchange', updateFromUrl)
		return () => {
			window.removeEventListener('popstate', updateFromUrl)
			window.removeEventListener('hashchange', updateFromUrl)
		}
	}, [preSelectedPlanId])

	const handleRequestOtp = async (e: React.FormEvent) => {
		e.preventDefault()
		const newErrors: Record<string, boolean> = {}

		if (!fullName || fullName.trim().length < 3) {
			newErrors.fullName = true
			toast.error('لطفاً نام و نام خانوادگی خود را کامل وارد نمایید.')
		}
		if (nationalId && nationalId.length !== 10) {
			newErrors.nationalId = true
			toast.error('کد ملی در صورت ورود باید دقیقاً ۱۰ رقم باشد.')
		}
		if (!phone || !/^(?:09|\+989)\d{9}$/.test(phone)) {
			newErrors.phone = true
			toast.error('شماره موبایل وارد شده معتبر نیست (مثال: 09123456789)')
		}
		const cleanAmount = parseInt(toLatinDigits(requestedAmount), 10)
		if (!requestedAmount || isNaN(cleanAmount) || cleanAmount <= 0) {
			newErrors.requestedAmount = true
			toast.error('مبلغ درخواستی باید عددی معتبر و بزرگتر از صفر باشد.')
		}

		if (Object.keys(newErrors).length > 0) {
			setErrors(newErrors)
			return
		}

		setErrors({})
		setIsSubmittingOtp(true)
		const formData = new FormData()
		formData.append('phone', phone)

		const result = await requestApplicationOtpAction(null, formData)
		setIsSubmittingOtp(false)

		if (result.success) {
			toast.success('کد تایید با موفقیت پیامک شد.')
			setIsOtpModalOpen(true)
		} else {
			toast.error('خطا در ارسال پیامک تایید یا محدودیت درخواست روزانه.')
		}
	}

	const handleVerifyAndSubmit = async (otpCode: string) => {
		const formData = new FormData()
		formData.append('fullName', fullName)
		if (nationalId) formData.append('nationalId', nationalId)
		formData.append('phone', phone)
		formData.append('requestedAmount', requestedAmount)
		formData.append('otpCode', otpCode)
		if (selectedPlanId) formData.append('planId', selectedPlanId)
		if (vehicleDetails) formData.append('vehicleDetails', vehicleDetails)
		if (description) formData.append('description', description)

		const result = await submitApplicationAction(null, formData)

		if (result.success && result.data?.trackingNumber) {
			setIsOtpModalOpen(false)
			setTrackingResult(result.data.trackingNumber)
			toast.success('درخواست تسهیلات با موفقیت ثبت شد.')
		} else {
			toast.error(result.message || 'خطا در ثبت درخواست. لطفاً مجدداً تلاش فرمایید.')
		}
	}

	const handleReset = () => {
		setTrackingResult(null)
		setSelectedPlanId(preSelectedPlanId || '')
		setFullName('')
		setNationalId('')
		setPhone('')
		setRequestedAmount('500000000')
		setVehicleDetails('')
		setDescription('')
		setErrors({})
	}

	if (trackingResult) {
		return (
			<ApplicationSuccessCard
				trackingNumber={trackingResult}
				onReset={handleReset}
				isInsideModal={isInsideModal}
			/>
		)
	}

	return (
		<div
			className={cn(
				'w-full',
				isInsideModal
					? 'space-y-4'
					: 'bg-surface rounded-3xl p-6 sm:p-10 shadow-sm border border-outline-variant/60',
				className,
			)}
		>
			<form onSubmit={handleRequestOtp} noValidate className="space-y-6">
				{/* 2-Column Responsive Form Grid */}
				<div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
					<div className="space-y-1.5">
						<label className="block text-sm font-medium text-primary">
							نام و نام خانوادگی
						</label>
						<Input
							value={fullName}
							hasError={errors.fullName}
							onChange={(e) => {
								setFullName(e.target.value)
								if (errors.fullName)
									setErrors((prev) => ({ ...prev, fullName: false }))
							}}
							placeholder="مثال: علی محمدی"
							required
						/>
					</div>

					<div className="space-y-1.5">
						<label className="block text-sm font-medium text-primary">
							کد ملی (۱۰ رقم){' '}
							<span className="text-xs text-text-muted font-normal">(اختیاری)</span>
						</label>
						<Input
							value={nationalId}
							hasError={errors.nationalId}
							onChange={(e) => {
								setNationalId(
									toLatinDigits(e.target.value).replace(/\D/g, '').slice(0, 10),
								)
								if (errors.nationalId)
									setErrors((prev) => ({ ...prev, nationalId: false }))
							}}
							placeholder="0012345678"
							dir="ltr"
							maxLength={10}
						/>
					</div>

					<div className="space-y-1.5">
						<label className="block text-sm font-medium text-primary">
							شماره تلفن همراه
						</label>
						<Input
							value={phone}
							hasError={errors.phone}
							onChange={(e) => {
								setPhone(
									toLatinDigits(e.target.value).replace(/\D/g, '').slice(0, 11),
								)
								if (errors.phone) setErrors((prev) => ({ ...prev, phone: false }))
							}}
							placeholder="09123456789"
							dir="ltr"
							maxLength={11}
							required
						/>
					</div>

					<div className="space-y-1.5">
						<label className="block text-sm font-medium text-primary">
							مبلغ درخواستی (تومان):{' '}
							<span className="text-secondary font-bold">
								{formatPrice(requestedAmount)}
							</span>
						</label>
						<Input
							value={requestedAmount}
							hasError={errors.requestedAmount}
							onChange={(e) => {
								setRequestedAmount(toLatinDigits(e.target.value).replace(/\D/g, ''))
								if (errors.requestedAmount)
									setErrors((prev) => ({ ...prev, requestedAmount: false }))
							}}
							dir="ltr"
							placeholder="500000000"
							required
						/>
					</div>

					<div className="space-y-1.5 sm:col-span-2">
						<label className="block text-sm font-medium text-primary">
							طرح تسهیلاتی مدنظر
						</label>
						<select
							value={selectedPlanId}
							onChange={(e) => setSelectedPlanId(e.target.value)}
							className="w-full min-h-[44px] h-11 px-4 rounded-xl border border-slate-200/90 bg-white text-primary text-xs sm:text-sm focus:border-secondary focus:outline-none focus:ring-1 focus:ring-secondary cursor-pointer shadow-2xs"
						>
							<option value="">سایر طرح‌ها / مشاوره عمومی تسهیلات</option>
							{availablePlans.map((p) => (
								<option key={p._id} value={p._id}>
									{p.title}
								</option>
							))}
						</select>
					</div>
				</div>

				<div className="space-y-1.5">
					<label className="block text-sm font-medium text-primary">
						مشخصات خودرو یا تجهیزات (اختیاری)
					</label>
					<Input
						value={vehicleDetails}
						onChange={(e) => setVehicleDetails(e.target.value)}
						placeholder="مثال: فیدلیتی پرستیژ مدل ۱۴۰۳ سفید رنگ"
					/>
				</div>

				<div className="space-y-1.5">
					<label className="block text-sm font-medium text-primary">
						توضیحات تکمیلی (اختیاری)
					</label>
					<Input
						value={description}
						onChange={(e) => setDescription(e.target.value)}
						placeholder="توضیحات شغلی، نحوه تسویه یا موارد دیگر"
					/>
				</div>

				<Button
					type="submit"
					size="lg"
					className="w-full bg-primary text-white shadow-[0_8px_25px_-4px_rgba(11,19,43,0.3)] hover:bg-[#162244] hover:shadow-[0_12px_30px_-4px_rgba(11,19,43,0.4)] transition-all font-semibold"
					isLoading={isSubmittingOtp}
				>
					دریافت کد تایید پیامکی و ادامه
				</Button>
			</form>

			<OtpModal
				isOpen={isOtpModalOpen}
				phone={phone}
				onClose={() => setIsOtpModalOpen(false)}
				onVerify={handleVerifyAndSubmit}
				onResendOtp={handleRequestOtp}
			/>
		</div>
	)
}
