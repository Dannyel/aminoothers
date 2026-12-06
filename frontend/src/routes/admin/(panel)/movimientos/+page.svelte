<script lang="ts">
	import { t } from '#lib/i18n.ts';
	import { resolve } from '$app/paths';
	import PageHeading from '#lib/components/PageHeading.svelte';
	import EmptyState from '#lib/components/ui/EmptyState.svelte';
	import Pagination from '#lib/components/ui/Pagination.svelte';
	import { formatDateTime, MOVEMENT_TYPE_LABELS, REASON_LABELS } from '#lib/utils/labels.ts';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
	const field =
		'rounded-lg border-stone-300 text-sm shadow-sm focus:border-brand-600 focus:ring-brand-600';
</script>

<PageHeading
	title={t('Movimientos de inventario', 'Inventory movements')}
	description={t(
		'Historial inmutable: los errores se corrigen con un ajuste.',
		'Immutable history: mistakes are corrected with an adjustment.'
	)}
/>

<form method="get" class="mb-4 grid gap-3 sm:grid-cols-5 sm:items-end" role="search">
	<input type="hidden" name="productId" value={data.filters.productId} />
	<label class="flex flex-col gap-1 text-sm sm:col-span-2">
		<span class="font-medium text-stone-700"
			>{t('Buscar (lote, producto o SKU)', 'Search (lot, product or SKU)')}</span
		>
		<input type="search" name="search" value={data.filters.search} maxlength={100} class={field} />
	</label>
	<label class="flex flex-col gap-1 text-sm">
		<span class="font-medium text-stone-700">{t('Tipo', 'Type')}</span>
		<select name="type" value={data.filters.type} class={field}>
			<option value="">{t('Todos', 'All')}</option>
			{#each Object.entries(MOVEMENT_TYPE_LABELS) as [value, label] (value)}<option {value}
					>{label}</option
				>{/each}
		</select>
	</label>
	<label class="flex flex-col gap-1 text-sm">
		<span class="font-medium text-stone-700">{t('Desde', 'From')}</span>
		<input type="date" name="from" value={data.filters.from} class={field} />
	</label>
	<div class="flex items-end gap-2">
		<label class="flex flex-1 flex-col gap-1 text-sm">
			<span class="font-medium text-stone-700">{t('Hasta', 'To')}</span>
			<input type="date" name="to" value={data.filters.to} class={field} />
		</label>
		<button
			class="rounded-lg border border-stone-300 bg-white px-4 py-2 text-sm font-medium hover:bg-stone-50"
		>
			{t('Filtrar', 'Filter')}
		</button>
	</div>
</form>

{#if data.movements.items.length === 0}
	<EmptyState title={t('No hay movimientos que coincidan', 'No matching movements')} />
{:else}
	<div class="card overflow-x-auto">
		<table class="min-w-full divide-y divide-stone-200 text-sm">
			<thead
				class="bg-stone-50 text-left text-xs font-medium tracking-wide text-stone-500 uppercase"
			>
				<tr>
					<th class="px-4 py-3">N.º</th>
					<th class="px-4 py-3">{t('Fecha', 'Date')}</th>
					<th class="px-4 py-3">{t('Producto / lote', 'Product / lot')}</th>
					<th class="px-4 py-3">{t('Tipo', 'Type')}</th>
					<th class="px-4 py-3 text-right">{t('Cantidad', 'Quantity')}</th>
					<th class="px-4 py-3 text-right">{t('Saldo', 'Balance')}</th>
					<th class="px-4 py-3">{t('Responsable', 'Performed by')}</th>
				</tr>
			</thead>
			<tbody class="divide-y divide-stone-100">
				{#each data.movements.items as m (m.id)}
					<tr>
						<td class="px-4 py-3 text-stone-500">{m.number}</td>
						<td class="px-4 py-3 whitespace-nowrap">{formatDateTime(m.createdAt)}</td>
						<td class="px-4 py-3">
							<a
								href={resolve(`admin/inventario/${m.product.id}`)}
								class="text-brand-800 hover:underline">{m.product.name}</a
							>
							<p class="text-stone-500">{m.product.sku} · {t('Lote', 'Lot')} {m.lot.lotNumber}</p>
						</td>
						<td class="px-4 py-3">
							{MOVEMENT_TYPE_LABELS[m.type]}
							{#if m.reasonCode}<p class="text-stone-500">
									{REASON_LABELS[m.reasonCode] ?? m.reasonCode}
								</p>{/if}
							{#if m.notes}<p class="text-xs text-stone-500">{m.notes}</p>{/if}
						</td>
						<td
							class="px-4 py-3 text-right font-semibold {m.quantity > 0
								? 'text-emerald-700'
								: 'text-red-700'}">{m.quantity > 0 ? `+${m.quantity}` : m.quantity}</td
						>
						<td class="px-4 py-3 text-right">{m.balanceAfter}</td>
						<td class="px-4 py-3 text-stone-600">{m.user.name}</td>
					</tr>
				{/each}
			</tbody>
		</table>
	</div>
	<div class="mt-4">
		<Pagination
			basePath={resolve('admin/movimientos')}
			page={data.movements.page}
			pageSize={data.movements.pageSize}
			total={data.movements.total}
		/>
	</div>
{/if}
