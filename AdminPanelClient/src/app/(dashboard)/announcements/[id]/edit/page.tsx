import { notFound } from 'next/navigation'
import { serverFetch } from '@/lib/api-client'
import { constructMetadata } from '@/lib/seo'
import { IAnnouncement } from '@/types/domain'
import { AnnouncementForm } from '@/components/modules/announcements/AnnouncementForm'

export const metadata = constructMetadata({
	title: 'ویرایش اطلاعیه رسمی',
	description: 'فرم ویرایش محتوای بخشنامه و اطلاعیه',
	noIndex: true,
})

interface PageProps {
	params: Promise<{
		id: string
	}>
}

export default async function EditAnnouncementPage({ params }: PageProps) {
	const { id } = await params
	const { data: announcement, error } = await serverFetch<IAnnouncement>(
		`/announcements/admin/${id}`,
	)

	if (error || !announcement) {
		notFound()
	}

	return <AnnouncementForm announcement={announcement} />
}
