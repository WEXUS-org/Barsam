'use client'

import * as React from 'react'
import { Modal } from '@/components/ui/modal'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { toLatinDigits } from '@/lib/utils'

interface OtpModalProps {
	isOpen: boolean
	phone: string
	onClose: () => void
	onVerify: (otp: string) => Promise<void>
	onResendOtp: (e: React.FormEvent) => Promise<void>
}

export function OtpModal({ isOpen, phone, onClose, onVerify, onResendOtp }: OtpModalProps) {
	const [otp, setOtp] = React.useState('')
	const [countdown, setCountdown] = React.useState(120)
	const [isVerifying, setIsVerifying] = React.useState(false)

	React.useEffect(() => {
		if (!isOpen) {
			setCountdown(120)
			setOtp('')
			return
		}
		const timer = setInterval(() => {
			setCountdown((prev) => (prev > 0 ? prev - 1 : 0))
		}, 1000)
		return () => clearInterval(timer)
	}, [isOpen])

	const handleSubmit = async (e: React.FormEvent) => {
		e.preventDefault()
		if (otp.length !== 5) return
		setIsVerifying(true)
		await onVerify(otp)
		setIsVerifying(false)
	}

	return (
		<Modal isOpen={isOpen} onClose={onClose} title="تایید شماره همراه" zIndex="z-[60]">
			<form onSubmit={handleSubmit} noValidate className="space-y-5">
				<p className="text-sm text-text-muted leading-relaxed">
					کد تایید ۵ رقمی به شماره{' '}
					<span className="font-bold text-primary dir-ltr inline-block">{phone}</span>{' '}
					ارسال شد. لطفاً کد را در کادر زیر وارد فرمایید.
				</p>

				<div className="space-y-2">
					<Input
						value={otp}
						onChange={(e) =>
							setOtp(toLatinDigits(e.target.value).replace(/\D/g, '').slice(0, 5))
						}
						placeholder="• • • • •"
						dir="ltr"
						maxLength={5}
						autoFocus
						className="text-center text-xl tracking-[0.5em] font-mono h-12"
						required
					/>
				</div>

				<div className="flex items-center justify-between text-xs text-text-muted">
					{countdown > 0 ? (
						<span>
							ارسال مجدد کد پس از{' '}
							<strong className="text-primary font-mono">
								{Math.floor(countdown / 60)}:
								{(countdown % 60).toString().padStart(2, '0')}
							</strong>
						</span>
					) : (
						<button
							type="button"
							onClick={onResendOtp}
							className="text-secondary font-medium hover:underline min-h-[44px]"
						>
							ارسال مجدد کد پیامکی
						</button>
					)}
				</div>

				<div className="sticky bottom-0 bg-surface pt-2">
					<Button
						type="submit"
						size="lg"
						className="w-full"
						isLoading={isVerifying}
						disabled={otp.length !== 5}
					>
						تایید و ثبت نهایی پرونده
					</Button>
				</div>
			</form>
		</Modal>
	)
}
