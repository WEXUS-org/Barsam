import React from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { Calendar, Clock, ArrowLeft } from 'lucide-react'
import { formatJalaliDate } from '@/lib/utils'

interface ArticleCardProps {
	article: {
		_id: string
		title: string
		slug: string
		excerpt?: string
		summary?: string
		coverImage?: string | null
		coverImageUrl?: string | null
		publishedAt?: string | Date
		createdAt?: string | Date
		readTimeMinutes?: number
		readingTimeMinutes?: number
	}
}

export function ArticleCard({ article }: ArticleCardProps) {
	const publishedDate = article.publishedAt || article.createdAt || new Date()
	const coverImage = article.coverImage || article.coverImageUrl
	const excerpt = article.excerpt || article.summary || ''
	const readTime = article.readTimeMinutes || article.readingTimeMinutes || 5

	return (
		<article className="glass-crystal glass-crystal-hover rounded-3xl overflow-hidden flex flex-col justify-between">
			<div>
				{/* Cover Image or Thematic Banner */}
				<div className="relative aspect-[16/9] w-full bg-slate-50 overflow-hidden border-b border-slate-100">
					{coverImage ? (
						<Image
							src={coverImage}
							alt={article.title}
							fill
							className="object-cover transition-transform duration-500 hover:scale-105"
							sizes="(max-width: 768px) 100vw, (max-width: 1200px) 33vw, 360px"
						/>
					) : (
						<div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-primary/5 via-white to-secondary/10 text-primary font-bold text-sm px-4 text-center">
							{article.title}
						</div>
					)}
				</div>

				<div className="p-6">
					{/* Meta: Date & Read Time */}
					<div className="flex items-center gap-4 text-xs text-text-muted mb-3">
						<span className="flex items-center gap-1">
							<Calendar className="w-3.5 h-3.5 text-secondary" />
							<span>{formatJalaliDate(publishedDate)}</span>
						</span>
						<span className="flex items-center gap-1">
							<Clock className="w-3.5 h-3.5 text-secondary" />
							<span>{readTime} دقیقه مطالعه</span>
						</span>
					</div>

					{/* Title (h3 per semantic hierarchy) */}
					<h3 className="font-bold text-base sm:text-lg text-primary mb-2 leading-snug line-clamp-2">
						<Link
							href={`/articles/${article.slug || article._id}`}
							className="hover:text-secondary transition-colors"
						>
							{article.title}
						</Link>
					</h3>

					<p className="text-xs sm:text-sm text-text-muted leading-relaxed line-clamp-3">
						{excerpt}
					</p>
				</div>
			</div>

			<div className="px-6 pb-6 pt-2">
				<Link
					href={`/articles/${article.slug || article._id}`}
					className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-secondary hover:text-[#9A7D1C] transition-colors min-h-[44px]"
				>
					<span>مطالعه ادامه مقاله</span>
					<ArrowLeft className="w-4 h-4" />
				</Link>
			</div>
		</article>
	)
}
