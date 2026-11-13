---
name: server-feature-development
description: >-
    Use this skill when developing or adding a business feature module (e.g., facility plans, loan application, articles, announcements)
    inside an already scaffolded Next.js App Router client application for BarsamClient. Enforces a strict 5-step sequence:
    Zod schemas & DTOs, RSC server data ingestion, SEO metadata & structured data injection, Server Actions for mutations, and leaf-only interactive components.
---

# Server Feature Development Protocol

This skill governs the implementation workflow for any business feature, view, or operational module (such as Facility Plans, Loan Application, Articles, Announcements, or Contact) within the BarsamClient Next.js (App Router) application.

> [!IMPORTANT]
> Execute the 5 steps in the **exact sequence** outlined below. Never execute browser `fetch` or `axios` calls directly to `BarsamCore`. The browser must interact exclusively with RSC and Server Actions.

---

## The 5-Step Implementation Sequence

```mermaid
graph TD
    S1["Step 1: Schemas & Types<br/><code>src/types/*.ts</code>"] --> S2["Step 2: Server Data Ingestion (RSC)<br/><code>src/app/**/page.tsx</code>"]
    S2 --> S3["Step 3: SEO & Structured Data<br/><code>generateMetadata & &lt;JsonLd /&gt;</code>"]
    S3 --> S4["Step 4: Mutations via Server Actions<br/><code>src/actions/*.actions.ts</code>"]
    S4 --> S5["Step 5: Leaf Interactive UI<br/><code>src/components/modules/**</code>"]
```

---

### Step 1: Define Validation Schemas & TypeScript DTOs (`src/types/`)

Always define input validation schemas using Zod and TypeScript DTOs before writing UI or actions:

```typescript
// src/types/user.ts
import { z } from 'zod'

export const UserRoleSchema = z.enum(['ADMIN', 'OPERATOR', 'VIEWER'])

export const CreateUserSchema = z.object({
	fullName: z.string().min(3, 'Name must be at least 3 characters'),
	email: z.string().email('Invalid email address format'),
	role: UserRoleSchema,
})

export type CreateUserInput = z.infer<typeof CreateUserSchema>

export interface UserDTO {
	id: string
	fullName: string
	email: string
	role: z.infer<typeof UserRoleSchema>
	createdAt: string
}
```

---

### Step 2: Server-Side Query Ingestion (`src/app/`)

Initial data fetching must take place inside an asynchronous React Server Component using `serverFetch`. The upstream URL, internal network, and headers never touch the browser:

```tsx
// src/app/(dashboard)/users/page.tsx
import { Suspense } from 'react'
import { serverFetch } from '@/lib/api-client'
import { constructMetadata } from '@/lib/seo'
import { UserDTO } from '@/types/user'
import { UserTable } from '@/components/modules/users/user-table'
import { CreateUserModal } from '@/components/modules/users/create-user-modal'

export const metadata = constructMetadata({
	title: 'User Management',
	description: 'Manage administrative users and permissions.',
})

export default async function UsersPage() {
	// serverFetch automatically unwraps the backend IApiResponse<T> into data
	const { data: users, error } = await serverFetch<UserDTO[]>('/internal/users')

	if (error) {
		return (
			<div className="rounded-lg border border-red-200 bg-red-50 p-4 text-red-700">
				Failed to load users: {error}
			</div>
		)
	}

	return (
		<div className="space-y-6">
			<header className="flex items-center justify-between">
				<div>
					<h1 className="text-2xl font-bold tracking-tight">Users</h1>
					<p className="text-sm text-gray-500">Manage member privileges.</p>
				</div>
				<CreateUserModal />
			</header>

			<Suspense
				fallback={<div className="h-64 animate-pulse rounded-lg bg-gray-100" />}
			>
				<UserTable initialUsers={users ?? []} />
			</Suspense>
		</div>
	)
}
```

---

### Step 3: SEO, Metadata & Structured Data Ingestion (`generateMetadata` & `<JsonLd />`)

For every customer-facing view (Product Detail Page, Category Catalog, Brand Listings, Homepage), SEO is an essential first-class architectural step. Server Components must generate dynamic metadata and inject Schema.org JSON-LD structured data prior to dispatching mutations or rendering client UI:

