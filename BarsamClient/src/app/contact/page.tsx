import { constructMetadata } from '@/lib/seo'
import { JsonLd } from '@/components/common/JsonLd'
import { ContactForm } from '@/components/modules/contact/ContactForm'
import { Phone, MapPin, Clock, Navigation, Share2, ExternalLink } from 'lucide-react'
import { OFFICIAL_SOCIAL_NETWORKS } from '@/components/common/SocialIcons'

export const metadata = constructMetadata({
	title: 'تماس با کارشناسان و امور مشتریان',
	description:
		'راه‌های ارتباطی مستقیم، نشانی، ساعات کاری و ارسال پیام آنلاین به کارشناسان اعتبارسنجی و تسهیلات شرکت برسام بازرگان ایرانیان.',
	canonicalUrl: `${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/contact`,
})

export default function ContactPage() {
	const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'

	const contactSchema = {
		'@context': 'https://schema.org',
		'@type': 'ContactPage',
		name: 'تماس با برسام بازرگان ایرانیان',
		description:
			'راه‌های ارتباطی، نشانی دفتر مرکزی و ارسال پیام مستقیم به کارشناسان تسهیلات برسام.',
		url: `${appUrl}/contact`,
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
				name: 'تماس با ما',
				item: `${appUrl}/contact`,
			},
		],
	}

	return (
		<div className="w-full max-w-[1120px] mx-auto px-4 sm:px-6 pt-8 sm:pt-12 md:pt-14 pb-6 sm:pb-8 md:pb-10">
			<JsonLd data={[contactSchema, breadcrumbSchema]} />

			<header className="text-center max-w-2xl mx-auto mb-12">
				<h1 className="text-3xl sm:text-4xl font-extrabold text-primary mb-3">
					تماس با کارشناسان برسام بازرگان
				</h1>
				<p className="text-text-muted text-sm sm:text-base leading-relaxed">
					برای دریافت مشاوره اختصاصی تسهیلات، پیگیری پرونده یا اعلام پیشنهادات با ما در
					ارتباط باشید.
				</p>
			</header>

			<div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
				{/* Contact Information & Map Cards (5 cols) */}
				<div className="lg:col-span-5 flex flex-col gap-4">
					<div className="glass-crystal rounded-3xl p-6 sm:p-7 space-y-5">
						<h2 className="text-lg sm:text-xl font-bold text-primary">راه‌های ارتباطی مستقیم</h2>

						<div className="space-y-3.5 text-sm">
							<div className="flex items-start gap-3">
								<div className="w-10 h-10 rounded-xl bg-secondary/10 text-secondary flex items-center justify-center shrink-0 border border-secondary/20">
									<Phone className="w-5 h-5" />
								</div>
								<div>
									<span className="text-xs text-text-muted block">
										تلفن پشتیبانی و مشاوره
									</span>
									<a
										href="tel:02191098183"
										className="font-bold text-primary dir-ltr inline-block text-base hover:text-secondary transition-colors"
									>
										021-91098183
									</a>
								</div>
							</div>

							<div className="flex items-start gap-3">
								<div className="w-10 h-10 rounded-xl bg-secondary/10 text-secondary flex items-center justify-center shrink-0 border border-secondary/20">
									<MapPin className="w-5 h-5" />
								</div>
								<div className="space-y-2">
									<span className="text-xs text-text-muted block">
										نشانی دفاتر شرکت
									</span>
									<div>
										<span className="font-semibold text-xs text-primary block">
											دفتر تهرانپارس:
										</span>
										<p className="text-primary text-xs leading-relaxed">
											تهران، تهرانپارس، خیابان اطلاعات، پلاک 245
										</p>
									</div>
									<div className="pt-1.5 border-t border-slate-100">
										<span className="font-semibold text-xs text-primary block">
											دفتر اندیشه:
										</span>
										<p className="text-primary text-xs leading-relaxed">
											تهران، اندیشه، فاز 2، بلوار ولایت، خیابان گل میخک، پلاک 1
										</p>
									</div>
								</div>
							</div>

							<div className="flex items-start gap-3">
								<div className="w-10 h-10 rounded-xl bg-secondary/10 text-secondary flex items-center justify-center shrink-0 border border-secondary/20">
									<Clock className="w-5 h-5" />
								</div>
								<div>
									<span className="text-xs text-text-muted block">
										ساعات پاسخگویی
									</span>
									<span className="text-primary text-xs block">
										شنبه تا چهارشنبه: ۸:۰۰ الی ۱۶:۳۰
									</span>
									<span className="text-text-muted text-xs block">
										پنج‌شنبه‌ها: ۸:۰۰ الی ۱۲:۳۰
									</span>
								</div>
							</div>
						</div>
					</div>

					{/* Official Social Media Channels Card */}
					<div className="glass-crystal rounded-3xl p-5 sm:p-6 space-y-4">
						<div className="flex items-center justify-between">
							<h3 className="text-base font-bold text-primary flex items-center gap-2">
								<Share2 className="w-4 h-4 text-secondary" />
								<span>شبکه‌ها و پیام‌رسان‌های رسمی</span>
							</h3>
							<span className="text-[11px] text-text-muted">ارتباط آنلاین</span>
						</div>

						<div className="space-y-2.5">
							{OFFICIAL_SOCIAL_NETWORKS.map((social) => {
								const Icon = social.icon
								return (
									<a
										key={social.id}
										href={social.url}
										target="_blank"
										rel="noopener noreferrer"
										className="flex items-center justify-between p-3 rounded-2xl bg-canvas/80 hover:bg-canvas border border-outline-variant/60 hover:border-secondary/40 transition-all group shadow-xs"
									>
										<div className="flex items-center gap-3">
											<div
												className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${social.badgeBg} ${social.badgeText}`}
											>
												<Icon className="w-4 h-4 transition-transform group-hover:scale-110" />
											</div>
											<div className="flex flex-col text-right">
												<span className="text-xs font-bold text-primary group-hover:text-secondary transition-colors">
													{social.title}
												</span>
												<span className="text-[11px] text-text-muted dir-ltr text-right font-mono">
													{social.handle}
												</span>
											</div>
										</div>

										<div className="w-7 h-7 rounded-lg flex items-center justify-center bg-surface group-hover:bg-secondary/10 text-text-muted group-hover:text-secondary transition-colors">
											<ExternalLink className="w-3.5 h-3.5" />
										</div>
									</a>
								)
							})}
						</div>
					</div>

					{/* Architectural Minimal Map View Card */}
					<div className="glass-crystal rounded-3xl p-3 sm:p-4 flex-1 flex flex-col min-h-[220px]">
						<div className="w-full flex-1 min-h-[200px] rounded-2xl bg-surface-container relative overflow-hidden flex items-center justify-center">
							{/* Decorative Architectural Grid Lines */}
							<svg
								className="absolute inset-0 w-full h-full text-outline-variant pointer-events-none"
								xmlns="http://www.w3.org/2000/svg"
							>
								<defs>
									<pattern
										id="contactArchGrid"
										width="40"
										height="40"
										patternUnits="userSpaceOnUse"
									>
										<path
											d="M 40 0 L 0 0 0 40"
											fill="none"
											stroke="currentColor"
											strokeWidth="1"
											strokeDasharray="3 3"
										/>
									</pattern>
								</defs>
								<rect width="100%" height="100%" fill="url(#contactArchGrid)" opacity="0.6" />
								{/* Expressive Road Geometry */}
								<line
									x1="0"
									y1="65%"
									x2="100%"
									y2="65%"
									stroke="#0B132B"
									strokeWidth="10"
									opacity="0.85"
								/>
								<line
									x1="45%"
									y1="0"
									x2="55%"
									y2="100%"
									stroke="#0B132B"
									strokeWidth="14"
									opacity="0.85"
								/>
								<line
									x1="20%"
									y1="0"
									x2="80%"
									y2="100%"
									stroke="currentColor"
									strokeWidth="3"
									strokeDasharray="8 6"
									opacity="0.3"
								/>
								<circle
									cx="51%"
									cy="65%"
									r="40"
									fill="none"
									stroke="currentColor"
									strokeWidth="1.5"
									strokeDasharray="4 4"
									opacity="0.5"
								/>
							</svg>

							{/* Location Marker */}
							<div className="relative z-10 flex flex-col items-center">
								<div className="bg-[#0B132B] text-white px-3.5 py-2 sm:px-4 sm:py-2.5 rounded-2xl shadow-xl flex items-center gap-2.5 max-w-[90%]">
									<span className="w-7 h-7 rounded-full bg-[#fece57] text-[#735700] flex items-center justify-center shrink-0">
										<MapPin className="w-3.5 h-3.5 text-[#775a00]" />
									</span>
									<div className="flex flex-col text-right truncate">
										<span className="font-bold text-xs sm:text-sm text-white truncate">
											دفتر اندیشه (برسام بازرگان)
										</span>
										<span className="text-[10px] sm:text-xs text-white/80 truncate">
											فاز ۲، بلوار ولایت، خیابان گل میخک، پلاک ۱
										</span>
									</div>
								</div>
								<div className="w-2.5 h-2.5 bg-[#0B132B] rotate-45 -mt-1 shadow-md"></div>
							</div>

							{/* Floating Quick Navigation Pill (Bottom-Left) */}
							<div className="absolute bottom-3 left-3 z-10">
								<a
									href="https://maps.google.com/?q=تهران+اندیشه+فاز+۲+بلوار+ولایت+خیابان+گل+میخک+پلاک+۱"
									target="_blank"
									rel="noopener noreferrer"
									className="inline-flex items-center gap-1.5 bg-surface text-primary text-xs font-semibold px-3 py-1.5 sm:px-3.5 sm:py-2 rounded-full shadow-[0_4px_16px_rgba(11,19,43,0.08)] hover:bg-canvas transition-colors border border-outline-variant/60"
								>
									<span>مسیریابی روی نقشه</span>
									<Navigation className="w-3.5 h-3.5 text-[#C59B27]" />
								</a>
							</div>

							{/* Floating Proximity Badge (Bottom-Right) */}
							<div className="absolute bottom-3 right-3 z-10 hidden sm:flex items-center gap-1.5 bg-surface/90 backdrop-blur-md px-2.5 py-1.5 rounded-full shadow-sm text-text-muted text-[11px] border border-outline-variant/60">
								<MapPin className="w-3.5 h-3.5 text-[#C59B27]" />
								<span>اندیشه، فاز ۲</span>
							</div>
						</div>
					</div>
				</div>

				{/* Contact Form (7 cols) */}
				<div className="lg:col-span-7">
					<ContactForm />
				</div>
			</div>
		</div>
	)
}
