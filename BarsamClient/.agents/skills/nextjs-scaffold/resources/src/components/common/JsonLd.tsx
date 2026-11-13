import React from 'react'

interface JsonLdProps {
	data: Record<string, unknown> | Array<Record<string, unknown>>
}

/**
 * Lightweight Server Component to inject Schema.org JSON-LD scripts
 * safely with HTML entity character escaping.
 */
export function JsonLd({ data }: JsonLdProps) {
	return (
		<script
			type="application/ld+json"
			dangerouslySetInnerHTML={{
				__html: JSON.stringify(data).replace(/</g, '\\u003c'),
			}}
		/>
	)
}
