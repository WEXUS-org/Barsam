import { constructMetadata } from '@/lib/seo'
import { PlanForm } from '@/components/modules/plans/PlanForm'

export const metadata = constructMetadata({
	title: 'ایجاد طرح تسهیلاتی جدید',
	description: 'فرم ثبت و انتشار طرح جدید تسهیلاتی در سامانه',
	noIndex: true,
})

export default function NewPlanPage() {
	return <PlanForm />
}
