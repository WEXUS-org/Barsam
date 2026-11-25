import Image from 'next/image'
import { constructMetadata } from '@/lib/seo'
import { JsonLd } from '@/components/common/JsonLd'
import { ShieldCheck, Target, Award, MapPin, Navigation } from 'lucide-react'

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

	const financialServiceSchema = {
		'@context': 'https://schema.org',
		'@type': 'FinancialService',
		name: 'شرکت برسام بازرگان ایرانیان',
		alternateName: ['برسام بازرگان', 'برسام'],
		description:
			'تسهیل دسترسی عادلانه به خدمات مالی، تامین سرمایه و لیزینگ تخصصی خودرو با بالاترین ضوابط قانون‌مداری و شفافیت.',
		url: appUrl,
		logo: `${appUrl}/logo.jpg`,
		image: `${appUrl}/og-image.png`,
		telephone: '+98-21-91098183',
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
			<JsonLd data={[aboutSchema, financialServiceSchema, breadcrumbSchema]} />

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
				<div className="absolute bottom-0 inset-x-0 z-20 pt-24 sm:pt-20 pb-6 sm:pb-8 md:pb-10 px-5 sm:px-8 md:px-10 flex flex-col justify-end">
					<div
						aria-hidden="true"
						className="pointer-events-none absolute inset-0 z-0 frosted-bottom-fade"
					/>
					<div className="relative z-10 space-y-1.5 sm:space-y-2 max-w-3xl [text-shadow:0_1px_12px_rgba(255,255,255,0.8)]">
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

			{/* Story & Location Grid Section */}
			<div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
				{/* Vision & Commitment Card */}
				<div className="glass-crystal rounded-3xl p-6 sm:p-8 md:p-10 flex flex-col justify-center space-y-4">
					<h2 className="text-xl sm:text-2xl font-bold text-primary">
						چشم‌انداز و تعهد ما به آرامش مالی شما
					</h2>
					<p className="text-xs sm:text-sm text-text-muted leading-relaxed sm:leading-loose">
						شرکت برسام بازرگان ایرانیان فعالیت خود را با هدف ایجاد پل ارتباطی مطمئن میان
						متقاضیان واقعی تسهیلات و منابع تامین مالی آغاز نمود. با توجه به تحولات اقتصادی و
						نیاز روزافزون خانواده‌ها و فعالان اقتصادی به نوسازی ناوگان خودرویی یا تامین
						سرمایه در گردش، برسام محیطی را مهیا کرده است که بدون تشریفات پیچیده اداری و
						صف‌های طولانی، متقاضی بتواند درخواست خود را ثبت و پیگیری کند.
					</p>
					<p className="text-xs sm:text-sm text-text-muted leading-relaxed sm:leading-loose">
						ما معتقدیم اعتماد بزرگ‌ترین سرمایه در هر رابطه اقتصادی است؛ از این رو شفاف‌سازی
						کامل مراحل، استفاده از درگاه‌های امن پیامکی، و اطلاع‌رسانی مستمر وضعیت
						پرونده‌ها، اولویت نخست کارشناسان ما است.
					</p>
				</div>

				{/* Architectural Minimal Map View Card */}
				<div className="glass-crystal rounded-3xl p-3 sm:p-4 flex flex-col min-h-[320px]">
					<div className="w-full flex-1 min-h-[280px] rounded-2xl bg-surface-container relative overflow-hidden flex items-center justify-center">
						{/* Decorative Architectural Grid Lines */}
						<svg
							className="absolute inset-0 w-full h-full text-outline-variant pointer-events-none"
							xmlns="http://www.w3.org/2000/svg"
						>
							<defs>
								<pattern
									id="aboutArchGrid"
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
							<rect width="100%" height="100%" fill="url(#aboutArchGrid)" opacity="0.6" />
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
										دفتر شهریار (برسام بازرگان)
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
								href="https://www.google.com/maps?q=35.698467,50.993759&ll=35.698467,50.993759&z=16"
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
							<span>شهریار - اندیشه</span>
						</div>
					</div>
				</div>
			</div>
		</div>
	)
}
