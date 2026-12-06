<script lang="ts">
	import { t } from '#lib/i18n.ts';
	import { resolve } from '$app/paths';
	import PageHeading from '#lib/components/PageHeading.svelte';
	import Badge from '#lib/components/ui/Badge.svelte';
	import EmptyState from '#lib/components/ui/EmptyState.svelte';
	import Pagination from '#lib/components/ui/Pagination.svelte';
	import type { OrderStatus } from '#lib/api/types.ts';
	import {
		formatDateTime,
		formatMoney,
		formatOrderNumber,
		ORDER_STATUS_LABELS,
		ORDER_STATUS_TONES,
		PAYMENT_METHOD_LABELS
	} from '#lib/utils/labels.ts';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
	const field =
		'rounded-lg border-stone-300 text-sm shadow-sm focus:border-brand-600 focus:ring-brand-600';
</script>

<PageHeading
	title={t('Pedidos', 'Orders')}
	description={t('Pedidos de la tienda y su avance.', 'Store orders and their progress.')}
/>

<form method="get" class="mb-4 grid gap-3 sm:grid-cols-6 sm:items-end" role="search">
	<label class="flex flex-col gap-1 text-sm sm:col-span-2">
		<span class="font-medium text-stone-700"
			>{t('Buscar (número, cliente o correo)', 'Search (number, customer or email)')}</span
		>
		<input type="search" name="search" value={data.filters.search} maxlength={100} class={field} />
	</label>
	<label class="flex flex-col gap-1 text-sm">
		<span class="font-medium text-stone-700">{t('Estado', 'Status')}</span>
		<select name="status" value={data.filters.status} class={field}>
			<option value="">{t('Todos', 'All')}</option>
			{#each data.statuses as status (status)}
				<option value={status}>{ORDER_STATUS_LABELS[status as OrderStatus]}</option>
			{/each}
		</select>
	</label>
	<label class="flex flex-col gap-1 text-sm">
		<span class="font-medium text-stone-700">{t('Pago', 'Payment')}</span>
		<select name="paymentMethod" value={data.filters.paymentMethod} class={field}>
			<option value="">{t('Todos', 'All')}</option>
			<option value="BANK_TRANSFER">{t('Transferencia', 'Transfer')}</option>
			<option value="CASH_ON_DELIVERY">{t('Contra entrega', 'Cash on delivery')}</option>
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
			>{t('Filtrar', 'Filter')}</button
		>
	</div>
</form>

{#if data.orders.items.length === 0}
	<EmptyState title={t('No hay pedidos que coincidan', 'No matching orders')} />
{:else}
	<div class="card overflow-x-auto">
		<table class="min-w-full divide-y divide-stone-200 text-sm">
			<thead
				class="bg-stone-50 text-left text-xs font-medium tracking-wide text-stone-500 uppercase"
			>
				<tr>
					<th class="px-4 py-3">{t('Pedido', 'Order')}</th>
					<th class="px-4 py-3">{t('Fecha', 'Date')}</th>
					<th class="px-4 py-3">{t('Cliente', 'Customer')}</th>
					<th class="px-4 py-3">{t('Pago', 'Payment')}</th>
					<th class="px-4 py-3">{t('Estado', 'Status')}</th>
					<th class="px-4 py-3 text-right">{t('Total', 'Total')}</th>
				</tr>
			</thead>
			<tbody class="divide-y divide-stone-100">
				{#each data.orders.items as order (order.id)}
					<tr>
						<td class="px-4 py-3">
							<a
								href={resolve(`admin/pedidos/${order.id}`)}
								class="font-medium text-brand-800 hover:underline"
								>{formatOrderNumber('PED', order.number)}</a
							>
							<p class="text-xs text-stone-500">{order.itemCount} {t('unidad(es)', 'unit(s)')}</p>
						</td>
						<td class="px-4 py-3 whitespace-nowrap">{formatDateTime(order.placedAt)}</td>
						<td class="px-4 py-3">
							{order.customerName}
							<p class="text-xs text-stone-500">{order.customerEmail}</p>
						</td>
						<td class="px-4 py-3">{PAYMENT_METHOD_LABELS[order.paymentMethod]}</td>
						<td class="px-4 py-3">
							<Badge tone={ORDER_STATUS_TONES[order.status]}
								>{ORDER_STATUS_LABELS[order.status]}</Badge
							>
						</td>
						<td class="px-4 py-3 text-right font-semibold">{formatMoney(order.total)}</td>
					</tr>
				{/each}
			</tbody>
		</table>
	</div>
	<div class="mt-4">
		<Pagination
			basePath={resolve('admin/pedidos')}
			page={data.orders.page}
			pageSize={data.orders.pageSize}
			total={data.orders.total}
		/>
	</div>
{/if}
