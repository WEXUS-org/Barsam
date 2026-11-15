import { constructMetadata } from '@/lib/seo'
import { AnnouncementForm } from '@/components/modules/announcements/AnnouncementForm'

export const metadata = constructMetadata({
	title: 'انتشار اطلاعیه جدید',
	description: 'فرم ثبت و انتشار اطلاعیه رسمی جدید',
	noIndex: true,
})

export default function NewAnnouncementPage() {
	return <AnnouncementForm />
}
