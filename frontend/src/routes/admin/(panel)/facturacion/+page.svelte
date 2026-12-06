<script lang="ts">
	import { t } from '#lib/i18n.ts';
	import { resolve } from '$app/paths';
	import PageHeading from '#lib/components/PageHeading.svelte';
	import Badge from '#lib/components/ui/Badge.svelte';
	import EmptyState from '#lib/components/ui/EmptyState.svelte';
	import Pagination from '#lib/components/ui/Pagination.svelte';
	import {
		FEL_STATUS_LABELS,
		FEL_STATUS_TONES,
		formatDateTime,
		formatMoney,
		formatOrderNumber,
		INVOICE_STATUS_LABELS
	} from '#lib/utils/labels.ts';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
	const field =
		'rounded-lg border-stone-300 text-sm shadow-sm focus:border-brand-600 focus:ring-brand-600';
</script>

<PageHeading
	title={t('Comprobantes y FEL', 'Receipts and FEL')}
	description={t(
		'Comprobantes internos de los pedidos pagados. La FEL se emite en el portal del certificador y aquí se registran sus datos.',
		'Internal receipts for paid orders. The FEL invoice is issued on the certifier portal and its details are recorded here.'
	)}
/>

<form method="get" class="mb-4 grid gap-3 sm:grid-cols-6 sm:items-end" role="search">
	<label class="flex flex-col gap-1 text-sm sm:col-span-2">
		<span class="font-medium text-stone-700"
			>{t(
				'Buscar (número, pedido, cliente o NIT)',
				'Search (number, order, customer or tax ID)'
			)}</span
		>
		<input type="search" name="search" value={data.filters.search} maxlength={100} class={field} />
	</label>
	<label class="flex flex-col gap-1 text-sm">
		<span class="font-medium text-stone-700">{t('Estado', 'Status')}</span>
		<select name="status" value={data.filters.status} class={field}>
			<option value="">{t('Todos', 'All')}</option>
			<option value="ISSUED">{t('Emitidos', 'Issued')}</option>
			<option value="VOIDED">{t('Anulados', 'Voided')}</option>
		</select>
	</label>
	<label class="flex flex-col gap-1 text-sm">
		<span class="font-medium text-stone-700">{t('FEL', 'FEL')}</span>
		<select name="felStatus" value={data.filters.felStatus} class={field}>
			<option value="">{t('Todas', 'All')}</option>
			<option value="PENDING">{t('Pendiente', 'Pending')}</option>
			<option value="CERTIFIED">{t('Registrada', 'Recorded')}</option>
			<option value="NOT_APPLICABLE">{t('No aplica', 'Not applicable')}</option>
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

{#if data.invoices.items.length === 0}
	<EmptyState title={t('No hay comprobantes que coincidan', 'No matching receipts')} />
{:else}
	<div class="card overflow-x-auto">
		<table class="min-w-full divide-y divide-stone-200 text-sm">
			<thead
				class="bg-stone-50 text-left text-xs font-medium tracking-wide text-stone-500 uppercase"
			>
				<tr>
					<th class="px-4 py-3">{t('Comprobante', 'Receipt')}</th>
					<th class="px-4 py-3">{t('Pedido', 'Order')}</th>
					<th class="px-4 py-3">{t('Cliente', 'Customer')}</th>
					<th class="px-4 py-3">{t('FEL', 'FEL')}</th>
					<th class="px-4 py-3 text-right">{t('Total', 'Total')}</th>
				</tr>
			</thead>
			<tbody class="divide-y divide-stone-100">
				{#each data.invoices.items as inv (inv.id)}
					<tr>
						<td class="px-4 py-3">
							<a
								href={resolve(`admin/facturacion/${inv.id}`)}
								class="font-medium text-brand-800 hover:underline"
								>{formatOrderNumber('CI', inv.number)}</a
							>
							<p class="text-xs text-stone-500">{formatDateTime(inv.issuedAt)}</p>
							{#if inv.status === 'VOIDED'}<Badge tone="danger"
									>{INVOICE_STATUS_LABELS.VOIDED}</Badge
								>{/if}
						</td>
						<td class="px-4 py-3">{formatOrderNumber('PED', inv.orderNumber)}</td>
						<td class="px-4 py-3"
							>{inv.customerName}
							<p class="text-xs text-stone-500">{t('NIT', 'Tax ID')} {inv.customerTaxId}</p></td
						>
						<td class="px-4 py-3">
							<Badge tone={FEL_STATUS_TONES[inv.fel.status]}
								>{FEL_STATUS_LABELS[inv.fel.status]}</Badge
							>
							{#if inv.fel.series}<p class="text-xs text-stone-500">
									{inv.fel.series}-{inv.fel.number}
								</p>{/if}
						</td>
						<td class="px-4 py-3 text-right font-semibold">{formatMoney(inv.total)}</td>
					</tr>
				{/each}
			</tbody>
		</table>
	</div>
	<div class="mt-4">
		<Pagination
			basePath={resolve('admin/facturacion')}
			page={data.invoices.page}
			pageSize={data.invoices.pageSize}
			total={data.invoices.total}
		/>
	</div>
{/if}
