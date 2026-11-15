export default function Loading() {
	return (
		<div className="flex min-h-[60vh] items-center justify-center">
			<div className="flex flex-col items-center gap-3">
				<div className="h-8 w-8 animate-spin rounded-full border-4 border-[#0B132B]/20 border-t-[#0B132B]" />
				<p className="text-sm text-gray-500">
					در حال بارگذاری اطلاعات...
				</p>
			</div>
		</div>
	)
}
