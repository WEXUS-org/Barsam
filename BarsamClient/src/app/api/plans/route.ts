import { NextResponse } from 'next/server'
import { serverFetch } from '@/lib/api-client'

export const dynamic = 'force-dynamic'

export async function GET() {
	try {
		const { data, error } = await serverFetch<any>('/plans?isActive=true&limit=100')
		if (error || !data) {
			return NextResponse.json({ success: false, data: [] })
		}
		const rawPlans = Array.isArray(data) ? data : data?.plans || []
		const plans = rawPlans.map((p: any) => ({
			_id: p._id,
			title: p.title,
			slug: p.slug,
		}))
		return NextResponse.json({ success: true, data: plans })
	} catch {
		return NextResponse.json({ success: false, data: [] }, { status: 500 })
	}
}
