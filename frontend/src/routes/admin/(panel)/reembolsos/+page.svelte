<script lang="ts">
	import { t } from '#lib/i18n.ts';
	import { enhance } from '$app/forms';
	import { resolve } from '$app/paths';
	import PageHeading from '#lib/components/PageHeading.svelte';
	import Alert from '#lib/components/ui/Alert.svelte';
	import Button from '#lib/components/ui/Button.svelte';
	import EmptyState from '#lib/components/ui/EmptyState.svelte';
	import Pagination from '#lib/components/ui/Pagination.svelte';
	import type { RefundStatus } from '#lib/api/types.ts';
	import {
		can,
		formatDateTime,
		formatMoney,
		formatOrderNumber,
		REFUND_METHOD_LABELS,
		REFUND_STATUS_LABELS
	} from '#lib/utils/labels.ts';
	import type { PageProps } from './$types';

	let { data, form }: PageProps = $props();
	const canManage = $derived(can(data.staff, 'refunds.manage'));
	const statuses: RefundStatus[] = ['PENDING', 'COMPLETED', 'CANCELLED'];
</script>

<PageHeading
	title={t('Reembolsos', 'Refunds')}
	description={t(
		'Reembolsos por cancelaciones y devoluciones.',
		'Refunds for cancellations and returns.'
	)}
/>

<div class="mb-4 flex flex-col gap-2">
	<Alert variant="success" messages={form && 'success' in form ? form.success : undefined} />
	<Alert variant="error" messages={form && 'messages' in form ? form.messages : undefined} />
	<form method="get" class="flex items-end gap-2">
		<label class="flex flex-col gap-1 text-sm">
			<span class="font-medium text-stone-700">{t('Estado', 'Status')}</span>
			<select
				name="status"
				value={data.status}
				onchange={(e) => e.currentTarget.form?.requestSubmit()}
				class="rounded-lg border-stone-300 text-sm shadow-sm focus:border-brand-600 focus:ring-brand-600"
			>
				{#each statuses as s (s)}<option value={s}>{REFUND_STATUS_LABELS[s]}</option>{/each}
			</select>
		</label>
		<noscript
			><button class="rounded-lg border border-stone-300 px-3 py-2 text-sm"
				>{t('Filtrar', 'Filter')}</button
			></noscript
		>
	</form>
</div>

{#if data.refunds.items.length === 0}
	<EmptyState title={t('No hay reembolsos en este estado', 'No refunds in this status')} />
{:else}
	<ul class="flex flex-col gap-3">
		{#each data.refunds.items as r (r.id)}
			<li class="card flex flex-col gap-2 p-4 text-sm">
				<div class="flex flex-wrap items-center justify-between gap-2">
					<span>
						<a
							href={resolve(`admin/pedidos/${r.orderId}`)}
							class="font-medium text-brand-800 hover:underline"
							>{formatOrderNumber('PED', r.orderNumber)}</a
						>
						{#if r.returnNumber}· DEV-{r.returnNumber}{/if}
						· {REFUND_METHOD_LABELS[r.method]} · {r.reason}
					</span>
					<span class="font-semibold">{formatMoney(r.amount)}</span>
				</div>
				<p class="text-xs text-stone-500">
					{t('Registrado', 'Recorded')}
					{formatDateTime(r.createdAt)}{r.processedAt
						? ` · ${t('procesado', 'processed')} ${formatDateTime(r.processedAt)} ${t('por', 'by')} ${r.processedBy?.name ?? '—'}`
						: ''}{r.reference ? ` · ${t('ref.', 'ref.')} ${r.reference}` : ''}
				</p>
				{#if r.status === 'PENDING' && canManage}
					<div class="flex flex-wrap items-end gap-2">
						<form method="post" action="?/completeRefund" class="flex items-end gap-2" use:enhance>
							<input type="hidden" name="refundId" value={r.id} />
							<input
								name="reference"
								required
								maxlength={100}
								placeholder={t(
									'Referencia de la transferencia o recibo',
									'Transfer or receipt reference'
								)}
								class="rounded-lg border-stone-300 text-sm shadow-sm focus:border-brand-600 focus:ring-brand-600"
							/>
							<Button type="submit">{t('Completar', 'Complete')}</Button>
						</form>
						<form method="post" action="?/cancelRefund" use:enhance>
							<input type="hidden" name="refundId" value={r.id} />
							<Button type="submit" variant="ghost">{t('Anular', 'Void')}</Button>
						</form>
					</div>
				{/if}
			</li>
		{/each}
	</ul>
	<div class="mt-4">
		<Pagination
			basePath={resolve('admin/reembolsos')}
			page={data.refunds.page}
			pageSize={data.refunds.pageSize}
			total={data.refunds.total}
		/>
	</div>
{/if}