1. **Server-Side Data Extraction for `generateMetadata`:**
   Next.js 15 App Router resolves dynamic route parameters asynchronously (`params: Promise<{ slug: string }>`). Extract the entity data on the server and construct localized meta tags with canonical URLs:
   ```tsx
   // src/app/facility-plans/[slug]/page.tsx
   import { Metadata } from 'next'
   import { notFound } from 'next/navigation'
   import { serverFetch } from '@/lib/api-client'
   import { constructMetadata } from '@/lib/seo'
   import { PlanDTO } from '@/types/plan'
   import { JsonLd } from '@/components/common/JsonLd'
   import { PlanDetailView } from '@/components/modules/plans/plan-detail-view'

   interface PlanPageProps {
       params: Promise<{ slug: string }>
   }

   export async function generateMetadata({ params }: PlanPageProps): Promise<Metadata> {
       const { slug } = await params
       const { data: plan } = await serverFetch<PlanDTO>(`/plans/${slug}`)

       if (!plan) {
           return constructMetadata({ title: 'طرح یافت نشد', noIndex: true })
       }

       const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'https://barsamco.ir'
       const canonicalUrl = `${appUrl}/facility-plans/${plan.slug}`

       return constructMetadata({
           title: `${plan.titleFa} | برسام بازرگان ایرانیان`,
           description: plan.descriptionFa.slice(0, 160),
           image: plan.mainImage,
           canonicalUrl,
           keywords: ['لیزینگ خودرو', 'تسهیلات مالی', plan.titleFa],
       })
   }
   ```

2. **Server-Side Structured Data Injection (`<JsonLd data={...} />`):**
   Render the `<JsonLd />` component directly at the root of the async Page component to output Google-compliant Schema.org entities (`FinancialProduct`, `BreadcrumbList`, `Organization`):
   ```tsx
   export default async function PlanPage({ params }: PlanPageProps) {
       const { slug } = await params
       const { data: plan, error } = await serverFetch<PlanDTO>(`/plans/${slug}`)

       if (error || !plan) {
           notFound()
       }

       const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'https://barsamco.ir'
       const canonicalUrl = `${appUrl}/facility-plans/${plan.slug}`

       // Schema.org FinancialProduct Entity
       const planJsonLd = {
           '@context': 'https://schema.org',
           '@type': 'FinancialProduct',
           name: plan.titleFa,
           description: plan.descriptionFa,
           provider: {
               '@type': 'Organization',
               name: 'برسام بازرگان ایرانیان',
           },
           url: canonicalUrl,
           terms: plan.termsSummaryFa,
       }

       // Schema.org BreadcrumbList Entity
       const breadcrumbJsonLd = {
           '@context': 'https://schema.org',
           '@type': 'BreadcrumbList',
           itemListElement: [
               { '@type': 'ListItem', position: 1, name: 'صفحه اصلی', item: appUrl },
               { '@type': 'ListItem', position: 2, name: 'طرح‌های تسهیلاتی', item: `${appUrl}/facility-plans` },
               { '@type': 'ListItem', position: 3, name: plan.titleFa, item: canonicalUrl },
           ],
       }

       return (
           <>
               <JsonLd data={planJsonLd} />
               <JsonLd data={breadcrumbJsonLd} />
               <main className="max-w-[1120px] mx-auto px-margin py-8">
                   <PlanDetailView plan={plan} />
               </main>
           </>
       )
   }
   ```

3. **Dynamic Deterministic Canonical URLs:**
   Set unambiguous canonical URLs using `alternates: { canonical: canonicalUrl }`, stripping tracking queries or temporary filter parameters to prevent SERP content duplication.

---

### Step 4: Mutations via Server Actions (`src/actions/`)

All modifications must be executed via Next.js Server Actions (`'use server'`). The browser talks only to Next.js internal RPC endpoints:

```typescript
// src/actions/user.actions.ts
'use server'

import { revalidatePath } from 'next/cache'
import { serverFetch } from '@/lib/api-client'
import { CreateUserSchema, UserDTO } from '@/types/user'
import { ActionResult } from '@/types/api'

export async function createUserAction(
	prevState: ActionResult<UserDTO>,
	formData: FormData,
): Promise<ActionResult<UserDTO>> {
	const rawPayload = Object.fromEntries(formData.entries())
	const parsed = CreateUserSchema.safeParse(rawPayload)

	if (!parsed.success) {
		return {
			success: false,
			message: 'Validation failed',
			errors: parsed.error.flatten().fieldErrors,
		}
	}

	const { data, error } = await serverFetch<UserDTO>('/internal/users', {
		method: 'POST',
		body: JSON.stringify(parsed.data),
	})

	if (error) {
		return {
			success: false,
			message: error,
		}
	}

	revalidatePath('/users')
	return {
		success: true,
		data: data ?? undefined,
		message: 'User created successfully',
	}
}
```

---

### Step 5: Leaf Interactive UI (`src/components/modules/`)

Apply `'use client'` strictly to interactive elements like modals, drawers, or forms.

