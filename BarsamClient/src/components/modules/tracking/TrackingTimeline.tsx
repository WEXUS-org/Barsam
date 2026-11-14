import * as React from 'react'
import { CheckCircle2, Clock, AlertCircle, XCircle } from 'lucide-react'

interface TrackingTimelineProps {
	timelineStep: number
	status: string
}

export function TrackingTimeline({ timelineStep, status }: TrackingTimelineProps) {
	const isRejected = status === 'REJECTED'
	const isCancelled = status === 'CANCELLED'

	const steps = [
		{ id: 1, title: 'ثبت اولیه پرونده', desc: 'اطلاعات در سامانه ثبت گردید' },
		{ id: 2, title: 'بررسی کارشناس اعتباری', desc: 'در حال تطبیق مستندات مالی' },
		{ id: 3, title: 'استعلام اعتباری و مدارک', desc: 'استعلام بانکی و احراز هویت' },
		{ id: 4, title: 'انعقاد قرارداد و تخصیص', desc: 'تایید نهایی و مراجعه به شعبه' },
	]

	if (isRejected || isCancelled) {
		return (
			<div className="w-full py-6">
				<div className="p-6 rounded-2xl bg-danger/10 border border-danger/30 flex items-center gap-4 text-start">
					<XCircle className="w-8 h-8 text-danger shrink-0" />
					<div>
						<h4 className="font-bold text-base text-danger">
							{isRejected ? 'پرونده رد شد' : 'پرونده لغو شد'}
						</h4>
						<p className="text-xs text-text-muted mt-1 leading-relaxed">
							{isRejected
								? 'پرونده شما در ارزیابی اعتباری یا انطباق مدارک رد شده است. جهت کسب اطلاعات بیشتر با کارشناسان پشتیبانی تماس حاصل فرمایید.'
								: 'این پرونده بر اساس درخواست متقاضی یا انقضای زمان لغو گردید.'}
						</p>
					</div>
				</div>
			</div>
		)
	}

	return (
		<div className="w-full py-6">
			<div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 relative">
				{steps.map((step) => {
					const isDone = timelineStep > step.id
					const isCurrent = timelineStep === step.id

					return (
						<div
							key={step.id}
							className={`p-4 rounded-2xl border transition-all text-start ${
								isCurrent
									? 'bg-secondary/10 border-secondary text-primary'
									: isDone
										? 'bg-tertiary/10 border-tertiary text-primary'
										: 'bg-canvas border-outline-variant/60 text-text-muted'
							}`}
						>
							<div className="flex items-center gap-2 mb-2">
								{isDone ? (
									<CheckCircle2 className="w-5 h-5 text-tertiary shrink-0" />
								) : isCurrent ? (
									<Clock className="w-5 h-5 text-secondary animate-pulse shrink-0" />
								) : (
									<div className="w-5 h-5 rounded-full border border-outline flex items-center justify-center text-xs shrink-0">
										{step.id}
									</div>
								)}
								<span className="font-bold text-sm">{step.title}</span>
							</div>
							<p className="text-xs text-text-muted leading-relaxed">{step.desc}</p>
						</div>
					)
				})}
			</div>
		</div>
	)
}
