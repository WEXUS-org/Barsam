import Image from 'next/image'
import { constructMetadata } from '@/lib/seo'
import { JsonLd } from '@/components/common/JsonLd'
import { ShieldCheck, Target, Award } from 'lucide-react'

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
		<div className="w-full max-w-[1120px] mx-auto px-4 sm:px-6 pt-8 sm:pt-12 md:pt-14 pb-6 sm:pb-8 md:pb-10">
			<JsonLd data={[aboutSchema, breadcrumbSchema]} />

			{/* Hero Banner Section */}
			<header className="relative w-full overflow-hidden rounded-3xl sm:rounded-4xl border border-slate-200/80 shadow-crystal bg-slate-100 h-[340px] sm:h-[380px] md:h-[420px] mb-12 sm:mb-16 group">
				{/* Background Static Image from public/about-hero.jpg */}
				<Image
					src="/about-hero.jpg"
					alt="درباره شرکت برسام بازرگان ایرانیان"
					fill
					priority
					sizes="(max-width: 1200px) 100vw, 1120px"
					className="object-cover object-center transition-transform duration-700 ease-out group-hover:scale-[1.02]"
				/>

				{/* Subtle Darkening Overlay for contrast */}
				<div className="absolute inset-0 bg-gradient-to-b from-black/25 via-transparent to-black/35 pointer-events-none" />

				{/* Frosted Glass Gradient Overlay at bottom for text readability */}
				<div className="absolute bottom-0 inset-x-0 z-20 pt-8 sm:pt-10 pb-6 sm:pb-8 md:pb-10 px-5 sm:px-8 md:px-10 bg-gradient-to-t from-white/95 via-white/85 to-transparent backdrop-blur-[6px] flex flex-col justify-end">
					<div className="space-y-1.5 sm:space-y-2 max-w-3xl">
						<h1 className="text-xl sm:text-2xl md:text-3xl lg:text-4xl font-extrabold text-[#0B132B] leading-snug tracking-tight">
							درباره شرکت برسام بازرگان ایرانیان
						</h1>
						<p className="text-xs sm:text-sm md:text-base font-semibold text-[#A17A10] leading-relaxed line-clamp-2 sm:line-clamp-3">
							تسهیل دسترسی عادلانه به خدمات مالی، تامین سرمایه و لیزینگ تخصصی خودرو با
							بالاترین ضوابط قانون‌مداری و شفافیت.
						</p>
					</div>
				</div>
			</header>

			{/* Core Pillars */}
			<div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-16">
				<div className="glass-crystal glass-crystal-hover rounded-3xl p-6 sm:p-8 space-y-3">
					<div className="w-12 h-12 rounded-2xl bg-secondary/10 text-secondary flex items-center justify-center border border-secondary/20">
						<ShieldCheck className="w-6 h-6" />
					</div>
					<h3 className="text-lg font-bold text-primary">شفافیت بی‌قید و شرط</h3>
					<p className="text-xs sm:text-sm text-text-muted leading-relaxed">
						تمام کارمزدها، جداول بازپرداخت و تعهدات قراردادی بدون هیچ بند پنهانی پیش از
						تایید در اختیار متقاضی قرار می‌گیرد.
					</p>
				</div>

				<div className="glass-crystal glass-crystal-hover rounded-3xl p-6 sm:p-8 space-y-3">
					<div className="w-12 h-12 rounded-2xl bg-secondary/10 text-secondary flex items-center justify-center border border-secondary/20">
						<Target className="w-6 h-6" />
					</div>
					<h3 className="text-lg font-bold text-primary">سرعت در فرآیند اعتبارسنجی</h3>
					<p className="text-xs sm:text-sm text-text-muted leading-relaxed">
						با بهره‌گیری از سامانه آنلاین و تطبیق خودکار داده‌های هویتی، پرونده‌ها در
						کوتاه‌ترین زمان ممکن ارزیابی می‌شوند.
					</p>
				</div>

				<div className="glass-crystal glass-crystal-hover rounded-3xl p-6 sm:p-8 space-y-3">
					<div className="w-12 h-12 rounded-2xl bg-secondary/10 text-secondary flex items-center justify-center border border-secondary/20">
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
			<div className="glass-crystal rounded-3xl p-8 sm:p-12 w-full space-y-6">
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
