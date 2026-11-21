import { redirect } from 'next/navigation'
import { serverFetch } from '@/lib/api-client'
import { constructMetadata } from '@/lib/seo'
import { IBanner } from '@/types/domain'
import { BannerForm } from '@/components/modules/banners/BannerForm'

export const metadata = constructMetadata({
	title: 'افزودن اسلایدر بنر جدید',
	description: 'ایجاد اسلاید جدید برای هدر صفحه اصلی',
	noIndex: true,
})

export default async function NewBannerPage() {
	const { data } = await serverFetch<IBanner[]>('/banners/admin/all')
	const banners: IBanner[] = data || []

	if (banners.length >= 5) {
		redirect('/banners')
	}

	return <BannerForm currentCount={banners.length} />
}
