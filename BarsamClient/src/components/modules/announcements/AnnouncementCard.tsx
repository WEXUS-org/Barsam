'use client'

import React, { useState } from 'react'
import { IAnnouncement } from '@/types/api'
import { formatJalaliDate } from '@/lib/utils'
import { Bell, Pin, Calendar, FileText, ArrowLeft } from 'lucide-react'
import { Modal } from '@/components/ui/modal'

interface AnnouncementCardProps {
	announcement: IAnnouncement
}

export function AnnouncementCard({ announcement }: AnnouncementCardProps) {
	const [isOpen, setIsOpen] = useState(false)
	const date = announcement.publishedAt || announcement.createdAt || new Date()
	const hasDetailedContent =
		announcement.content &&
		announcement.content.trim() !== '' &&
		announcement.content.trim() !== announcement.summary?.trim()

	return (
		<>
			<article className="bg-surface rounded-3xl p-6 sm:p-7 shadow-[0_10px_30px_-10px_rgba(11,19,43,0.05)] hover:shadow-xl border border-outline-variant/60 hover:border-outline-variant transition-all duration-300 flex flex-col justify-between h-full">
				<div className="space-y-4">
					<div className="flex items-center justify-between gap-3 text-xs sm:text-sm">
						<div className="flex items-center gap-2">
							{announcement.isPinned && (
								<span className="inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-0.5 rounded-full bg-secondary-container text-secondary">
									<Pin className="w-3 h-3" />
									مهم و فوری
								</span>
							)}
							<span className="flex items-center gap-1 text-xs text-text-muted">
								<Calendar className="w-3.5 h-3.5 text-secondary" />
								<span>{formatJalaliDate(date)}</span>
							</span>
						</div>
						{announcement.announcementNumber ? (
							<span className="text-[11px] font-mono text-text-muted bg-canvas px-2.5 py-1 rounded-md border border-outline-variant/60">
								{announcement.announcementNumber}
							</span>
						) : (
							<Bell className="w-4 h-4 text-text-muted" />
						)}
					</div>

					<div className="space-y-2">
						<h3 className="text-lg sm:text-xl font-bold leading-snug break-words text-[#0B132B] line-clamp-2 min-h-[3.25rem]">
							{announcement.title}
						</h3>
						<p className="text-xs sm:text-sm text-text-muted leading-relaxed break-words line-clamp-3">
							{announcement.summary || announcement.content}
						</p>
					</div>
				</div>

				<div className="mt-6 pt-4 border-t border-outline-variant/40 flex items-center justify-between">
					<button
						type="button"
						onClick={() => setIsOpen(true)}
						className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-secondary hover:text-secondary/80 transition-colors min-h-[44px] px-2 py-1 -ms-2 rounded-xl"
					>
						<FileText className="w-4 h-4" />
						<span>{hasDetailedContent ? 'مشاهده متن کامل بخشنامه' : 'مشاهده جزئیات اطلاعیه'}</span>
						<ArrowLeft className="w-3.5 h-3.5" />
					</button>
				</div>
			</article>

			{/* Full Content Modal */}
			<Modal
				isOpen={isOpen}
				onClose={() => setIsOpen(false)}
				title={announcement.title}
				className="max-w-2xl"
			>
				<div className="space-y-4">
					<div className="flex flex-wrap items-center justify-between gap-2 p-3 bg-canvas rounded-xl text-xs text-text-muted border border-outline-variant/40">
						<span className="flex items-center gap-1.5">
							<Calendar className="w-4 h-4 text-secondary" />
							<span>تاریخ انتشار: {formatJalaliDate(date)}</span>
						</span>
						{announcement.announcementNumber && (
							<span className="font-mono bg-surface px-2.5 py-1 rounded border border-outline-variant/60">
								شماره بخشنامه: {announcement.announcementNumber}
							</span>
						)}
					</div>

					{announcement.summary && (
						<div className="p-4 bg-surface-container rounded-2xl border border-outline-variant/50">
							<p className="text-xs sm:text-sm font-medium text-text-muted leading-relaxed">
								{announcement.summary}
							</p>
						</div>
					)}

					<div className="text-xs sm:text-sm text-primary leading-loose whitespace-pre-line space-y-3 break-words">
						{announcement.content || announcement.summary}
					</div>

					<div className="pt-4 border-t border-outline-variant/40 flex justify-end">
						<button
							type="button"
							onClick={() => setIsOpen(false)}
							className="min-h-[44px] px-6 rounded-full bg-primary text-white text-xs sm:text-sm font-medium hover:bg-primary/90 transition-colors"
						>
							بستن
						</button>
					</div>
				</div>
			</Modal>
		</>
	)
}
