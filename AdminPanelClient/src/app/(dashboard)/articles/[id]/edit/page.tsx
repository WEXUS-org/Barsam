import { notFound } from 'next/navigation'
import { serverFetch } from '@/lib/api-client'
import { constructMetadata } from '@/lib/seo'
import { IArticle } from '@/types/domain'
import { ArticleForm } from '@/components/modules/articles/ArticleForm'

export const metadata = constructMetadata({
	title: 'ویرایش مقاله',
	description: 'فرم ویرایش محتوای مقاله وبلاگ',
	noIndex: true,
})

interface PageProps {
	params: Promise<{
		id: string
	}>
}

export default async function EditArticlePage({ params }: PageProps) {
	const { id } = await params
	const { data: article, error } = await serverFetch<IArticle>(
		`/articles/admin/${id}`,
	)

	if (error || !article) {
		notFound()
	}

	return <ArticleForm article={article} />
}
