import { constructMetadata } from '@/lib/seo'
import { JsonLd } from '@/components/common/JsonLd'
import { ContactForm } from '@/components/modules/contact/ContactForm'
import { Phone, MapPin, Clock, Share2, ExternalLink, Smartphone, PhoneCall } from 'lucide-react'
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

	const financialServiceSchema = {
		'@context': 'https://schema.org',
		'@type': 'FinancialService',
		name: 'شرکت برسام بازرگان ایرانیان',
		alternateName: ['برسام بازرگان', 'برسام'],
		description:
			'ارائه تسهیلات مالی، تامین سرمایه و لیزینگ خودرو صفر و کارکرده در تهران و سراسر کشور.',
		url: appUrl,
		logo: `${appUrl}/logo.jpg`,
		image: `${appUrl}/og-image.png`,
		telephone: '+98-21-91098183',
		email: 'info@barsamco.ir',
		address: {
			'@type': 'PostalAddress',
			streetAddress: 'فاز ۲، بلوار ولایت، خیابان گل میخک، پلاک ۱',
			addressLocality: 'اندیشه',
			addressRegion: 'تهران',
			addressCountry: 'IR',
		},
		geo: {
			'@type': 'GeoCoordinates',
			latitude: 35.698467,
			longitude: 50.993759,
		},
		hasMap: 'https://www.google.com/maps?q=35.698467,50.993759',
		openingHoursSpecification: [
			{
				'@type': 'OpeningHoursSpecification',
				dayOfWeek: ['Saturday', 'Sunday', 'Monday', 'Tuesday', 'Wednesday'],
				opens: '09:00',
				closes: '18:00',
			},
			{
				'@type': 'OpeningHoursSpecification',
				dayOfWeek: ['Thursday'],
				opens: '09:00',
				closes: '14:00',
			},
		],
		priceRange: '$$$',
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
			<JsonLd data={[contactSchema, financialServiceSchema, breadcrumbSchema]} />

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
							{/* Primary VIP Phone Card */}
							<div className="rounded-2xl border border-secondary/30 bg-gradient-to-br from-secondary/5 via-white to-secondary/10 p-4 space-y-3 shadow-xs">
								<div className="flex items-center justify-between">
									<span className="inline-flex items-center gap-1.5 text-xs font-bold text-primary">
										<PhoneCall className="w-4 h-4 text-secondary" />
										<span>خط ویژه ارتباطات (چندکاناله)</span>
									</span>
									<span className="text-[10px] font-semibold text-[#8C7117] bg-[#FDFBF5] border border-[#D4AF37]/30 px-2 py-0.5 rounded-full">
										پاسخگویی سریع
									</span>
								</div>
								<div className="flex items-center justify-between gap-3">
									<a
										href="tel:02191098183"
										className="text-lg sm:text-xl font-extrabold text-primary hover:text-secondary transition-colors dir-ltr tracking-wider"
									>
										021-91098183
									</a>
									<a
										href="tel:02191098183"
										className="inline-flex items-center gap-1 text-xs font-semibold px-3 py-1.5 rounded-xl bg-primary text-white hover:bg-primary/90 transition-all shadow-xs"
									>
										<span>تماس مستقیم</span>
									</a>
								</div>
							</div>

							{/* Secondary Active Lines */}
							<div className="space-y-2 pt-1">
								<span className="text-xs text-text-muted block font-medium">
									سایر خطوط مستقیم و پشتیبان (در صورت اشغال بودن خط ویژه):
								</span>
								<div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
									<a
										href="tel:09001271339"
										className="flex items-center justify-between p-2.5 rounded-xl bg-surface border border-outline-variant/60 hover:border-secondary hover:text-secondary transition-all group"
									>
										<span className="flex items-center gap-1.5 text-text-muted group-hover:text-secondary">
											<Smartphone className="w-3.5 h-3.5 text-secondary" />
											<span>خط همراه</span>
										</span>
										<span className="font-bold text-primary group-hover:text-secondary dir-ltr">
											0900 1271 339
										</span>
									</a>
									<a
										href="tel:09001271349"
										className="flex items-center justify-between p-2.5 rounded-xl bg-surface border border-outline-variant/60 hover:border-secondary hover:text-secondary transition-all group"
									>
										<span className="flex items-center gap-1.5 text-text-muted group-hover:text-secondary">
											<Smartphone className="w-3.5 h-3.5 text-secondary" />
											<span>خط همراه</span>
										</span>
										<span className="font-bold text-primary group-hover:text-secondary dir-ltr">
											0900 1271 349
										</span>
									</a>
									<a
										href="tel:09001271346"
										className="flex items-center justify-between p-2.5 rounded-xl bg-surface border border-outline-variant/60 hover:border-secondary hover:text-secondary transition-all group"
									>
										<span className="flex items-center gap-1.5 text-text-muted group-hover:text-secondary">
											<Smartphone className="w-3.5 h-3.5 text-secondary" />
											<span>خط همراه</span>
										</span>
										<span className="font-bold text-primary group-hover:text-secondary dir-ltr">
											0900 1271 346
										</span>
									</a>
									<a
										href="tel:02165543605"
										className="flex items-center justify-between p-2.5 rounded-xl bg-surface border border-outline-variant/60 hover:border-secondary hover:text-secondary transition-all group"
									>
										<span className="flex items-center gap-1.5 text-text-muted group-hover:text-secondary">
											<Phone className="w-3.5 h-3.5 text-secondary" />
											<span>تلفن دفتر</span>
										</span>
										<span className="font-bold text-primary group-hover:text-secondary dir-ltr">
											021-65543605
										</span>
									</a>
									<a
										href="tel:02165542791"
										className="flex items-center justify-between p-2.5 rounded-xl bg-surface border border-outline-variant/60 hover:border-secondary hover:text-secondary transition-all group sm:col-span-2"
									>
										<span className="flex items-center gap-1.5 text-text-muted group-hover:text-secondary">
											<Phone className="w-3.5 h-3.5 text-secondary" />
											<span>تلفن دفتر</span>
										</span>
										<span className="font-bold text-primary group-hover:text-secondary dir-ltr">
											021-65542791
										</span>
									</a>
								</div>
							</div>

							<div className="flex items-start gap-3">
								<div className="w-10 h-10 rounded-xl bg-secondary/10 text-secondary flex items-center justify-center shrink-0 border border-secondary/20">
									<MapPin className="w-5 h-5" />
								</div>
								<div>
									<span className="text-xs text-text-muted block">
										نشانی شرکت
									</span>
									<a
										href="https://www.google.com/maps?q=35.698467,50.993759&ll=35.698467,50.993759&z=16"
										target="_blank"
										rel="noopener noreferrer"
										className="text-primary text-xs leading-relaxed font-medium hover:text-secondary transition-colors inline-block"
									>
										تهران، اندیشه، فاز 2، بلوار ولایت، خیابان گل میخک، پلاک 1
									</a>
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
										شنبه تا چهارشنبه: ۹:۰۰ الی ۱۸:۰۰
									</span>
									<span className="text-text-muted text-xs block">
										پنج‌شنبه‌ها: ۹:۰۰ الی ۱۴:۰۰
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
				</div>

				{/* Contact Form (7 cols) */}
				<div className="lg:col-span-7">
					<ContactForm />
				</div>
			</div>
		</div>
	)
}
