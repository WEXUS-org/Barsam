'use client'

import React, { useState } from 'react'
import { IAnnouncement } from '@/types/api'
import { formatJalaliDate, getJalaliDateParts } from '@/lib/utils'
import { Pin, Calendar, FileText, ArrowLeft, ShieldCheck } from 'lucide-react'
import { Modal } from '@/components/ui/modal'

interface AnnouncementTimelineItemProps {
	announcement: IAnnouncement
	isFirst?: boolean
	isLast?: boolean
}

export function AnnouncementTimelineItem({
	announcement,
	isFirst = false,
	isLast = false,
}: AnnouncementTimelineItemProps) {
	const [isOpen, setIsOpen] = useState(false)
	const date = announcement.publishedAt || announcement.createdAt || new Date()
	const dateParts = getJalaliDateParts(date)
	const hasDetailedContent =
		announcement.content &&
		announcement.content.trim() !== '' &&
		announcement.content.trim() !== announcement.summary?.trim()

	return (
		<>
			<div className="relative flex items-start gap-4 sm:gap-6 group">
				{/* Timeline Vertical Axis Line (Desktop/Tablet) */}
				<div className="hidden sm:flex flex-col items-center self-stretch shrink-0">
					{/* Top connecting line */}
					<div
						className={`w-0.5 grow transition-colors duration-300 ${
							isFirst
								? 'bg-gradient-to-t from-[#D4AF37] to-transparent'
								: 'bg-[#D4AF37]/30 group-hover:bg-[#D4AF37]/60'
						}`}
					/>

					{/* Date Stamp Node on the axis */}
					<div
						className={`relative z-10 flex flex-col items-center justify-center w-14 h-16 rounded-2xl bg-white/95 border transition-all duration-300 shadow-crystal ${
							announcement.isPinned
								? 'border-secondary shadow-[0_0_15px_rgba(212,175,55,0.25)] ring-2 ring-secondary/20'
								: 'border-slate-200/90 group-hover:border-secondary/40'
						}`}
					>
						<span className="text-base font-black text-primary leading-none">
							{dateParts.day}
						</span>
						<span className="text-[11px] font-bold text-secondary mt-1 leading-none">
							{dateParts.month}
						</span>
					</div>

					{/* Bottom connecting line */}
					<div
						className={`w-0.5 grow transition-colors duration-300 ${
							isLast
								? 'bg-gradient-to-b from-[#D4AF37]/30 to-transparent'
								: 'bg-[#D4AF37]/30 group-hover:bg-[#D4AF37]/60'
						}`}
					/>
				</div>

				{/* Main Announcement Card */}
				<article
					onClick={() => setIsOpen(true)}
					className={`flex-1 min-w-0 glass-crystal glass-crystal-hover rounded-3xl p-5 sm:p-7 relative transition-all duration-300 cursor-pointer ${
						announcement.isPinned
							? 'border-r-4 border-r-secondary shadow-[0_12px_32px_-10px_rgba(212,175,55,0.15)]'
							: ''
					}`}
				>
					{/* Header: Badges & Mobile Date */}
					<div className="flex flex-wrap items-center justify-between gap-3 mb-4">
						<div className="flex flex-wrap items-center gap-2">
							{announcement.isPinned && (
								<span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold gold-shine-badge shadow-xs">
									<Pin className="w-3.5 h-3.5 text-[#D4AF37] fill-[#D4AF37]" />
									<span>مهم و فوری</span>
								</span>
							)}
							<span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-slate-100/90 text-slate-700 border border-slate-200/60">
								<FileText className="w-3.5 h-3.5 text-secondary" />
								<span>ابلاغیه رسمی</span>
							</span>
						</div>

						{/* Mobile Jalali Date Stamp */}
						<span className="flex sm:hidden items-center gap-1.5 text-xs text-text-muted bg-white/70 px-3 py-1 rounded-full border border-slate-200/70">
							<Calendar className="w-3.5 h-3.5 text-secondary" />
							<span>{formatJalaliDate(date)}</span>
						</span>

						{/* Desktop Year Indicator */}
						<span className="hidden sm:inline-block text-xs font-mono text-text-muted bg-white/60 px-2.5 py-0.5 rounded-lg border border-slate-200/60">
							سال {dateParts.year}
						</span>
					</div>

					{/* Title & Excerpt */}
					<div className="space-y-2 mb-5">
						<h2 className="text-base sm:text-lg md:text-xl font-bold leading-snug break-words text-primary group-hover:text-secondary transition-colors">
							{announcement.title}
						</h2>
						<p className="text-xs sm:text-sm text-text-muted leading-relaxed break-words line-clamp-2 sm:line-clamp-3">
							{announcement.summary || announcement.content}
						</p>
					</div>

					{/* Card Footer: Secretariat label + CTA Button */}
					<div className="pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
						<div className="flex items-center gap-1.5 text-xs text-text-muted">
							<ShieldCheck className="w-4 h-4 text-secondary shrink-0" />
							<span>صادره از دبیرخانه و روابط عمومی برسام</span>
						</div>

						<button
							type="button"
							onClick={(e) => {
								e.stopPropagation()
								setIsOpen(true)
							}}
							className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-secondary hover:text-[#9A7D1C] bg-white/90 hover:bg-white px-3.5 py-2 rounded-xl border border-slate-200/80 shadow-xs transition-all cursor-pointer group-hover:border-secondary/40"
						>
							<FileText className="w-4 h-4" />
							<span>
								{hasDetailedContent
									? 'مطالعه متن کامل بخشنامه'
									: 'مشاهده جزئیات ابلاغیه'}
							</span>
							<ArrowLeft className="w-3.5 h-3.5 transition-transform group-hover:-translate-x-1" />
						</button>
					</div>
				</article>
			</div>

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
						{announcement.isPinned && (
							<span className="inline-flex items-center gap-1 text-xs font-bold text-amber-700 bg-amber-50 px-2.5 py-0.5 rounded-full">
								<Pin className="w-3 h-3 text-secondary fill-secondary" />
								<span>ابلاغیه با اولویت بالا</span>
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
							className="min-h-[44px] px-6 rounded-full bg-primary text-white text-xs sm:text-sm font-medium hover:bg-primary/90 transition-colors cursor-pointer"
						>
							بستن
						</button>
					</div>
				</div>
			</Modal>
		</>
	)
}
