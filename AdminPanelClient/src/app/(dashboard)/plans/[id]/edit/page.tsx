import { notFound } from 'next/navigation'
import { serverFetch } from '@/lib/api-client'
import { constructMetadata } from '@/lib/seo'
import { IPlan } from '@/types/domain'
import { PlanForm } from '@/components/modules/plans/PlanForm'

export const metadata = constructMetadata({
	title: 'ویرایش طرح تسهیلاتی',
	description: 'فرم ویرایش شرایط و سقف طرح تسهیلاتی',
	noIndex: true,
})

interface PageProps {
	params: Promise<{
		id: string
	}>
}

export default async function EditPlanPage({ params }: PageProps) {
	const { id } = await params
	const { data: plan, error } = await serverFetch<IPlan>(`/plans/${id}`)

	if (error || !plan) {
		notFound()
	}

	return <PlanForm plan={plan} />
}
