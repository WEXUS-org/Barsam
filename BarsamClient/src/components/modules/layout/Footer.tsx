'use client'

import React from 'react'
import Link from 'next/link'
import { Landmark, Phone, Mail, MapPin, ShieldCheck } from 'lucide-react'
import { useApplicationModal } from '@/context/ApplicationModalContext'
import { OFFICIAL_SOCIAL_NETWORKS } from '@/components/common/SocialIcons'

export function Footer() {
	const { openModal } = useApplicationModal()
	return (
		<footer className="bg-surface border-t border-outline-variant/60 pt-12 sm:pt-16 pb-12 mt-6 sm:mt-8">
			<div className="max-w-[1120px] mx-auto px-4 sm:px-6">
				<div className="grid grid-cols-1 md:grid-cols-4 gap-8 pb-12 border-b border-outline-variant/40">
					{/* Brand Column */}
					<div className="space-y-4 md:col-span-1">
						<div className="flex items-center gap-3">
							<img
								src="/logo.jpg"
								alt="لوگوی برسام بازرگان ایرانیان"
								className="w-10 h-10 rounded-xl object-cover shadow-xs border border-outline-variant/60"
							/>
							<span className="font-extrabold text-lg text-primary">
								برسام بازرگان ایرانیان
							</span>
						</div>
						<p className="text-xs text-text-muted leading-relaxed">
							ارائه دهنده خدمات تسهیلات مالی و لیزینگ انواع خودروهای سواری، کار و
							تجاری با شفافیت کامل، کارمزد مصوب و فرآیند سریع آنلاین.
						</p>
						<div className="flex items-center gap-2 text-xs text-secondary font-medium">
							<ShieldCheck className="w-4 h-4" />
							<span>فعالیت تحت نظارت و با رعایت کلیه ضوابط قانونی</span>
						</div>
					</div>

					{/* Navigation Links */}
					<div className="space-y-3">
						<h3 className="font-bold text-sm text-primary">دسترسی سریع</h3>
						<ul className="space-y-2 text-xs text-text-muted">
							<li>
								<Link
									href="/plans"
									className="hover:text-primary transition-colors py-1 inline-block"
								>
									طرح‌های تسهیلاتی
								</Link>
							</li>
							{/* Temporarily commented out tracking link per user request */}
							{/* <li>
								<Link
									href="/tracking"
									className="hover:text-primary transition-colors py-1 inline-block"
								>
									پیگیری وضعیت پرونده
								</Link>
							</li> */}
							<li>
								<Link
									href="/articles"
									className="hover:text-primary transition-colors py-1 inline-block"
								>
									مقالات و راهنمای تسهیلات
								</Link>
							</li>
							<li>
								<Link
									href="/announcements"
									className="hover:text-primary transition-colors py-1 inline-block"
								>
									اخبار و اطلاعیه‌های رسمی
								</Link>
							</li>
						</ul>
					</div>

					{/* Company & Support */}
					<div className="space-y-3">
						<h3 className="font-bold text-sm text-primary">اطلاعات برسام</h3>
						<ul className="space-y-2 text-xs text-text-muted">
							<li>
								<Link
									href="/about"
									className="hover:text-primary transition-colors py-1 inline-block"
								>
									درباره برسام بازرگان
								</Link>
							</li>
							<li>
								<Link
									href="/contact"
									className="hover:text-primary transition-colors py-1 inline-block"
								>
									تماس با کارشناسان
								</Link>
							</li>
							<li>
								<button
									type="button"
									onClick={() => openModal()}
									className="hover:text-primary transition-colors py-1 inline-block text-start cursor-pointer"
								>
									ثبت نام و درخواست اولیه
								</button>
							</li>
						</ul>
					</div>

					{/* Contact Details */}
					<div className="space-y-3">
						<h3 className="font-bold text-sm text-primary">ارتباط با ما</h3>
						<ul className="space-y-2.5 text-xs text-text-muted">
							<li className="flex items-start gap-2">
								<Phone className="w-4 h-4 text-secondary shrink-0 mt-0.5" />
								<div className="space-y-1.5 text-start w-full">
									<div>
										<span className="text-[10px] text-text-muted block">خط ویژه سازمانی:</span>
										<a
											href="tel:02191098183"
											className="font-bold text-primary hover:text-secondary transition-colors dir-ltr inline-block text-sm"
										>
											021-91098183
										</a>
									</div>
									<div>
										<span className="text-[10px] text-text-muted block">خطوط مستقیم دفتر:</span>
										<div className="flex items-center gap-2 text-[11px] dir-ltr text-text-muted">
											<a href="tel:02165543605" className="hover:text-secondary transition-colors">
												021-65543605
											</a>
											<span>-</span>
											<a href="tel:02165542791" className="hover:text-secondary transition-colors">
												021-65542791
											</a>
										</div>
									</div>
									<div>
										<span className="text-[10px] text-text-muted block">خطوط همراه کارشناسان:</span>
										<div className="flex flex-wrap items-center gap-2 text-[11px] dir-ltr text-text-muted">
											<a href="tel:09001271339" className="hover:text-secondary transition-colors">
												09001271339
											</a>
											<span>•</span>
											<a href="tel:09001271349" className="hover:text-secondary transition-colors">
												09001271349
											</a>
											<span>•</span>
											<a href="tel:09001271346" className="hover:text-secondary transition-colors">
												09001271346
											</a>
										</div>
									</div>
								</div>
							</li>
							<li className="flex items-center gap-2">
								<Mail className="w-4 h-4 text-secondary shrink-0" />
								<span>info@barsamco.ir</span>
							</li>
							<li className="flex items-start gap-2">
								<MapPin className="w-4 h-4 text-secondary shrink-0 mt-0.5" />
								<div className="space-y-1 leading-relaxed">
									<a
										href="https://www.google.com/maps?q=35.698467,50.993759&ll=35.698467,50.993759&z=16"
										target="_blank"
										rel="noopener noreferrer"
										className="hover:text-primary transition-colors inline-block"
									>
										تهران، اندیشه، فاز 2، بلوار ولایت، خیابان گل میخک، پلاک 1
									</a>
								</div>
							</li>
						</ul>
					</div>
				</div>

				{/* Bottom Bar */}
				<div className="pt-8 flex flex-col sm:flex-row items-center justify-between text-xs text-text-muted gap-4">
					<p>
						© {new Date().getFullYear()} شرکت برسام بازرگان ایرانیان. تمامی حقوق محفوظ
						است.
					</p>

					<div className="flex items-center gap-3">
						<span className="text-xs text-text-muted hidden sm:inline">
							شبکه‌های اجتماعی رسمی:
						</span>
						<div className="flex items-center gap-2">
							{OFFICIAL_SOCIAL_NETWORKS.map((social) => {
								const Icon = social.icon
								return (
									<a
										key={social.id}
										href={social.url}
										target="_blank"
										rel="noopener noreferrer"
										title={`${social.title} (${social.handle})`}
										className="w-8 h-8 rounded-xl flex items-center justify-center bg-canvas hover:bg-surface border border-outline-variant/60 hover:border-secondary transition-all shadow-xs text-primary hover:text-secondary group"
										aria-label={social.title}
									>
										<Icon className="w-4 h-4 transition-transform group-hover:scale-110" />
									</a>
								)
							})}
						</div>
					</div>
				</div>
			</div>
		</footer>
	)
}
