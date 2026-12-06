<script lang="ts">
	import { t } from '#lib/i18n.ts';
	import { resolve } from '$app/paths';
	import PageHeading from '#lib/components/PageHeading.svelte';
	import EmptyState from '#lib/components/ui/EmptyState.svelte';
	import Pagination from '#lib/components/ui/Pagination.svelte';
	import type { PaymentStatus } from '#lib/api/types.ts';
	import {
		formatDate,
		formatDateTime,
		formatMoney,
		formatOrderNumber,
		PAYMENT_METHOD_LABELS,
		PAYMENT_STATUS_LABELS
	} from '#lib/utils/labels.ts';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
</script>

<PageHeading
	title={t('Pagos', 'Payments')}
	description={t(
		'Las transferencias se verifican manualmente contra el estado de cuenta antes de confirmar el pedido.',
		'Transfers are checked manually against the bank statement before confirming the order.'
	)}
/>

<form method="get" class="mb-4 flex items-end gap-2">
	<label class="flex flex-col gap-1 text-sm">
		<span class="font-medium text-stone-700">{t('Estado', 'Status')}</span>
		<select
			name="status"
			value={data.status}
			onchange={(e) => e.currentTarget.form?.requestSubmit()}
			class="rounded-lg border-stone-300 text-sm shadow-sm focus:border-brand-600 focus:ring-brand-600"
		>
			{#each data.statuses as s (s)}<option value={s}
					>{PAYMENT_STATUS_LABELS[s as PaymentStatus]}</option
				>{/each}
		</select>
	</label>
	<noscript
		><button class="rounded-lg border border-stone-300 px-3 py-2 text-sm"
			>{t('Filtrar', 'Filter')}</button
		></noscript
	>
</form>

{#if data.payments.items.length === 0}
	<EmptyState title={t('No hay pagos en este estado', 'No payments in this status')} />
{:else}
	<div class="card overflow-x-auto">
		<table class="min-w-full divide-y divide-stone-200 text-sm">
			<thead
				class="bg-stone-50 text-left text-xs font-medium tracking-wide text-stone-500 uppercase"
			>
				<tr>
					<th class="px-4 py-3">{t('Pedido', 'Order')}</th>
					<th class="px-4 py-3">{t('Cliente', 'Customer')}</th>
					<th class="px-4 py-3">{t('Método', 'Method')}</th>
					<th class="px-4 py-3">{t('Datos', 'Details')}</th>
					<th class="px-4 py-3 text-right">{t('Monto', 'Amount')}</th>
				</tr>
			</thead>
			<tbody class="divide-y divide-stone-100">
				{#each data.payments.items as p (p.id)}
					<tr>
						<td class="px-4 py-3">
							<a
								href={resolve(`admin/pedidos/${p.order.id}`)}
								class="font-medium text-brand-800 hover:underline"
								>{formatOrderNumber('PED', p.order.number)}</a
							>
						</td>
						<td class="px-4 py-3">{p.order.customerName}</td>
						<td class="px-4 py-3">{PAYMENT_METHOD_LABELS[p.method]}</td>
						<td class="px-4 py-3">
							{#if p.bankAccount}
								{p.bankAccount.bankName} · {t('ref.', 'ref.')}
								{p.bankReference} · {formatDate(p.transferDate)}
								<p class="text-xs text-stone-500">
									{t('Enviado', 'Submitted')}
									{formatDateTime(p.submittedAt)}
								</p>
							{:else}—{/if}
						</td>
						<td class="px-4 py-3 text-right font-semibold">{formatMoney(p.amount)}</td>
					</tr>
				{/each}
			</tbody>
		</table>
	</div>
	<div class="mt-4">
		<Pagination
			basePath={resolve('admin/pagos')}
			page={data.payments.page}
			pageSize={data.payments.pageSize}
			total={data.payments.total}
		/>
	</div>
{/if}
