import { constructMetadata } from '@/lib/seo'
import { JsonLd } from '@/components/common/JsonLd'
import { Landmark, ShieldCheck, Target, Award, MapPin, Navigation, Train } from 'lucide-react'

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

			{/* Architectural Minimal Map View Card (100% Matching Prototype) */}
			<section className="bg-surface rounded-3xl p-3 sm:p-4 shadow-sm border border-outline-variant/60 max-w-4xl mx-auto mt-12 sm:mt-16">
				<div className="h-[320px] rounded-2xl bg-surface-container relative overflow-hidden flex items-center justify-center">
					{/* Decorative Architectural Grid Lines (Subtle Minimalist Vector Layout) */}
					<svg
						className="absolute inset-0 w-full h-full text-outline-variant pointer-events-none"
						xmlns="http://www.w3.org/2000/svg"
					>
						<defs>
							<pattern
								id="aboutArchGrid"
								width="60"
								height="60"
								patternUnits="userSpaceOnUse"
							>
								<path
									d="M 60 0 L 0 0 0 60"
									fill="none"
									stroke="currentColor"
									strokeWidth="1"
									strokeDasharray="3 3"
								/>
							</pattern>
						</defs>
						<rect width="100%" height="100%" fill="url(#aboutArchGrid)" opacity="0.6" />
						{/* Expressive Minimal Road Geometry */}
						<line
							x1="0"
							y1="65%"
							x2="100%"
							y2="65%"
							stroke="currentColor"
							strokeWidth="8"
							opacity="0.4"
						/>
						<line
							x1="45%"
							y1="0"
							x2="55%"
							y2="100%"
							stroke="currentColor"
							strokeWidth="12"
							opacity="0.45"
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
							r="48"
							fill="none"
							stroke="currentColor"
							strokeWidth="1.5"
							strokeDasharray="4 4"
							opacity="0.5"
						/>
					</svg>

					{/* Centered Location Pin Marker */}
					<div className="relative z-10 flex flex-col items-center">
						<div className="bg-[#0B132B] text-white px-5 py-3 rounded-2xl shadow-xl flex items-center gap-3">
							<span className="w-8 h-8 rounded-full bg-[#fece57] text-[#735700] flex items-center justify-center shrink-0">
								<MapPin className="w-4 h-4 text-[#775a00]" />
							</span>
							<div className="flex flex-col text-right">
								<span className="font-bold text-sm leading-tight text-white">
									دفتر مرکزی برسام بازرگان ایرانیان
								</span>
								<span className="text-xs text-white/80 mt-0.5">
									خیابان ولیعصر، بالاتر از ظفر، برج برسام، طبقه ۷
								</span>
							</div>
						</div>
						<div className="w-3 h-3 bg-[#0B132B] rotate-45 -mt-1.5 shadow-md"></div>
					</div>

					{/* Floating Quick Navigation Pill (Bottom-Left) */}
					<div className="absolute bottom-4 left-4 z-10">
						<a
							href="https://maps.google.com/?q=Tehran+Valiasr+Street"
							target="_blank"
							rel="noopener noreferrer"
							className="inline-flex items-center gap-2 bg-surface text-primary text-xs sm:text-sm font-semibold px-4 py-2.5 rounded-full shadow-[0_4px_16px_rgba(11,19,43,0.08)] hover:bg-canvas transition-colors border border-outline-variant/60"
						>
							<span>مسیریابی روی نقشه</span>
							<Navigation className="w-4 h-4 text-[#C59B27]" />
						</a>
					</div>

					{/* Floating Proximity Badge (Bottom-Right) */}
					<div className="absolute bottom-4 right-4 z-10 hidden sm:flex items-center gap-2 bg-surface/90 backdrop-blur-md px-3.5 py-2 rounded-full shadow-sm text-text-muted text-xs border border-outline-variant/60">
						<Train className="w-4 h-4 text-[#C59B27]" />
						<span>دسترسی آسان: ۵۰ متری ایستگاه بی‌آرتی ظفر</span>
					</div>
				</div>
			</section>
		</div>
	)
}
