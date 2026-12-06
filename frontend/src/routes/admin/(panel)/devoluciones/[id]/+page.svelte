<script lang="ts">
	import { t } from '#lib/i18n.ts';
	import { enhance } from '$app/forms';
	import { resolve } from '$app/paths';
	import PageHeading from '#lib/components/PageHeading.svelte';
	import Alert from '#lib/components/ui/Alert.svelte';
	import Badge from '#lib/components/ui/Badge.svelte';
	import Button from '#lib/components/ui/Button.svelte';
	import {
		can,
		DISPOSITION_LABELS,
		formatDateTime,
		formatMoney,
		formatOrderNumber,
		REFUND_STATUS_LABELS,
		RETURN_STATUS_LABELS,
		RETURN_STATUS_TONES
	} from '#lib/utils/labels.ts';
	import type { PageProps } from './$types';

	let { data, form }: PageProps = $props();
	const ret = $derived(data.ret);
	const canManage = $derived(can(data.staff, 'returns.manage'));
	const canInspect = $derived(can(data.staff, 'returns.inspect'));
	const field =
		'rounded-lg border-stone-300 text-sm shadow-sm focus:border-brand-600 focus:ring-brand-600';
</script>

<PageHeading
	title={t(`Devolución DEV-${ret.number}`, `Return DEV-${ret.number}`)}
	description="{t('Pedido', 'Order')} {formatOrderNumber(
		'PED',
		ret.orderNumber
	)} · {ret.customerName}"
>
	{#snippet actions()}
		<a
			href={resolve(`admin/pedidos/${ret.orderId}`)}
			class="rounded-lg px-3 py-2 text-sm text-stone-700 hover:bg-stone-200"
			>{t('Ver pedido', 'View order')}</a
		>
		<a
			href={resolve('admin/devoluciones')}
			class="rounded-lg px-3 py-2 text-sm text-stone-700 hover:bg-stone-200"
			>{t('← Devoluciones', '← Returns')}</a
		>
	{/snippet}
</PageHeading>

<div class="flex max-w-4xl flex-col gap-4 text-sm">
	<Alert variant="success" messages={form && 'success' in form ? form.success : undefined} />
	<Alert variant="error" messages={form && 'messages' in form ? form.messages : undefined} />

	<section class="card flex flex-col gap-2 p-5">
		<div class="flex flex-wrap items-center gap-2">
			<Badge tone={RETURN_STATUS_TONES[ret.status]}>{RETURN_STATUS_LABELS[ret.status]}</Badge>
			<span>{ret.reason} · {formatMoney(ret.amount)}</span>
		</div>
		{#if ret.notes}<p class="text-stone-600">{ret.notes}</p>{/if}
		{#if ret.rejectedReason}<p class="text-red-700">
				{t('Rechazada', 'Rejected')}: {ret.rejectedReason}
			</p>{/if}
		<p class="text-xs text-stone-500">
			{t('Registrada', 'Recorded')}
			{formatDateTime(ret.createdAt)}{ret.createdBy
				? ` ${t('por', 'by')} ${ret.createdBy.name}`
				: ''}{ret.receivedAt
				? ` · ${t('recibida', 'received')} ${formatDateTime(ret.receivedAt)}`
				: ''}{ret.closedAt ? ` · ${t('cerrada', 'closed')} ${formatDateTime(ret.closedAt)}` : ''}
		</p>
		{#if canManage && ret.status === 'REQUESTED'}
			<form method="post" action="?/approve" use:enhance>
				<Button type="submit">{t('Aprobar', 'Approve')}</Button>
			</form>
		{/if}
		{#if canManage && ret.status === 'APPROVED'}
			<form method="post" action="?/receive" use:enhance>
				<Button type="submit"
					>{t('Registrar recepción de las unidades', 'Record receipt of the units')}</Button
				>
			</form>
		{/if}
		{#if canManage && (ret.status === 'REQUESTED' || ret.status === 'APPROVED')}
			<form method="post" action="?/reject" class="flex flex-wrap items-end gap-2" use:enhance>
				<input
					name="reason"
					required
					maxlength={500}
					placeholder={t('Motivo del rechazo', 'Reason for rejection')}
					class="{field} flex-1"
				/>
				<Button type="submit" variant="danger">{t('Rechazar', 'Reject')}</Button>
			</form>
		{/if}
	</section>

	<section class="card flex flex-col gap-3 p-5">
		<h2 class="font-semibold text-stone-900">{t('Unidades', 'Units')}</h2>
		{#each ret.items as item (item.id)}
			<div class="flex flex-col gap-2 rounded-lg border border-stone-200 p-3">
				<p>
					<span class="font-medium">{item.quantity} × {item.productName}</span>
					<span class="text-stone-500"
						>· {item.sku} · {t('lote', 'lot')} {item.lotNumber} · {formatMoney(item.amount)}</span
					>
				</p>
				<p>
					{DISPOSITION_LABELS[item.disposition]}{item.inspectedBy
						? ` · ${item.inspectedBy.name}, ${formatDateTime(item.inspectedAt)}`
						: ''}{item.conditionNotes ? ` · ${item.conditionNotes}` : ''}
				</p>
				{#if canInspect && ret.status === 'RECEIVED' && item.disposition === 'PENDING_INSPECTION'}
					<form method="post" action="?/inspect" class="flex flex-wrap items-end gap-2" use:enhance>
						<input type="hidden" name="itemId" value={item.id} />
						<select name="disposition" class={field}>
							<option value="RESTOCK">{t('Reincorporar a su lote', 'Restock to its lot')}</option>
							<option value="DESTROY">{t('Destruir', 'Destroy')}</option>
							<option value="RETURN_TO_SUPPLIER"
								>{t('Devolver al proveedor', 'Return to supplier')}</option
							>
						</select>
						<input
							name="conditionNotes"
							maxlength={500}
							placeholder={t('Estado del producto', 'Product status')}
							class="{field} flex-1"
						/>
						<Button type="submit">{t('Registrar inspección', 'Record inspection')}</Button>
					</form>
				{/if}
			</div>
		{/each}
		<p class="text-xs text-stone-500">
			{t(
				'Solo se reincorpora si el lote sigue disponible y vigente; en otro caso, destruya o devuelva al proveedor.',
				'It is only restocked if the lot is still available and in date; otherwise, destroy it or return it to the supplier.'
			)}
		</p>
	</section>

	{#if ret.refunds.length > 0}
		<section class="card p-5">
			<h2 class="mb-2 font-semibold text-stone-900">{t('Reembolsos', 'Refunds')}</h2>
			<ul>
				{#each ret.refunds as r (r.id)}
					<li>
						{formatMoney(r.amount)} · {REFUND_STATUS_LABELS[r.status]}{r.reference
							? ` · ${t('ref.', 'ref.')} ${r.reference}`
							: ''}
					</li>
				{/each}
			</ul>
		</section>
	{/if}
</div>
