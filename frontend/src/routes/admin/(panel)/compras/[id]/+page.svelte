<script lang="ts">
	import { t } from '#lib/i18n.ts';
	import { enhance } from '$app/forms';
	import { resolve } from '$app/paths';
	import ReceiptForm from '#lib/components/admin/ReceiptForm.svelte';
	import PageHeading from '#lib/components/PageHeading.svelte';
	import Alert from '#lib/components/ui/Alert.svelte';
	import Badge from '#lib/components/ui/Badge.svelte';
	import ConfirmButton from '#lib/components/ui/ConfirmButton.svelte';
	import {
		can,
		formatDate,
		formatDateTime,
		formatMoney,
		formatUnitCost,
		formatOrderNumber,
		LOT_STATUS_LABELS,
		PURCHASE_ORDER_STATUS_LABELS,
		PURCHASE_ORDER_STATUS_TONES
	} from '#lib/utils/labels.ts';
	import type { PageProps } from './$types';

	let { data, form }: PageProps = $props();
	const order = $derived(data.order);
	const canManage = $derived(can(data.staff, 'purchases.manage'));
	const canApprove = $derived(can(data.staff, 'purchases.approve'));
	const canReceive = $derived(can(data.staff, 'purchases.receive'));
	const receivable = $derived(order.status === 'APPROVED' || order.status === 'PARTIALLY_RECEIVED');
</script>

