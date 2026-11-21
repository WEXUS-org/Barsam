import { constructMetadata } from '@/lib/seo'
import { JsonLd } from '@/components/common/JsonLd'
import { ContactForm } from '@/components/modules/contact/ContactForm'
import { Phone, MapPin, Clock, Navigation } from 'lucide-react'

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

					{/* Real Interactive Street Map View Card */}
					<div className="glass-crystal rounded-3xl p-3 sm:p-4 flex-1 flex flex-col min-h-[320px]">
						<div className="w-full flex-1 min-h-[300px] rounded-2xl bg-slate-100 relative overflow-hidden border border-slate-200/80 shadow-inner">
							{/* Instant Static Street Map Background Fallback */}
							<div
								className="absolute inset-0 bg-cover bg-center opacity-90"
								style={{ backgroundImage: "url('/andisheh-street-map.png')" }}
							/>

							{/* Real OpenStreetMap Interactive Embed */}
							<iframe
								title="نقشه موقعیت شرکت برسام بازرگان - دفتر اندیشه"
								src="https://www.openstreetmap.org/export/embed.html?bbox=51.004%2C35.684%2C51.022%2C35.698&amp;layer=mapnik&amp;marker=35.69114%2C51.01276"
								className="w-full h-full border-0 absolute inset-0 z-10"
								loading="lazy"
							/>

							{/* Floating Location Badge (Top) */}
							<div className="absolute top-3 inset-x-3 z-20 flex items-center justify-between pointer-events-none">
								<div className="bg-[#0B132B]/95 backdrop-blur-md text-white px-3.5 py-2 rounded-2xl shadow-xl flex items-center gap-2.5 border border-white/10 pointer-events-auto">
									<span className="w-7 h-7 rounded-full bg-[#fece57] text-[#735700] flex items-center justify-center shrink-0">
										<MapPin className="w-4 h-4 text-[#775a00]" />
									</span>
									<div className="flex flex-col text-right truncate">
										<span className="font-bold text-xs text-white truncate">
											دفتر اندیشه (برسام بازرگان)
										</span>
										<span className="text-[10px] text-white/80 truncate">
											فاز ۲، بلوار ولایت، نبش خیابان گل میخک، پلاک ۱
										</span>
									</div>
								</div>
							</div>

							{/* Floating Quick Navigation Pills (Bottom) */}
							<div className="absolute bottom-3 inset-x-3 z-20 flex flex-wrap items-center justify-between gap-2 pointer-events-none">
								<a
									href="https://maps.google.com/?q=35.69114,51.01276"
									target="_blank"
									rel="noopener noreferrer"
									className="pointer-events-auto inline-flex items-center gap-1.5 bg-white/95 backdrop-blur-md text-primary text-xs font-semibold px-3.5 py-2 rounded-full shadow-[0_4px_16px_rgba(11,19,43,0.12)] hover:bg-white hover:text-secondary transition-all border border-slate-200/80 min-h-[38px]"
								>
									<Navigation className="w-3.5 h-3.5 text-[#C59B27]" />
									<span>مسیریابی با Google Maps</span>
								</a>

								<a
									href="https://neshan.org/maps/@35.69114,51.01276,16z"
									target="_blank"
									rel="noopener noreferrer"
									className="pointer-events-auto inline-flex items-center gap-1.5 bg-[#0B132B]/90 hover:bg-[#0B132B] text-white text-xs font-semibold px-3.5 py-2 rounded-full shadow-[0_4px_16px_rgba(11,19,43,0.15)] transition-all min-h-[38px]"
								>
									<MapPin className="w-3.5 h-3.5 text-[#C59B27]" />
									<span>مسیریابی در نشان</span>
								</a>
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
