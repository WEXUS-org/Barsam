'use client'

import React, { useActionState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { createPlanAction, updatePlanAction } from '@/actions/plan.actions'
import { Input } from '@/components/ui/input'
import { Select } from '@/components/ui/select'
import { Button } from '@/components/ui/button'
import { toast } from 'sonner'
import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { IPlan } from '@/types/domain'

interface PlanFormProps {
	plan?: IPlan | null
}

export function PlanForm({ plan }: PlanFormProps) {
	const router = useRouter()
	const boundAction = plan
		? updatePlanAction.bind(null, plan._id)
		: createPlanAction

	const [state, formAction, isPending] = useActionState(boundAction, null)

	const [formData, setFormData] = React.useState({
		title: plan?.title || '',
		slug: plan?.slug || '',
		subtitle: plan?.subtitle || '',
		category: plan?.category || 'VEHICLE_LEASING',
		acceptanceStatus: plan?.acceptanceStatus || 'ACCEPTING',
		maxAmountTomans: plan?.maxAmountTomans?.toString() || '',
		maxAmountText: plan?.maxAmountText || '',
		minRepaymentMonths:
			plan?.minRepaymentMonths != null
				? plan.minRepaymentMonths.toString()
				: '',
		maxRepaymentMonths:
			plan?.maxRepaymentMonths != null
				? plan.maxRepaymentMonths.toString()
				: '',
		repaymentText: plan?.repaymentText || '',
		prepaymentText:
			plan?.prepaymentText || (plan ? 'مطابق ضوابط اعتبارسنجی' : ''),
		guaranteeText:
			plan?.guaranteeText || (plan ? 'مطابق ضوابط اعتبارسنجی' : ''),
		priority: (plan?.priority ?? 0).toString(),
		isActive: plan?.isActive ?? true,
		requiredDocuments: plan?.requiredDocuments?.join('\n') || '',
	})

	const handleChange = (
		e: React.ChangeEvent<
			HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
		>,
	) => {
		const { name, value, type } = e.target
		if (type === 'checkbox') {
			setFormData((prev) => ({
				...prev,
				[name]: (e.target as HTMLInputElement).checked,
			}))
		} else if (name === 'slug') {
			setFormData((prev) => ({
				...prev,
				slug: value.replace(/\s+/g, '-'),
			}))
		} else {
			setFormData((prev) => ({
				...prev,
				[name]: value,
			}))
		}
	}

	useEffect(() => {
		if (state?.message) {
			if (state.success) {
				toast.success(state.message)
				router.push('/plans')
				router.refresh()
			} else {
				toast.error(state.message)
			}
		}
	}, [state, router])

	return (
		<div className="rounded-3xl border border-gray-100 bg-white p-6 sm:p-8 shadow-sm">
			<div className="flex items-center justify-between border-b border-gray-100 pb-5 mb-6">
				<div>
					<h3 className="text-lg font-bold text-[#0B132B]">
						{plan ? 'ویرایش طرح تسهیلاتی' : 'ثبت طرح تسهیلاتی جدید'}
					</h3>
					<p className="text-xs text-gray-500 mt-0.5">
						{plan
							? 'ویرایش اطلاعات و شرایط اعتباری طرح'
							: 'اطلاعات و شرایط اعتباری طرح جدید را وارد نمایید'}
					</p>
				</div>
				<Link
					href="/plans"
					className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-gray-200 bg-white px-3.5 py-2 text-xs font-semibold text-gray-700 hover:bg-gray-50 transition"
				>
					<ArrowRight className="h-4 w-4" />
					<span>بازگشت به لیست طرح‌ها</span>
				</Link>
			</div>

			<form noValidate action={formAction} className="space-y-6">
				<div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
					<div>
						<label className="mb-1.5 block text-xs font-semibold text-gray-700">
							عنوان طرح
						</label>
						<Input
							name="title"
							value={formData.title}
							onChange={handleChange}
							placeholder="مثال: تسهیلات خرید خودرو اقساطی"
							hasError={!!state?.errors?.title}
							required
						/>
					</div>

					<div>
						<label className="mb-1.5 block text-xs font-semibold text-gray-700">
							شناسه یکتا (Slug انگلیسی)
						</label>
						<Input
							name="slug"
							dir="ltr"
							value={formData.slug}
							onChange={handleChange}
							placeholder="car-leasing-plan"
							hasError={!!state?.errors?.slug}
							required
						/>
					</div>

					<div className="sm:col-span-2">
						<label className="mb-1.5 block text-xs font-semibold text-gray-700">
							عنوان فرعی / توضیح کوتاه
						</label>
						<Input
							name="subtitle"
							value={formData.subtitle}
							onChange={handleChange}
							placeholder="ویژه اشخاص حقیقی و حقوقی با کارمزد مصوب"
							hasError={!!state?.errors?.subtitle}
							required
						/>
					</div>

					<div>
						<label className="mb-1.5 block text-xs font-semibold text-gray-700">
							دسته‌بندی طرح
						</label>
						<Select
							name="category"
							value={formData.category}
							onChange={handleChange}
							required
						>
							<option value="VEHICLE_LEASING">
								لیزینگ خودروهای سواری
							</option>
							<option value="WORKING_CAPITAL">
								سرمایه در گردش
							</option>
							<option value="COMMERCIAL_VEHICLE">
								خودروهای کار و تجاری
							</option>
							<option value="OTHER">طرح‌های اختصاصی</option>
						</Select>
					</div>

					<div>
						<label className="mb-1.5 block text-xs font-semibold text-gray-700">
							وضعیت پذیرش متقاضی
						</label>
						<Select
							name="acceptanceStatus"
							value={formData.acceptanceStatus}
							onChange={handleChange}
						>
							<option value="ACCEPTING">در حال پذیرش</option>
							<option value="PAUSED">توقف موقت</option>
							<option value="COMPLETED">تکمیل ظرفیت</option>
						</Select>
					</div>

					<div>
						<label className="mb-1.5 block text-xs font-semibold text-gray-700">
							سقف تسهیلات (به تومان - عددی)
						</label>
						<Input
							name="maxAmountTomans"
							type="number"
							dir="ltr"
							value={formData.maxAmountTomans}
							onChange={handleChange}
							placeholder="500000000"
							hasError={!!state?.errors?.maxAmountTomans}
							required
						/>
					</div>

					<div>
						<label className="mb-1.5 block text-xs font-semibold text-gray-700">
							نمایش متنی مبلغ
						</label>
						<Input
							name="maxAmountText"
							value={formData.maxAmountText}
							onChange={handleChange}
							placeholder="تا سقف ۵۰۰ میلیون تومان"
							hasError={!!state?.errors?.maxAmountText}
							required
						/>
					</div>

					<div>
						<label className="mb-1.5 block text-xs font-semibold text-gray-700">
							حداقل مدت بازپرداخت (ماه)
							<span className="text-gray-400 font-normal mr-1">
								(اختیاری در صورت درج حداکثر)
							</span>
						</label>
						<Input
							name="minRepaymentMonths"
							type="number"
							value={formData.minRepaymentMonths}
							onChange={handleChange}
							dir="ltr"
							placeholder="مثال: ۱۲"
							hasError={!!state?.errors?.minRepaymentMonths}
						/>
					</div>

					<div>
						<label className="mb-1.5 block text-xs font-semibold text-gray-700">
							حداکثر مدت بازپرداخت (ماه)
							<span className="text-gray-400 font-normal mr-1">
								(اختیاری در صورت درج حداقل)
							</span>
						</label>
						<Input
							name="maxRepaymentMonths"
							type="number"
							value={formData.maxRepaymentMonths}
							onChange={handleChange}
							dir="ltr"
							placeholder="مثال: ۳۶"
							hasError={!!state?.errors?.maxRepaymentMonths}
						/>
					</div>

					<div>
						<label className="mb-1.5 block text-xs font-semibold text-gray-700">
							نمایش متنی شرایط بازپرداخت
						</label>
						<Input
							name="repaymentText"
							value={formData.repaymentText}
							onChange={handleChange}
							placeholder="۱۲ الی ۳۶ ماهه با اقساط منعطف"
							hasError={!!state?.errors?.repaymentText}
							required
						/>
					</div>

					<div>
						<label className="mb-1.5 block text-xs font-semibold text-gray-700">
							پیش‌پرداخت / کارمزد
						</label>
						<Input
							name="prepaymentText"
							value={formData.prepaymentText}
							onChange={handleChange}
							placeholder="مثال: حداقل ۴۰ درصد ارزش خودرو یا طبق مصوبه"
							hasError={!!state?.errors?.prepaymentText}
							required
						/>
					</div>

					<div>
						<label className="mb-1.5 block text-xs font-semibold text-gray-700">
							نوع ضمانت
						</label>
						<Input
							name="guaranteeText"
							value={formData.guaranteeText}
							onChange={handleChange}
							placeholder="مثال: چک صیادی بنفش + اعتبارسنجی بانکی"
							hasError={!!state?.errors?.guaranteeText}
							required
						/>
					</div>

					<div>
						<label className="mb-1.5 block text-xs font-semibold text-gray-700">
							اولویت نمایش (عددی - بالاتر یعنی اولویت بیشتر)
						</label>
						<Input
							name="priority"
							type="number"
							value={formData.priority}
							onChange={handleChange}
							dir="ltr"
						/>
					</div>

					<div className="flex items-center pt-6">
						<label className="flex items-center gap-2 cursor-pointer text-xs font-semibold text-gray-700">
							<input
								type="checkbox"
								name="isActive"
								value="true"
								checked={formData.isActive}
								onChange={handleChange}
								className="h-4 w-4 rounded border-gray-300 text-[#0B132B] focus:ring-[#0B132B]"
							/>
							<span>طرح فعال و قابل نمایش باشد</span>
						</label>
					</div>

					<div className="sm:col-span-2">
						<label className="mb-1.5 block text-xs font-semibold text-gray-700">
							مدارک مورد نیاز (هر مدرک در یک سطر)
						</label>
						<textarea
							name="requiredDocuments"
							rows={3}
							value={formData.requiredDocuments}
							onChange={handleChange}
							placeholder="تصویر کارت ملی&#10;گواهی اشتغال به کار&#10;پرینت حساب بانکی ۳ ماهه"
							className="block w-full rounded-xl border border-gray-200 bg-white p-3 text-xs text-[#0B132B] placeholder:text-gray-400 focus:border-[#0B132B] focus:outline-none focus:ring-2 focus:ring-[#0B132B]/10"
						/>
					</div>
				</div>

				<div className="flex items-center justify-end gap-3 border-t border-gray-100 pt-5">
					<Link
						href="/plans"
						className="inline-flex min-h-[44px] items-center justify-center rounded-xl border border-gray-200 bg-white px-5 py-2.5 text-xs font-semibold text-gray-700 hover:bg-gray-50 transition"
					>
						انصراف
					</Link>
					<Button
						type="submit"
						variant="primary"
						isLoading={isPending}
						className="px-6"
					>
						{plan ? 'ذخیره تغییرات طرح' : 'ثبت و انتشار طرح'}
					</Button>
				</div>
			</form>
		</div>
	)
}
