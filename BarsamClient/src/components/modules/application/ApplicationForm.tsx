'use client'

import * as React from 'react'
import { toast } from 'sonner'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { OtpModal } from './OtpModal'
import { ApplicationSuccessCard } from './ApplicationSuccessCard'
import { requestApplicationOtpAction, submitApplicationAction } from '@/actions/application.actions'
import { formatPrice, toLatinDigits } from '@/lib/utils'

interface PlanOption {
	_id: string
	title: string
	maxAmountTomans?: number
	minAmountTomans?: number
}

interface ApplicationFormProps {
	plans: PlanOption[]
	preSelectedPlanId?: string
}

export function ApplicationForm({ plans = [], preSelectedPlanId }: ApplicationFormProps) {
	const [selectedPlanId, setSelectedPlanId] = React.useState(preSelectedPlanId || '')
	const [fullName, setFullName] = React.useState('')
	const [nationalId, setNationalId] = React.useState('')
	const [phone, setPhone] = React.useState('')
	const [requestedAmount, setRequestedAmount] = React.useState('500000000')
	const [repaymentMonths, setRepaymentMonths] = React.useState('24')
	const [vehicleDetails, setVehicleDetails] = React.useState('')
	const [description, setDescription] = React.useState('')

	const [errors, setErrors] = React.useState<Record<string, boolean>>({})
	const [isSubmittingOtp, setIsSubmittingOtp] = React.useState(false)
	const [isOtpModalOpen, setIsOtpModalOpen] = React.useState(false)
	const [trackingResult, setTrackingResult] = React.useState<string | null>(null)

	React.useEffect(() => {
		if (preSelectedPlanId) {
			setSelectedPlanId(preSelectedPlanId)
		}
	}, [preSelectedPlanId])

	const handleRequestOtp = async (e: React.FormEvent) => {
		e.preventDefault()
		const newErrors: Record<string, boolean> = {}

		if (!fullName || fullName.trim().length < 3) {
			newErrors.fullName = true
			toast.error('لطفاً نام و نام خانوادگی خود را کامل وارد نمایید.')
		}
		if (!nationalId || nationalId.length !== 10) {
			newErrors.nationalId = true
			toast.error('کد ملی باید دقیقاً ۱۰ رقم باشد.')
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
		formData.append('nationalId', nationalId)
		formData.append('phone', phone)
		formData.append('planId', selectedPlanId)
		formData.append('requestedAmount', requestedAmount)
		formData.append('repaymentPeriodMonths', repaymentMonths)
		formData.append('otpCode', otpCode)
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
		setRepaymentMonths('24')
		setVehicleDetails('')
		setDescription('')
		setErrors({})
	}

	if (trackingResult) {
		return <ApplicationSuccessCard trackingNumber={trackingResult} onReset={handleReset} />
	}

	return (
		<div className="w-full bg-surface rounded-3xl p-6 sm:p-10 shadow-sm border border-outline-variant/60">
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
							کد ملی (۱۰ رقم)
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
							required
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
							طرح تسهیلاتی مورد نظر
						</label>
						<select
							value={selectedPlanId}
							onChange={(e) => setSelectedPlanId(e.target.value)}
							className="w-full min-h-[44px] px-4 rounded-xl bg-canvas text-primary text-sm outline-none border border-outline-variant/60 focus:border-primary focus:bg-surface cursor-pointer"
						>
							<option value="">طرح عمومی تسهیلات برسام</option>
							{plans.map((p) => (
								<option key={p._id} value={p._id}>
									{p.title}
								</option>
							))}
						</select>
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

					<div className="space-y-1.5">
						<label className="block text-sm font-medium text-primary">
							مدت بازپرداخت
						</label>
						<select
							value={repaymentMonths}
							onChange={(e) => setRepaymentMonths(e.target.value)}
							className="w-full min-h-[44px] px-4 rounded-xl bg-canvas text-primary text-sm outline-none border border-outline-variant/60 focus:border-primary focus:bg-surface cursor-pointer"
						>
							<option value="12">۱۲ ماهه (۱ سال)</option>
							<option value="24">۲۴ ماهه (۲ سال)</option>
							<option value="36">۳۶ ماهه (۳ سال)</option>
							<option value="48">۴۸ ماهه (۴ سال)</option>
							<option value="60">۶۰ ماهه (۵ سال)</option>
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

				<Button type="submit" size="lg" className="w-full" isLoading={isSubmittingOtp}>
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
