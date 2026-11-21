'use client'

import React, { useState, useEffect, useRef, useCallback } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { IBanner } from '@/types/api'
import { ApplyModalTrigger } from '@/components/modules/application/ApplyModalTrigger'
import { ChevronRight, ChevronLeft, ArrowLeft } from 'lucide-react'

interface HeroSliderProps {
	banners?: IBanner[]
}

const DEFAULT_BANNER: IBanner = {
	_id: 'default-hero',
	imageUrl:
		'https://images.unsplash.com/photo-1617788138017-80ad40651399?q=80&w=1920&auto=format&fit=crop',
	title: 'دریافت تسهیلات مالی و لیزینگ خودرو، شفاف و بدون پیچیدگی',
	subtitle:
		'معرفی شفاف طرح‌های تسهیلاتی و ثبت درخواست آنلاین با تایید پیامکی جهت بررسی مستقیم توسط کارشناسان برسام.',
	linkUrl: '/plans',
	order: 0,
	isActive: true,
}

export function HeroSlider({ banners = [] }: HeroSliderProps) {
	const activeBanners = banners.filter((b) => b.isActive !== false)
	const slides = activeBanners.length > 0 ? activeBanners.slice(0, 5) : [DEFAULT_BANNER]

	const [currentIndex, setCurrentIndex] = useState(0)
	const [isPaused, setIsPaused] = useState(false)
	const touchStartXRef = useRef<number | null>(null)
	const touchEndXRef = useRef<number | null>(null)

	const hasMultipleSlides = slides.length > 1

	const nextSlide = useCallback(() => {
		setCurrentIndex((prev) => (prev + 1) % slides.length)
	}, [slides.length])

	const prevSlide = useCallback(() => {
		setCurrentIndex((prev) => (prev - 1 + slides.length) % slides.length)
	}, [slides.length])

	// Autoplay timer
	useEffect(() => {
		if (!hasMultipleSlides || isPaused) return

		const timer = setInterval(() => {
			nextSlide()
		}, 6000)

		return () => clearInterval(timer)
	}, [hasMultipleSlides, isPaused, nextSlide])

	// Touch handlers for mobile swipe
	const handleTouchStart = (e: React.TouchEvent) => {
		setIsPaused(true)
		touchStartXRef.current = e.targetTouches[0].clientX
		touchEndXRef.current = null
	}

	const handleTouchMove = (e: React.TouchEvent) => {
		touchEndXRef.current = e.targetTouches[0].clientX
	}

	const handleTouchEnd = () => {
		setIsPaused(false)
		if (!touchStartXRef.current || !touchEndXRef.current) return

		const distance = touchStartXRef.current - touchEndXRef.current
		const isRtlSwipeNext = distance > 50 // Swipe left in RTL moves forward
		const isRtlSwipePrev = distance < -50 // Swipe right in RTL moves back

		if (isRtlSwipeNext) {
			nextSlide()
		} else if (isRtlSwipePrev) {
			prevSlide()
		}

		touchStartXRef.current = null
		touchEndXRef.current = null
	}

	const currentSlide = slides[currentIndex] || slides[0]

	return (
		<div className="relative w-full">
			{/* Static Floating Brand Slogan Badge */}
			<div className="flex justify-center mb-3 sm:mb-4">
				<div className="inline-flex items-center gap-2 px-4 sm:px-5 py-1.5 sm:py-2 rounded-full text-xs sm:text-sm font-semibold gold-shine-badge shadow-xs transition-transform duration-300 hover:scale-[1.02]">
					<span className="w-2 h-2 rounded-full bg-secondary shadow-[0_0_8px_rgba(212,175,55,0.7)]"></span>
					<span>لیزینگ خودرو و خدمات مالی • اعتماد امروز، آسایش فردا</span>
				</div>
			</div>

			{/* Main Banner Slider Container */}
			<div
				className="relative w-full overflow-hidden rounded-3xl sm:rounded-4xl border border-slate-200/80 shadow-crystal bg-slate-100 h-[460px] sm:h-[480px] md:h-[500px] lg:h-[520px]"
				onMouseEnter={() => setIsPaused(true)}
				onMouseLeave={() => setIsPaused(false)}
				onTouchStart={handleTouchStart}
				onTouchMove={handleTouchMove}
				onTouchEnd={handleTouchEnd}
			>
				{/* Background Images with crossfade transition */}
				{slides.map((slide, index) => {
					const isActive = index === currentIndex
					return (
						<div
							key={slide._id || index}
							className={`absolute inset-0 transition-opacity duration-1000 ease-in-out ${
								isActive ? 'opacity-100 z-10' : 'opacity-0 z-0 pointer-events-none'
							}`}
						>
							<Image
								src={slide.imageUrl}
								alt={slide.title || 'بنر برسام بازرگان'}
								fill
								priority={index === 0}
								sizes="(max-width: 1240px) 100vw, 1240px"
								className="object-cover object-center"
								unoptimized
							/>
							{/* Subtle darkening gradient from top for contrast */}
							<div className="absolute inset-0 bg-gradient-to-b from-black/25 via-transparent to-black/35" />
						</div>
					)
				})}

				{/* Left and Right Smooth Fading into Pure White Page Canvas */}
				<div
					aria-hidden="true"
					className="pointer-events-none absolute inset-y-0 left-0 w-8 sm:w-16 md:w-24 bg-gradient-to-r from-white via-white/70 to-transparent z-15"
				/>
				<div
					aria-hidden="true"
					className="pointer-events-none absolute inset-y-0 right-0 w-8 sm:w-16 md:w-24 bg-gradient-to-l from-white via-white/70 to-transparent z-15"
				/>

				{/* Bottom Dynamic Frosted Gradient Fade Layer (more opaque at bottom, seamlessly fading out towards top) */}
				<div
					aria-hidden="true"
					className="pointer-events-none absolute inset-x-0 bottom-0 h-[58%] sm:h-[52%] md:h-[48%] bg-gradient-to-t from-white/85 via-white/45 to-transparent backdrop-blur-[6px] [mask-image:linear-gradient(to_top,black_35%,rgba(0,0,0,0.7)_65%,transparent_100%)] [-webkit-mask-image:linear-gradient(to_top,black_35%,rgba(0,0,0,0.7)_65%,transparent_100%)] z-15"
				/>

				{/* Content Container (Layered above backdrop for 100% crisp typography) */}
				<div className="absolute bottom-0 inset-x-0 z-20 min-h-[36%] sm:min-h-[38%] md:min-h-[40%] px-5 py-4 sm:px-8 sm:py-6 md:px-10 md:py-7 flex flex-col justify-end">
					<div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-4 w-full">
						{/* Main Text & Complementary Subtitle */}
						<div className="space-y-1.5 sm:space-y-2 max-w-3xl">
							{currentSlide.title ? (
								<h1 className="text-xl sm:text-2xl md:text-3xl lg:text-4xl font-extrabold text-[#0B132B] leading-snug md:leading-snug tracking-tight">
									{currentSlide.title}
								</h1>
							) : (
								<h1 className="text-xl sm:text-2xl md:text-3xl lg:text-4xl font-extrabold text-[#0B132B] leading-snug tracking-tight">
									تسهیلات مالی و لیزینگ خودرو، شفاف و قانون‌مند
								</h1>
							)}

							{currentSlide.subtitle && (
								<p className="text-xs sm:text-sm md:text-base font-semibold text-[#A17A10] leading-relaxed line-clamp-2 sm:line-clamp-3">
									{currentSlide.subtitle}
								</p>
							)}
						</div>

						{/* Action Buttons */}
						<div className="flex items-center gap-3 shrink-0 pt-1 lg:pt-0">
							<ApplyModalTrigger className="inline-flex items-center justify-center bg-primary text-on-primary px-6 py-2.5 sm:px-7 sm:py-3 rounded-full text-xs sm:text-sm font-medium shadow-[0_4px_20px_rgba(11,19,43,0.3)] hover:shadow-[0_8px_25px_rgba(11,19,43,0.45)] hover:bg-[#162244] transition-all min-h-[42px] cursor-pointer">
								ثبت درخواست
							</ApplyModalTrigger>

							{currentSlide.linkUrl ? (
								<Link
									href={currentSlide.linkUrl}
									className="inline-flex items-center justify-center gap-1.5 bg-white/90 text-primary border border-slate-200/90 px-5 py-2.5 sm:px-6 sm:py-3 rounded-full text-xs sm:text-sm font-medium shadow-crystal hover:border-secondary/40 hover:bg-white transition-all min-h-[42px]"
								>
									<span>مشاهده جزئیات</span>
									<ArrowLeft className="w-3.5 h-3.5 text-secondary" />
								</Link>
							) : (
								<Link
									href="/plans"
									className="inline-flex items-center justify-center gap-1.5 bg-white/90 text-primary border border-slate-200/90 px-5 py-2.5 sm:px-6 sm:py-3 rounded-full text-xs sm:text-sm font-medium shadow-crystal hover:border-secondary/40 hover:bg-white transition-all min-h-[42px]"
								>
									<span>طرح‌های فعال</span>
									<ArrowLeft className="w-3.5 h-3.5 text-secondary" />
								</Link>
							)}
						</div>
					</div>
				</div>

				{/* Slider Navigation Arrows (shown if > 1 slide) */}
				{hasMultipleSlides && (
					<>
						<button
							type="button"
							onClick={prevSlide}
							aria-label="اسلاید قبلی"
							className="absolute top-1/2 -translate-y-1/2 right-3 sm:right-6 z-25 p-2 sm:p-2.5 rounded-full bg-white/80 backdrop-blur-md border border-white/60 text-[#0B132B] shadow-md hover:bg-white hover:scale-105 active:scale-95 transition-all cursor-pointer"
						>
							<ChevronRight className="w-5 h-5 text-[#0B132B]" />
						</button>
						<button
							type="button"
							onClick={nextSlide}
							aria-label="اسلاید بعدی"
							className="absolute top-1/2 -translate-y-1/2 left-3 sm:left-6 z-25 p-2 sm:p-2.5 rounded-full bg-white/80 backdrop-blur-md border border-white/60 text-[#0B132B] shadow-md hover:bg-white hover:scale-105 active:scale-95 transition-all cursor-pointer"
						>
							<ChevronLeft className="w-5 h-5 text-[#0B132B]" />
						</button>

						{/* Bottom Pagination Dots */}
						<div className="absolute bottom-2 inset-x-0 z-25 flex justify-center items-center gap-2 pointer-events-none">
							<div className="flex items-center gap-1.5 bg-black/20 backdrop-blur-xs px-2.5 py-1 rounded-full pointer-events-auto">
								{slides.map((_, dotIndex) => {
									const isCurrent = dotIndex === currentIndex
									return (
										<button
											key={dotIndex}
											type="button"
											onClick={() => setCurrentIndex(dotIndex)}
											aria-label={`رفتن به اسلاید ${dotIndex + 1}`}
											className={`transition-all duration-300 rounded-full cursor-pointer ${
												isCurrent
													? 'w-6 h-2 bg-[#D4AF37] shadow-[0_0_8px_rgba(212,175,55,0.8)]'
													: 'w-2 h-2 bg-white/60 hover:bg-white'
											}`}
										/>
									)
								})}
							</div>
						</div>
					</>
				)}
			</div>
		</div>
	)
}
