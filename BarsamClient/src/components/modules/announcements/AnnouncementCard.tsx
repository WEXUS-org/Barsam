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
			<article
				onClick={() => setIsOpen(true)}
				className={`glass-crystal glass-crystal-hover rounded-3xl p-6 sm:p-7 flex flex-col justify-between h-full cursor-pointer transition-all duration-300 ${
					announcement.isPinned
						? 'border-r-4 border-r-secondary shadow-[0_10px_28px_-10px_rgba(212,175,55,0.18)]'
						: ''
				}`}
			>
				<div className="space-y-4">
					<div className="flex items-center justify-between gap-3 text-xs sm:text-sm">
						<div className="flex flex-wrap items-center gap-2">
							{announcement.isPinned && (
								<span className="inline-flex items-center gap-1 text-xs font-bold px-2.5 py-0.5 rounded-full gold-shine-badge shadow-xs">
									<Pin className="w-3 h-3 text-[#D4AF37] fill-[#D4AF37]" />
									مهم و فوری
								</span>
							)}
							<span className="inline-flex items-center gap-1.5 text-xs text-text-muted bg-white/70 px-2.5 py-1 rounded-lg border border-slate-200/60 font-medium">
								<Calendar className="w-3.5 h-3.5 text-secondary" />
								<span>{formatJalaliDate(date)}</span>
							</span>
						</div>
						<div className="p-1.5 rounded-lg bg-slate-100/80 text-text-muted">
							<Bell className="w-3.5 h-3.5 text-secondary" />
						</div>
					</div>

					<div className="space-y-2">
						<h3 className="text-base sm:text-lg font-bold leading-snug break-words text-[#0B132B] line-clamp-2 min-h-[3rem] group-hover:text-secondary transition-colors">
							{announcement.title}
						</h3>
						<p className="text-xs sm:text-sm text-text-muted leading-relaxed break-words line-clamp-3">
							{announcement.summary || announcement.content}
						</p>
					</div>
				</div>

				<div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between">
					<span className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-secondary hover:text-[#9A7D1C] transition-colors min-h-[40px]">
						<FileText className="w-4 h-4" />
						<span>{hasDetailedContent ? 'مشاهده متن کامل بخشنامه' : 'مشاهده جزئیات اطلاعیه'}</span>
						<ArrowLeft className="w-3.5 h-3.5" />
					</span>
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
