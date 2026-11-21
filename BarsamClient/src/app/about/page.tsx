import { constructMetadata } from '@/lib/seo'
import { JsonLd } from '@/components/common/JsonLd'
import { Landmark, ShieldCheck, Target, Award } from 'lucide-react'

export const metadata = constructMetadata({
	title: 'درباره ما | شرکت برسام بازرگان ایرانیان',
	description:
		'آشنایی با تاریخچه، ماموریت و استانداردهای اعتبارسنجی و واسپاری شرکت برسام بازرگان ایرانیان در حوزه تسهیلات خودرو و تامین مالی خرد و کلان.',
	canonicalUrl: `${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/about`,
})

export default function AboutPage() {
	const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'

	const aboutSchema = {
		'@context': 'https://schema.org',
		'@type': 'AboutPage',
		name: 'درباره برسام بازرگان ایرانیان',
		description:
			'شرکت برسام بازرگان ایرانیان با هدف تسهیل تامین مالی و ارائه خدمات لیزینگ خودرو و سرمایه در گردش تاسیس شده است.',
		url: `${appUrl}/about`,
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
				name: 'درباره ما',
				item: `${appUrl}/about`,
			},
		],
	}

	return (
		<div className="w-full max-w-[1120px] mx-auto px-4 sm:px-6 py-8 sm:py-12 md:py-16">
			<JsonLd data={[aboutSchema, breadcrumbSchema]} />

			<header className="text-center max-w-2xl mx-auto mb-16">
				<div className="w-16 h-16 rounded-full bg-primary flex items-center justify-center text-on-primary mx-auto mb-6 shadow-sm">
					<Landmark className="w-8 h-8 text-secondary" />
				</div>
				<h1 className="text-3xl sm:text-4xl font-extrabold text-primary mb-4 leading-tight">
					درباره شرکت برسام بازرگان ایرانیان
				</h1>
				<p className="text-text-muted text-sm sm:text-base leading-relaxed">
					تسهیل دسترسی عادلانه به خدمات مالی، تامین سرمایه و لیزینگ تخصصی خودرو با
					بالاترین ضوابط قانون‌مداری و شفافیت.
				</p>
			</header>

			{/* Core Pillars */}
			<div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-16">
				<div className="bg-surface rounded-3xl p-6 sm:p-8 shadow-sm border border-outline-variant/60 space-y-3">
					<div className="w-12 h-12 rounded-2xl bg-secondary/10 text-secondary flex items-center justify-center">
						<ShieldCheck className="w-6 h-6" />
					</div>
					<h3 className="text-lg font-bold text-primary">شفافیت بی‌قید و شرط</h3>
					<p className="text-xs sm:text-sm text-text-muted leading-relaxed">
						تمام کارمزدها، جداول بازپرداخت و تعهدات قراردادی بدون هیچ بند پنهانی پیش از
						تایید در اختیار متقاضی قرار می‌گیرد.
					</p>
				</div>

				<div className="bg-surface rounded-3xl p-6 sm:p-8 shadow-sm border border-outline-variant/60 space-y-3">
					<div className="w-12 h-12 rounded-2xl bg-secondary/10 text-secondary flex items-center justify-center">
						<Target className="w-6 h-6" />
					</div>
					<h3 className="text-lg font-bold text-primary">سرعت در فرآیند اعتبارسنجی</h3>
					<p className="text-xs sm:text-sm text-text-muted leading-relaxed">
						با بهره‌گیری از سامانه آنلاین و تطبیق خودکار داده‌های هویتی، پرونده‌ها در
						کوتاه‌ترین زمان ممکن ارزیابی می‌شوند.
					</p>
				</div>

				<div className="bg-surface rounded-3xl p-6 sm:p-8 shadow-sm border border-outline-variant/60 space-y-3">
					<div className="w-12 h-12 rounded-2xl bg-secondary/10 text-secondary flex items-center justify-center">
						<Award className="w-6 h-6" />
					</div>
					<h3 className="text-lg font-bold text-primary">پشتیبانی و همراهی متقاضیان</h3>
					<p className="text-xs sm:text-sm text-text-muted leading-relaxed">
						کارشناسان مجرب مالی برسام در تمامی مراحل از ثبت نام اولیه تا انعقاد قرارداد
						پاسخگوی سوالات شما هستند.
					</p>
				</div>
			</div>

			{/* Story & Background Section */}
			<div className="bg-surface rounded-3xl p-8 sm:p-12 shadow-sm border border-outline-variant/60 max-w-4xl mx-auto space-y-6">
				<h2 className="text-xl sm:text-2xl font-bold text-primary">
					چشم‌انداز و تعهد ما به آرامش مالی شما
				</h2>
				<p className="text-sm text-text-muted leading-loose">
					شرکت برسام بازرگان ایرانیان فعالیت خود را با هدف ایجاد پل ارتباطی مطمئن میان
					متقاضیان واقعی تسهیلات و منابع تامین مالی آغاز نمود. با توجه به تحولات اقتصادی و
					نیاز روزافزون خانواده‌ها و فعالان اقتصادی به نوسازی ناوگان خودرویی یا تامین
					سرمایه در گردش، برسام محیطی را مهیا کرده است که بدون تشریفات پیچیده اداری و
					صف‌های طولانی، متقاضی بتواند درخواست خود را ثبت و پیگیری کند.
				</p>
				<p className="text-sm text-text-muted leading-loose">
					ما معتقدیم اعتماد بزرگ‌ترین سرمایه در هر رابطه اقتصادی است؛ از این رو شفاف‌سازی
					کامل مراحل، استفاده از درگاه‌های امن پیامکی، و اطلاع‌رسانی مستمر وضعیت
					پرونده‌ها، اولویت نخست کارشناسان ما است.
				</p>
			</div>
		</div>
	)
}