<PageHeading title={formatOrderNumber('OC', order.number)} description={order.supplier.name}>
	{#snippet actions()}
		{#if order.status === 'DRAFT' && canManage}
			<a
				href={resolve(`admin/compras/${order.id}/editar`)}
				class="rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm hover:bg-stone-50"
				>{t('Editar', 'Edit')}</a
			>
		{/if}
		<a
			href={resolve('admin/compras')}
			class="rounded-lg px-3 py-2 text-sm text-stone-700 hover:bg-stone-200"
			>{t('← Volver', '← Back')}</a
		>
	{/snippet}
</PageHeading>

<div class="flex flex-col gap-6">
	<Alert variant="success" messages={form && 'success' in form ? form.success : undefined} />
	<Alert variant="error" messages={form && 'messages' in form ? form.messages : undefined} />

	<section class="card flex flex-wrap items-center gap-x-8 gap-y-2 p-5 text-sm">
		<Badge tone={PURCHASE_ORDER_STATUS_TONES[order.status]}
			>{PURCHASE_ORDER_STATUS_LABELS[order.status]}</Badge
		>
		<span>{t('Fecha', 'Date')}: {formatDate(order.orderDate)}</span>
		<span>{t('Esperada', 'Expected')}: {formatDate(order.expectedDate)}</span>
		<span>{t('Creada por', 'Created by')} {order.createdBy.name}</span>
		{#if order.approvedBy}<span
				>{t('Aprobada por', 'Approved by')}
				{order.approvedBy.name} ({formatDateTime(order.approvedAt)})</span
			>{/if}
		{#if order.notes}<span class="w-full text-stone-600">{order.notes}</span>{/if}
	</section>

	{#if canApprove}
		<div class="flex flex-wrap gap-2">
			{#if order.status === 'DRAFT'}
				<form method="post" action="?/approve" use:enhance>
					<ConfirmButton
						variant="primary"
						message={t(
							'¿Aprobar la orden? Ya no podrá editarse.',
							'Approve the order? It can no longer be edited.'
						)}
						confirmLabel={t('Aprobar', 'Approve')}
					>
						{t('Aprobar', 'Approve')}
					</ConfirmButton>
				</form>
			{/if}
			{#if order.status === 'DRAFT' || order.status === 'APPROVED'}
				<form method="post" action="?/cancel" use:enhance>
					<ConfirmButton
						message={t('¿Cancelar la orden de compra?', 'Cancel the purchase order?')}
						confirmLabel={t('Cancelar orden', 'Cancel order')}
					>
						{t('Cancelar orden', 'Cancel order')}
					</ConfirmButton>
				</form>
			{/if}
			{#if order.status === 'PARTIALLY_RECEIVED'}
				<form method="post" action="?/close" use:enhance>
					<ConfirmButton
						variant="secondary"
						message={t(
							'Se cerrará la orden y el faltante ya no se esperará. ¿Continuar?',
							'The order will be closed and the shortfall will no longer be expected. Continue?'
						)}
						confirmLabel={t('Cerrar', 'Close')}
						>{t('Cerrar con faltante', 'Close with shortfall')}</ConfirmButton
					>
				</form>
			{/if}
		</div>
	{/if}

	<section class="card overflow-x-auto">
		<table class="min-w-full divide-y divide-stone-200 text-sm">
			<thead
				class="bg-stone-50 text-left text-xs font-medium tracking-wide text-stone-500 uppercase"
			>
				<tr>
					<th class="px-4 py-3">{t('Producto', 'Product')}</th>
					<th class="px-4 py-3 text-right">{t('Pedido', 'Order')}</th>
					<th class="px-4 py-3 text-right">{t('Recibido', 'Received')}</th>
					<th class="px-4 py-3 text-right">{t('Costo unit.', 'Unit cost')}</th>
					<th class="px-4 py-3 text-right">{t('Subtotal', 'Subtotal')}</th>
					<th class="px-4 py-3 text-right">{t('IVA', 'VAT')}</th>
					<th class="px-4 py-3 text-right">{t('Total', 'Total')}</th>
				</tr>
			</thead>
			<tbody class="divide-y divide-stone-100">
				{#each order.items as item (item.id)}
					<tr>
						<td class="px-4 py-3"
							>{item.product.name}
							<p class="text-stone-500">{item.product.sku}</p></td
						>
						<td class="px-4 py-3 text-right">{item.quantityOrdered}</td>
						<td class="px-4 py-3 text-right">{item.quantityReceived}</td>
						<td class="px-4 py-3 text-right">{formatUnitCost(item.unitCost)}</td>
						<td class="px-4 py-3 text-right">{formatMoney(item.lineSubtotal)}</td>
						<td class="px-4 py-3 text-right">{formatMoney(item.lineTax)}</td>
						<td class="px-4 py-3 text-right">{formatMoney(item.lineTotal)}</td>
					</tr>
				{/each}
			</tbody>
			<tfoot class="bg-stone-50 text-sm font-medium">
				<tr>
					<td class="px-4 py-3" colspan="4">{t('Totales', 'Totals')}</td>
					<td class="px-4 py-3 text-right">{formatMoney(order.subtotal)}</td>
					<td class="px-4 py-3 text-right">{formatMoney(order.taxTotal)}</td>
					<td class="px-4 py-3 text-right">{formatMoney(order.total)}</td>
				</tr>
			</tfoot>
		</table>
	</section>

	{#if receivable && canReceive}
		<section class="card p-6">
			<h2 class="mb-4 font-medium text-stone-900">{t('Registrar recepción', 'Record receipt')}</h2>
			<ReceiptForm {order} />
		</section>
	{/if}

	{#if order.receipts.length > 0}
		<section class="flex flex-col gap-3">
			<h2 class="font-medium text-stone-900">{t('Recepciones', 'Receipts')}</h2>
			{#each order.receipts as receipt (receipt.id)}
				<div class="card p-4 text-sm">
					<p class="font-medium text-stone-800">
						{formatOrderNumber('REC', receipt.number)} · {formatDateTime(receipt.receivedAt)} ·
						{receipt.receivedBy.name}
						{#if receipt.supplierInvoiceNumber}· {t('Factura', 'Invoice')}
							{receipt.supplierInvoiceNumber}{/if}
					</p>
					<ul class="mt-2 list-disc pl-5 text-stone-600">
						{#each receipt.items as item (item.id)}
							<li>
								{item.product.name}: {item.quantity}
								{t('u.', 'u.')} · {t('lote', 'lot')}
								{item.lot.lotNumber} · {t('vence', 'expires')}
								{formatDate(item.lot.expirationDate)} · {formatUnitCost(item.unitCost)} · {LOT_STATUS_LABELS[
									item.initialStatus
								]}
							</li>
						{/each}
					</ul>
				</div>
			{/each}
		</section>
	{/if}
</div>
