'use client'

import React, { useState } from 'react'
import { IContact, ContactStatus } from '@/types/domain'
import { Badge } from '@/components/ui/badge'
import { ContactMessageModal } from './ContactMessageModal'
import { formatJalaliDate } from '@/lib/utils'
import { Edit3 } from 'lucide-react'

interface ContactTableProps {
	contacts: IContact[]
}

const statusMap: Record<
	ContactStatus,
	{ label: string; variant: 'info' | 'warning' | 'success' | 'default' }
> = {
	PENDING: { label: 'در انتظار بررسی', variant: 'warning' },
	IN_PROGRESS: { label: 'در حال پیگیری', variant: 'info' },
	RESOLVED: { label: 'پاسخ داده شده', variant: 'success' },
	CLOSED: { label: 'بسته شده', variant: 'default' },
}

const subjectLabels: Record<string, string> = {
	'leasing-plans': 'طرح‌های تسهیلاتی',
	tracking: 'پیگیری پرونده',
	partnership: 'همکاری تجاری',
	collaboration: 'همکاری تجاری',
	complaints: 'شکایات و انتقادات',
	other: 'سایر موضوعات',
}

export function ContactTable({ contacts }: ContactTableProps) {
	const [selectedContact, setSelectedContact] = useState<IContact | null>(
		null,
	)
	const [modalOpen, setModalOpen] = useState(false)

	const handleOpenModal = (contact: IContact) => {
		setSelectedContact(contact)
		setModalOpen(true)
	}

	if (contacts.length === 0) {
		return (
			<div className="rounded-3xl border border-gray-100 bg-white p-12 text-center text-gray-500 shadow-sm">
				هیچ پیامی در این بخش یافت نشد.
			</div>
		)
	}

	return (
		<>
			{/* Desktop Table View (>= md) */}
			<div className="hidden md:block overflow-x-auto rounded-3xl border border-gray-100 bg-white shadow-sm">
				<table className="min-w-full divide-y divide-gray-100 text-sm">
					<thead className="bg-[#F8FAFC]">
						<tr>
							<th className="px-5 py-4 text-start font-semibold text-gray-500 text-xs">
								نام فرستنده
							</th>
							<th className="px-5 py-4 text-start font-semibold text-gray-500 text-xs">
								شماره تماس
							</th>
							<th className="px-5 py-4 text-start font-semibold text-gray-500 text-xs">
								موضوع
							</th>
							<th className="px-5 py-4 text-start font-semibold text-gray-500 text-xs">
								متن پیام
							</th>
							<th className="px-5 py-4 text-start font-semibold text-gray-500 text-xs">
								تاریخ ثبت
							</th>
							<th className="px-5 py-4 text-start font-semibold text-gray-500 text-xs">
								وضعیت
							</th>
							<th className="px-5 py-4 text-end font-semibold text-gray-500 text-xs">
								اقدام
							</th>
						</tr>
					</thead>
					<tbody className="divide-y divide-gray-100 bg-white">
						{contacts.map((contact) => {
							const st = statusMap[contact.status] || {
								label: contact.status,
								variant: 'default',
							}
							return (
								<tr
									key={contact._id}
									className="hover:bg-gray-50/70 transition"
								>
									<td className="px-5 py-4 font-bold text-gray-900 text-xs">
										{contact.fullName}
									</td>
									<td
										className="px-5 py-4 font-mono text-xs text-gray-600"
										dir="ltr"
									>
										{contact.phone}
									</td>
									<td className="px-5 py-4 text-xs text-gray-600">
										{subjectLabels[contact.subject] ||
											contact.subject}
									</td>
									<td className="px-5 py-4 text-xs text-gray-500 max-w-xs truncate">
										{contact.message}
									</td>
									<td className="px-5 py-4 text-xs text-gray-400">
										{formatJalaliDate(contact.createdAt)}
									</td>
									<td className="px-5 py-4">
										<Badge variant={st.variant}>
											{st.label}
										</Badge>
									</td>
									<td className="px-5 py-4 text-end">
										<button
											type="button"
											onClick={() =>
												handleOpenModal(contact)
											}
											className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl px-3 py-1.5 text-xs font-semibold text-[#0B132B] hover:bg-gray-100 transition"
											aria-label="بررسی پیام تماس"
										>
											<Edit3 className="h-4 w-4 ms-1" />
											<span>بررسی</span>
										</button>
									</td>
								</tr>
							)
						})}
					</tbody>
				</table>
			</div>

			{/* Mobile Stacked Card View (< md) */}
			<div className="grid grid-cols-1 gap-3 md:hidden">
				{contacts.map((contact) => {
					const st = statusMap[contact.status] || {
						label: contact.status,
						variant: 'default',
					}
					return (
						<div
							key={contact._id}
							className="rounded-3xl border border-gray-100 bg-white p-5 shadow-sm"
						>
							<div className="flex items-center justify-between border-b border-gray-100 pb-3">
								<div>
									<h4 className="font-bold text-sm text-[#0B132B]">
										{contact.fullName}
									</h4>
									<p
										className="font-mono text-xs text-gray-400 mt-0.5"
										dir="ltr"
									>
										{contact.phone}
									</p>
								</div>
								<Badge variant={st.variant}>{st.label}</Badge>
							</div>

							<div className="py-3 text-xs space-y-2">
								<div>
									<span className="text-gray-400">
										موضوع:{' '}
									</span>
									<span className="font-semibold text-gray-700">
										{subjectLabels[contact.subject] ||
											contact.subject}
									</span>
								</div>
								<div className="rounded-xl bg-gray-50 p-3 text-gray-700 leading-relaxed line-clamp-3">
									{contact.message}
								</div>
								<p className="text-[11px] text-gray-400 text-end">
									{formatJalaliDate(contact.createdAt)}
								</p>
							</div>

							<div className="border-t border-gray-100 pt-3 flex items-center justify-end">
								<button
									type="button"
									onClick={() => handleOpenModal(contact)}
									className="w-full inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl bg-gray-50 px-3 py-2 text-xs font-bold text-[#0B132B] hover:bg-gray-100 transition"
								>
									<Edit3 className="h-4 w-4" />
									<span>مشاهده و تعیین وضعیت پاسخ</span>
								</button>
							</div>
						</div>
					)
				})}
			</div>

			<ContactMessageModal
				contact={selectedContact}
				isOpen={modalOpen}
				onClose={() => setModalOpen(false)}
			/>
		</>
	)
}
