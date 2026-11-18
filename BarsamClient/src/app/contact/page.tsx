import { constructMetadata } from '@/lib/seo'
import { JsonLd } from '@/components/common/JsonLd'
import { ContactForm } from '@/components/modules/contact/ContactForm'
import { Phone, Mail, MapPin, Clock } from 'lucide-react'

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
		<div className="w-full max-w-[1120px] mx-auto px-4 sm:px-6 py-8 sm:py-12 md:py-16">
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

			<div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
				{/* Contact Information Cards (5 cols) */}
				<div className="lg:col-span-5 space-y-4">
					<div className="bg-surface rounded-3xl p-6 sm:p-8 shadow-sm border border-outline-variant/60 space-y-6">
						<h2 className="text-xl font-bold text-primary">راه‌های ارتباطی مستقیم</h2>

						<div className="space-y-4 text-sm">
							<div className="flex items-start gap-3">
								<div className="w-10 h-10 rounded-xl bg-secondary/10 text-secondary flex items-center justify-center shrink-0">
									<Phone className="w-5 h-5" />
								</div>
								<div>
									<span className="text-xs text-text-muted block">
										تلفن پشتیبانی مرکزی
									</span>
									<span className="font-bold text-primary dir-ltr inline-block text-base">
										021-88000000
									</span>
								</div>
							</div>

							<div className="flex items-start gap-3">
								<div className="w-10 h-10 rounded-xl bg-secondary/10 text-secondary flex items-center justify-center shrink-0">
									<Mail className="w-5 h-5" />
								</div>
								<div>
									<span className="text-xs text-text-muted block">
										پست الکترونیک رسمی
									</span>
									<span className="font-semibold text-primary block">
										info@barsamco.ir
									</span>
								</div>
							</div>

							<div className="flex items-start gap-3">
								<div className="w-10 h-10 rounded-xl bg-secondary/10 text-secondary flex items-center justify-center shrink-0">
									<MapPin className="w-5 h-5" />
								</div>
								<div>
									<span className="text-xs text-text-muted block">
										نشانی دفتر مرکزی
									</span>
									<p className="text-primary text-xs leading-relaxed">
										تهران، خیابان ولیعصر، بالاتر از میدان ونک، برج تجاری و اداری
										برسام، طبقه ۴
									</p>
								</div>
							</div>

							<div className="flex items-start gap-3">
								<div className="w-10 h-10 rounded-xl bg-secondary/10 text-secondary flex items-center justify-center shrink-0">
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
				</div>

				{/* Contact Form (7 cols) */}
				<div className="lg:col-span-7">
					<ContactForm />
				</div>
			</div>
		</div>
	)
}