> **CRITICAL UX MANDATE (Tri-Color Toast-Only Notifications via Sonner):**
> ALL system messages — errors, successes, and warnings — MUST strictly be delivered via Sonner (`import { toast } from 'sonner'`). Displaying any message text inline inside pages, below inputs, under buttons, or inside alert boxes (such as red/green alert cards like "تأیید هویت دومرحله‌ای فعال شد") is STRICTLY PROHIBITED.
> - **Red (`toast.error`):** Errors, rejections, validation failures.
> - **Green (`toast.success`):** Safe operational successes (login, enabling 2FA, updates).
> - **Yellow (`toast.warning`):** Irreversible operations (deletions) or risky security actions (disabling 2FA, revoking sessions).

```tsx
// src/components/modules/users/create-user-modal.tsx
'use client'

import { useActionState, useEffect, useState } from 'react'
import { createUserAction } from '@/actions/user.actions'
import { toast } from 'sonner'
import { ActionResult } from '@/types/api'
import { UserDTO } from '@/types/user'

const initialState: ActionResult<UserDTO> = { success: false }

export function CreateUserModal() {
	const toast = useToast()
	const [isOpen, setIsOpen] = useState(false)
	const [state, formAction, isPending] = useActionState(
		createUserAction,
		initialState,
	)

	useEffect(() => {
		if (state.message) {
			if (state.success) {
				toast.success(state.message)
				setIsOpen(false)
			} else {
				toast.error(state.message)
			}
		}
	}, [state, toast])

	return (
		<>
			<button
				onClick={() => setIsOpen(true)}
				className="min-h-[44px] rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
			>
				Add Member
			</button>

			{isOpen && (
				<div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
					<div className="w-full max-w-md rounded-lg bg-white p-6 shadow-xl">
						<h2 className="text-lg font-bold mb-4">Create New User</h2>

						<form noValidate action={formAction} className="space-y-4">
							<div>
								<label className="block text-sm font-medium text-gray-700">
									Full Name
								</label>
								<input
									name="fullName"
									className={`mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 text-sm transition-all ${
										state.errors?.fullName ? 'border-red-500 ring-2 ring-red-500/20 animate-shake' : ''
									}`}
								/>
							</div>

							<div>
								<label className="block text-sm font-medium text-gray-700">
									Email Address
								</label>
								<input
									name="email"
									type="email"
									className={`mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 text-sm transition-all ${
										state.errors?.email ? 'border-red-500 ring-2 ring-red-500/20 animate-shake' : ''
									}`}
								/>
							</div>

							<div>
								<label className="block text-sm font-medium text-gray-700">
									Role
								</label>
								<select
									name="role"
									defaultValue="VIEWER"
									className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
								>
									<option value="VIEWER">Viewer</option>
									<option value="OPERATOR">Operator</option>
									<option value="ADMIN">Administrator</option>
								</select>
							</div>

							<div className="flex justify-end gap-2 pt-2">
								<button
									type="button"
									onClick={() => setIsOpen(false)}
									disabled={isPending}
									className="min-h-[44px] rounded-md border border-gray-300 px-3 py-1.5 text-sm"
								>
									Cancel
								</button>
								<button
									type="submit"
									disabled={isPending}
									className="min-h-[44px] rounded-md bg-blue-600 px-3 py-1.5 text-sm text-white disabled:opacity-50"
								>
									{isPending ? 'Saving...' : 'Confirm'}
								</button>
							</div>
						</form>
					</div>
				</div>
			)}
		</>
	)
}
```

#### 5.1. Mandatory Dual-View Pattern for Data Tables

Any module presenting tabular data (such as `UserTable`, `OrderTable`, `ProductTable`) is strictly obligated to implement the **Dual-View Pattern**, rendering both a desktop `<table>` and a mobile stacked cards view:

