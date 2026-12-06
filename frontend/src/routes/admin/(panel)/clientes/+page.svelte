<script lang="ts">
	import { t } from '#lib/i18n.ts';
	import { resolve } from '$app/paths';
	import ListFilters from '#lib/components/admin/ListFilters.svelte';
	import PageHeading from '#lib/components/PageHeading.svelte';
	import Badge from '#lib/components/ui/Badge.svelte';
	import EmptyState from '#lib/components/ui/EmptyState.svelte';
	import Pagination from '#lib/components/ui/Pagination.svelte';
	import { formatDateTime, USER_STATUS_LABELS, USER_STATUS_TONES } from '#lib/utils/labels.ts';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
</script>

<PageHeading
	title={t('Clientes', 'Customers')}
	description={t('Clientes registrados en la tienda.', 'Customers registered in the store.')}
/>

<ListFilters search={data.search} status={data.status} />

{#if data.result.items.length === 0}
	<EmptyState
		title={t('No hay clientes que coincidan con la búsqueda', 'No customers match your search')}
	/>
{:else}
	<div class="card overflow-x-auto">
		<table class="min-w-full divide-y divide-stone-200 text-sm">
			<thead
				class="bg-stone-50 text-left text-xs font-medium tracking-wide text-stone-500 uppercase"
			>
				<tr>
					<th class="px-4 py-3">{t('Cliente', 'Customer')}</th>
					<th class="px-4 py-3">{t('Teléfono', 'Phone')}</th>
					<th class="px-4 py-3">{t('Estado', 'Status')}</th>
					<th class="px-4 py-3">{t('Registro', 'Registered')}</th>
				</tr>
			</thead>
			<tbody class="divide-y divide-stone-100">
				{#each data.result.items as customer (customer.id)}
					<tr class="hover:bg-stone-50">
						<td class="px-4 py-3">
							<a
								href={resolve(`admin/clientes/${customer.id}`)}
								class="font-medium text-brand-800 hover:underline"
							>
								{customer.firstName}
								{customer.lastName}
							</a>
							<p class="text-stone-500">{customer.email}</p>
						</td>
						<td class="px-4 py-3 text-stone-700">{customer.phone ?? '—'}</td>
						<td class="px-4 py-3">
							<Badge tone={USER_STATUS_TONES[customer.status]}
								>{USER_STATUS_LABELS[customer.status]}</Badge
							>
							{#if !customer.emailVerified}<Badge tone="warning"
									>{t('Correo sin confirmar', 'Email not confirmed')}</Badge
								>{/if}
						</td>
						<td class="px-4 py-3 text-stone-600">{formatDateTime(customer.createdAt)}</td>
					</tr>
				{/each}
			</tbody>
		</table>
	</div>
	<div class="mt-4">
		<Pagination
			basePath={resolve('admin/clientes')}
			page={data.result.page}
			pageSize={data.result.pageSize}
			total={data.result.total}
		/>
	</div>
{/if}
