import { notFound } from 'next/navigation'
import { serverFetch } from '@/lib/api-client'
import { constructMetadata } from '@/lib/seo'
import { IBanner } from '@/types/domain'
import { BannerForm } from '@/components/modules/banners/BannerForm'

export const metadata = constructMetadata({
	title: 'ویرایش اسلایدر بنر',
	description: 'ویرایش تنظیمات اسلاید هدر صفحه اصلی',
	noIndex: true,
})

interface EditBannerPageProps {
	params: Promise<{
		id: string
	}>
}

export default async function EditBannerPage({ params }: EditBannerPageProps) {
	const { id } = await params
	const { data: banner, error } = await serverFetch<IBanner>(
		`/banners/admin/${id}`,
	)

	if (error || !banner) {
		notFound()
	}

	return <BannerForm banner={banner} />
}