```tsx
// src/components/modules/users/user-table.tsx
'use client'

import { UserDTO } from '@/types/user'

interface UserTableProps {
	initialUsers: UserDTO[]
}

export function UserTable({ initialUsers }: UserTableProps) {
	return (
		<div className="space-y-4">
			{/* Desktop Table View (>= md) */}
			<div className="hidden md:block overflow-x-auto rounded-lg border border-gray-200 shadow-sm">
				<table className="min-w-full divide-y divide-gray-200 text-sm">
					<thead className="bg-gray-50">
						<tr>
							<th className="px-4 py-3 text-start font-medium text-gray-500">Name</th>
							<th className="px-4 py-3 text-start font-medium text-gray-500">Email</th>
							<th className="px-4 py-3 text-start font-medium text-gray-500">Role</th>
							<th className="px-4 py-3 text-end font-medium text-gray-500">Actions</th>
						</tr>
					</thead>
					<tbody className="divide-y divide-gray-200 bg-white">
						{initialUsers.map((user) => (
							<tr key={user.id} className="hover:bg-gray-50">
								<td className="px-4 py-3 font-medium text-gray-900">{user.fullName}</td>
								<td className="px-4 py-3 text-gray-500">{user.email}</td>
								<td className="px-4 py-3">
									<span className="inline-flex rounded-full bg-blue-100 px-2.5 py-0.5 text-xs font-medium text-blue-800">
										{user.role}
									</span>
								</td>
								<td className="px-4 py-3 text-end">
									<button className="min-h-[44px] min-w-[44px] px-3 py-1.5 text-sm text-blue-600 hover:text-blue-800">
										Edit
									</button>
								</td>
							</tr>
						))}
					</tbody>
				</table>
			</div>

			{/* Mobile Stacked Card View (< md) */}
			<div className="grid grid-cols-1 gap-3 md:hidden">
				{initialUsers.map((user) => (
					<div
						key={user.id}
						className="rounded-lg border border-gray-200 bg-white p-4 shadow-sm"
					>
						{/* Header: Title + Badge */}
						<div className="flex items-center justify-between border-b border-gray-100 pb-2">
							<span className="font-semibold text-gray-900">{user.fullName}</span>
							<span className="inline-flex rounded-full bg-blue-100 px-2 py-0.5 text-xs font-medium text-blue-800">
								{user.role}
							</span>
						</div>

						{/* Body: 2-Column Key-Value Grid */}
						<div className="grid grid-cols-2 gap-2 py-3 text-xs">
							<div>
								<span className="text-gray-400">Email:</span>
								<p className="font-medium text-gray-700 truncate">{user.email}</p>
							</div>
							<div>
								<span className="text-gray-400">Created:</span>
								<p className="font-medium text-gray-700">{user.createdAt}</p>
							</div>
						</div>

						{/* Footer: Action Buttons */}
						<div className="flex items-center justify-end gap-2 border-t border-gray-100 pt-2">
							<button className="min-h-[44px] w-full rounded-md border border-gray-300 px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50">
								Edit
							</button>
						</div>
					</div>
				))}
			</div>
		</div>
	)
}
```

#### 5.2. Filter & Search Toolbars (`FilterToolbar`)

- **Vertical Stacking on Mobile:** Search bars, dropdown filters, and date pickers must stack vertically on mobile and expand horizontally on tablet/desktop (`flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between`).
- **Full-Width Action Buttons:** Primary trigger buttons (e.g., "Add Member", "Apply Filters", "Export") must stretch to full width on mobile (`w-full sm:w-auto`) with a minimum 44px touch target height (`min-h-[44px]`).

#### 5.3. Detail Views & Metadata Summaries

- **Stacked Layout for Metadata:** In item detail views (e.g., user profiles, order summaries), metric summary cards and metadata panels must stack vertically or in single-column grids on mobile (`grid-cols-1 sm:grid-cols-2 lg:grid-cols-4`).
- **Zero Horizontal Blowout:** Action toolbars and stat badges must be configured with `flex-wrap` or stacked orientation to prevent content from exceeding the mobile viewport (`100vw`) or triggering unwanted horizontal scrollbars.

---

## Mandatory Engineering Rules

1. **Direct Backend Calls Prohibited:** Never import `axios` or execute native browser `fetch` targeting `BarsamCore` from client hooks (`useEffect`, `onClick`). All traffic routes through `serverFetch` or Server Actions.
2. **Strict Action Revalidation:** Every Server Action mutating data must invoke `revalidatePath()` or `revalidateTag()`.
3. **Explicit RSC Boundaries:** Interactivity (`'use client'`) must reside solely in leaf presentation components. Server Components must own the layout, metadata, and data loading.
4. **Zod Validation at Edge:** Server actions must validate incoming payloads with `.safeParse()` before forwarding to the backend.
5. **Mandatory Mobile-First & Dual-View UI:** Any module presenting tabular datasets MUST provide a dual-view implementation (desktop `<table>` and mobile stacked cards). All interactive controls must satisfy the 44px minimum touch target (`min-h-[44px] min-w-[44px]`), and toolbars/detail boxes must stack gracefully without viewport blowout.
6. **Mandatory Technical SEO & Structured Data Ingestion:** All public customer-facing routes (Home, Facility Plans, Loan Application, Articles) MUST implement `generateMetadata` with dynamic Persian metadata, render Schema.org JSON-LD structured data (`<JsonLd />`), and configure deterministic canonical URLs. Visual media must exclusively use `next/image` with descriptive Persian `alt` text and `priority` on above-the-fold hero elements.

