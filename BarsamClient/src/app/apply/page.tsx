import { redirect } from 'next/navigation'

interface ApplyPageProps {
	searchParams?: Promise<Record<string, string | string[] | undefined>>
}

export default async function ApplyPage({ searchParams }: ApplyPageProps) {
	const resolvedParams = searchParams ? await searchParams : {}
	const nextParams = new URLSearchParams()

	for (const [key, value] of Object.entries(resolvedParams)) {
		if (Array.isArray(value)) {
			for (const item of value) {
				nextParams.append(key, item)
			}
		} else if (typeof value === 'string') {
			nextParams.set(key, value)
		}
	}

	nextParams.set('apply', 'true')
	redirect(`/?${nextParams.toString()}`)
}
