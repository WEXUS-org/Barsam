import { notFound } from 'next/navigation'
import Link from 'next/link'
import Image from 'next/image'
import { Metadata } from 'next'
import { serverFetch } from '@/lib/api-client'
import { constructMetadata } from '@/lib/seo'
import { JsonLd } from '@/components/common/JsonLd'
import { formatJalaliDate } from '@/lib/utils'
import { Calendar, Clock, ArrowRight } from 'lucide-react'

interface ArticlePageProps {
	params: Promise<{ slug: string }>
}

export async function generateMetadata({ params }: ArticlePageProps): Promise<Metadata> {
	const { slug } = await params
	const { data: article } = await serverFetch<any>(`/articles/${slug}`)

	if (!article) {
		return constructMetadata({ title: 'مقاله یافت نشد' })
	}

	return constructMetadata({
		title: article.title,
		description: article.excerpt || article.summary || article.content?.slice(0, 150),
		canonicalUrl: `${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/articles/${slug}`,
	})
}

export default async function ArticleDetailPage({ params }: ArticlePageProps) {
	const { slug } = await params
	const { data: article } = await serverFetch<any>(`/articles/${slug}`)

	if (!article) {
		notFound()
	}

	const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'
	const publishedDate = article.publishedAt || article.createdAt || new Date()
	const coverImage = article.coverImage || article.coverImageUrl
	const excerpt = article.excerpt || article.summary
	const readTime = article.readTimeMinutes || article.readingTimeMinutes || 5

	const articleSchema = {
		'@context': 'https://schema.org',
		'@type': 'Article',
		headline: article.title,
		description: excerpt,
		datePublished: publishedDate,
		publisher: {
			'@type': 'Organization',
			name: 'برسام بازرگان ایرانیان',
			url: appUrl,
		},
	}

	const breadcrumbSchema = {
		'@context': 'https://schema.org',
		'@type': 'BreadcrumbList',
		itemListElement: [
			{
				'@type': 'ListItem',
				position: 1,
				name: 'صفحه اصلی',
				item: appUrl,
			},
			{
				'@type': 'ListItem',
				position: 2,
				name: 'مقالات',
				item: `${appUrl}/articles`,
			},
			{
				'@type': 'ListItem',
				position: 3,
				name: article.title,
				item: `${appUrl}/articles/${slug}`,
			},
		],
	}

	return (
		<div className="max-w-[800px] mx-auto px-4 sm:px-6 pt-10 md:pt-14 pb-6 sm:pb-8 md:pb-10">
			<JsonLd data={[articleSchema, breadcrumbSchema]} />

			<div className="mb-8">
				<Link
					href="/articles"
					className="inline-flex items-center gap-1.5 text-xs sm:text-sm text-text-muted hover:text-primary transition-colors min-h-[44px]"
				>
					<ArrowRight className="w-4 h-4" />
					<span>بازگشت به مقالات</span>
				</Link>
			</div>

			<header className="mb-8">
				<div className="flex items-center gap-4 text-xs text-text-muted mb-4">
					<span className="flex items-center gap-1">
						<Calendar className="w-3.5 h-3.5 text-secondary" />
						<span>{formatJalaliDate(publishedDate)}</span>
					</span>
					<span className="flex items-center gap-1">
						<Clock className="w-3.5 h-3.5 text-secondary" />
						<span>{readTime} دقیقه مطالعه</span>
					</span>
				</div>

				<h1 className="text-2xl sm:text-3xl md:text-4xl font-extrabold text-primary leading-tight mb-6">
					{article.title}
				</h1>

				{excerpt && (
					<p className="text-sm sm:text-base text-text-muted leading-relaxed font-medium bg-surface p-4 sm:p-5 rounded-2xl border border-outline-variant/60">
						{excerpt}
					</p>
				)}
			</header>

			{coverImage && (
				<div className="relative aspect-[16/9] w-full rounded-3xl overflow-hidden mb-8 shadow-sm">
					<Image
						src={coverImage}
						alt={article.title}
						fill
						priority
						className="object-cover"
						sizes="(max-width: 800px) 100vw, 800px"
					/>
				</div>
			)}

			<div className="prose prose-slate max-w-none text-primary text-sm sm:text-base leading-loose space-y-4 whitespace-pre-line">
				<div dangerouslySetInnerHTML={{ __html: article.content || '' }} />
			</div>
		</div>
	)
}
