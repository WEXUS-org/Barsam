import { constructMetadata } from '@/lib/seo'
import { ArticleForm } from '@/components/modules/articles/ArticleForm'

export const metadata = constructMetadata({
	title: 'نگارش مقاله جدید',
	description: 'فرم ثبت و انتشار مقاله جدید در وبلاگ برسام بازرگان',
	noIndex: true,
})

export default function NewArticlePage() {
	return <ArticleForm />
}
