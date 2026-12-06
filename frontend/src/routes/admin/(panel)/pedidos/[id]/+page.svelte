<script lang="ts">
	import { t } from '#lib/i18n.ts';
	import { enhance } from '$app/forms';
	import { resolve } from '$app/paths';
	import PageHeading from '#lib/components/PageHeading.svelte';
	import OrderTotals from '#lib/components/store/OrderTotals.svelte';
	import Alert from '#lib/components/ui/Alert.svelte';
	import Badge from '#lib/components/ui/Badge.svelte';
	import Button from '#lib/components/ui/Button.svelte';
	import ConfirmButton from '#lib/components/ui/ConfirmButton.svelte';
	import {
		can,
		DISPOSITION_LABELS,
		formatDate,
		formatDateTime,
		formatMoney,
		formatOrderNumber,
		ORDER_STATUS_LABELS,
		ORDER_STATUS_TONES,
		PAYMENT_METHOD_LABELS,
		PAYMENT_STATUS_LABELS,
		PAYMENT_STATUS_TONES,
		REFUND_METHOD_LABELS,
		REFUND_STATUS_LABELS,
		REFUND_STATUS_TONES,
		RETURN_STATUS_LABELS,
		RETURN_STATUS_TONES,
		SHIPMENT_STATUS_LABELS
	} from '#lib/utils/labels.ts';
	import type { PageProps } from './$types';

	let { data, form }: PageProps = $props();
	const order = $derived(data.order);
	const label = $derived(formatOrderNumber('PED', order.number));
	const has = (action: (typeof data.order.actions)[number]) => order.actions.includes(action);
	const allowed = (permission: string) => can(data.staff, permission);
	const isCod = $derived(order.paymentMethod === 'CASH_ON_DELIVERY');
	const s = $derived(order.shipping);
	const keep =
		() =>
		async ({ update }: { update: (o: { reset: boolean }) => Promise<void> }) =>
			update({ reset: true });
	const field =
		'rounded-lg border-stone-300 text-sm shadow-sm focus:border-brand-600 focus:ring-brand-600';
	const box = 'flex flex-col gap-3 card p-5 text-sm';
	const proofPath = (paymentId: string) => resolve(`admin/pagos/${paymentId}/comprobante`);
</script>

<!-- Los enlaces de rastreo apuntan al sitio externo de la mensajería. -->
<!-- eslint-disable svelte/no-navigation-without-resolve -->

<PageHeading
	title="{t('Pedido', 'Order')} {label}"
	description="{t('Realizado el', 'Placed on')} {formatDateTime(order.placedAt)}"
>
	{#snippet actions()}
		<a
			href={resolve('admin/pedidos')}
			class="rounded-lg px-3 py-2 text-sm text-stone-700 hover:bg-stone-200"
			>{t('← Pedidos', '← Orders')}</a
		>
	{/snippet}
</PageHeading>

<div class="flex flex-col gap-4">
	<Alert variant="success" messages={form && 'success' in form ? form.success : undefined} />
	<Alert variant="error" messages={form && 'messages' in form ? form.messages : undefined} />

	<section class="{box} sm:flex-row sm:flex-wrap sm:items-center">
		<Badge tone={ORDER_STATUS_TONES[order.status]}>{ORDER_STATUS_LABELS[order.status]}</Badge>
		<span>{PAYMENT_METHOD_LABELS[order.paymentMethod]} · {formatMoney(order.total)}</span>
		{#if order.reservationExpiresAt && ['PENDING_PAYMENT', 'PENDING_CONFIRMATION'].includes(order.status)}
			<span class="text-stone-600"
				>{t('Reserva hasta', 'Reserved until')} {formatDateTime(order.reservationExpiresAt)}</span
			>
		{/if}
		{#if order.cancelReason}
			<span class="text-stone-600">
				{t('Cancelado', 'Cancelled')}: {order.cancelReason}{order.cancelledBy
					? ` (${order.cancelledBy.name})`
					: ''}
			</span>
		{/if}
	</section>

	<!-- Acciones del flujo según el estado y los permisos. -->
	{#if order.actions.length > 0}
		<section class="{box} gap-4">
			<h2 class="font-semibold text-stone-900">{t('Acciones', 'Actions')}</h2>
			<div class="flex flex-wrap gap-3">
				{#if has('confirm') && allowed('orders.manage')}
					<form method="post" action="?/confirm" use:enhance>
						<Button type="submit"
							>{t('Confirmar pedido contra entrega', 'Confirm cash-on-delivery order')}</Button
						>
					</form>
				{/if}
				{#if has('prepare') && allowed('orders.manage')}
					<form method="post" action="?/prepare" use:enhance>
						<Button type="submit">{t('Pasar a preparación', 'Move to preparation')}</Button>
					</form>
				{/if}
			</div>

			{#if has('dispatch') && allowed('shipments.manage')}
				<form
					method="post"
					action="?/dispatch"
					class="grid gap-3 sm:grid-cols-4 sm:items-end"
					use:enhance={keep}
				>
					<label class="flex flex-col gap-1">
						<span class="font-medium text-stone-700">{t('Mensajería', 'Courier')}</span>
						<select name="courierId" required class={field}>
							{#each data.couriers as c (c.id)}<option value={c.id}>{c.name}</option>{/each}
						</select>
					</label>
					<label class="flex flex-col gap-1">
						<span class="font-medium text-stone-700">{t('Número de guía', 'Tracking number')}</span>
						<input name="trackingNumber" maxlength={100} class={field} />
					</label>
					<label class="flex flex-col gap-1">
						<span class="font-medium text-stone-700"
							>{t('Costo de la mensajería (Q)', 'Courier cost (Q)')}</span
						>
						<input
							name="courierCost"
							inputmode="decimal"
							pattern={'\\d{1,10}(\\.\\d{1,2})?'}
							class={field}
						/>
					</label>
					<Button type="submit" disabled={data.couriers.length === 0}
						>{t('Despachar', 'Dispatch')}</Button
					>
					{#if data.couriers.length === 0}
						<p class="text-amber-800 sm:col-span-4">
							{t(
								'Registre una mensajería activa para despachar.',
								'Add an active courier to dispatch.'
							)}
						</p>
					{/if}
					<p class="text-xs text-stone-500 sm:col-span-4">
						{t(
							'Al despachar se descuentan del inventario los lotes reservados.',
							'On dispatch, the reserved lots are deducted from inventory.'
						)}
					</p>
				</form>
			{/if}

			{#if has('addEvent') && allowed('shipments.manage')}
				<form
					method="post"
					action="?/event"
					class="grid gap-3 sm:grid-cols-4 sm:items-end"
					use:enhance={keep}
				>
					<label class="flex flex-col gap-1">
						<span class="font-medium text-stone-700">{t('Seguimiento', 'Tracking')}</span>
						<select name="status" class={field}>
							<option value="IN_TRANSIT">{t('En tránsito', 'In transit')}</option>
							<option value="DISPATCHED">{t('Despachado', 'Dispatched')}</option>
						</select>
					</label>
					<label class="flex flex-col gap-1">
						<span class="font-medium text-stone-700">{t('Descripción', 'Description')}</span>
						<input name="description" required maxlength={300} class={field} />
					</label>
					<label class="flex flex-col gap-1">
						<span class="font-medium text-stone-700">{t('Ubicación', 'Location')}</span>
						<input name="location" maxlength={150} class={field} />
					</label>
					<Button type="submit" variant="secondary">{t('Agregar evento', 'Add event')}</Button>
				</form>
			{/if}

			{#if has('deliver') && allowed('shipments.manage') && (!isCod || allowed('payments.collect'))}
				<form
					method="post"
					action="?/deliver"
					class="grid gap-3 sm:grid-cols-4 sm:items-end"
					use:enhance={keep}
				>
					<label class="flex flex-col gap-1">
						<span class="font-medium text-stone-700">{t('Recibió', 'Received by')}</span>
						<input name="receivedByName" maxlength={150} class={field} />
					</label>
					{#if isCod}
						<label class="flex flex-col gap-1">
							<span class="font-medium text-stone-700"
								>{t('Monto cobrado (Q)', 'Amount collected (Q)')}</span
							>
							<input
								name="collectedAmount"
								required
								value={order.total}
								inputmode="decimal"
								pattern={'\\d{1,10}(\\.\\d{1,2})?'}
								class={field}
							/>
						</label>
					{/if}
					<label class="flex flex-col gap-1">
						<span class="font-medium text-stone-700"
							>{t('Nota', 'Note')}{isCod
								? t(
										' (obligatoria si el cobro difiere)',
										' (required if the amount collected differs)'
									)
								: ''}</span
						>
						<input name="note" maxlength={500} class={field} />
					</label>
					<Button type="submit">{t('Registrar entrega', 'Record delivery')}</Button>
				</form>
			{/if}

			{#if has('fail') && allowed('shipments.manage')}
				<form
					method="post"
					action="?/fail"
					class="flex flex-wrap items-end gap-3"
					use:enhance={keep}
				>
					<label class="flex flex-1 flex-col gap-1">
						<span class="font-medium text-stone-700"
							>{t('Motivo de la entrega fallida', 'Reason for failed delivery')}</span
						>
						<input name="note" required maxlength={500} class={field} />
					</label>
					<Button type="submit" variant="secondary"
						>{t('Entrega fallida', 'Delivery failed')}</Button
					>
				</form>
			{/if}

			{#if has('redispatch') && allowed('shipments.manage')}
				<form
					method="post"
					action="?/redispatch"
					class="flex flex-wrap items-end gap-3"
					use:enhance={keep}
				>
					<label class="flex flex-col gap-1">
						<span class="font-medium text-stone-700"
							>{t('Nueva guía (opcional)', 'New tracking number (optional)')}</span
						>
						<input name="trackingNumber" maxlength={100} class={field} />
					</label>
					<label class="flex flex-1 flex-col gap-1">
						<span class="font-medium text-stone-700">{t('Nota', 'Note')}</span>
						<input name="note" maxlength={500} class={field} />
					</label>
					<Button type="submit">{t('Reintentar entrega', 'Retry delivery')}</Button>
				</form>
			{/if}

			{#if has('returnToStore') && allowed('shipments.manage')}
				<form
					method="post"
					action="?/returnToStore"
					class="flex flex-wrap items-end gap-3"
					use:enhance={keep}
				>
					<label class="flex flex-1 flex-col gap-1">
						<span class="font-medium text-stone-700"
							>{t('El paquete volvió a la tienda', 'The package came back to the store')}</span
						>
						<input name="note" required maxlength={500} class={field} />
					</label>
					<Button type="submit" variant="secondary"
						>{t('Registrar devolución del paquete', 'Record package return')}</Button
					>
				</form>
			{/if}

			{#if has('cancel') && allowed('orders.manage')}
				<form
					method="post"
					action="?/cancel"
					class="flex flex-wrap items-end gap-3"
					use:enhance={keep}
				>
					<label class="flex flex-1 flex-col gap-1">
						<span class="font-medium text-stone-700"
							>{t('Motivo de la cancelación', 'Cancellation reason')}</span
						>
						<input name="reason" required maxlength={500} class={field} />
					</label>
					<ConfirmButton
						message={t(
							`¿Cancelar el pedido ${label}? Se liberan las reservas.`,
							`Cancel order ${label}? The reservations will be released.`
						)}
						confirmLabel={t('Cancelar pedido', 'Cancel order')}
					>
						{t('Cancelar pedido', 'Cancel order')}
					</ConfirmButton>
				</form>
			{/if}
		</section>
	{/if}

	<div class="grid gap-4 md:grid-cols-2">
		<section class={box}>
			<h2 class="font-semibold text-stone-900">
				{t('Cliente y entrega', 'Customer and delivery')}
			</h2>
			<p>
				{order.customerName} · {order.customerEmail}{order.customerPhone
					? ` · ${order.customerPhone}`
					: ''}
			</p>
			<p>{t('NIT', 'Tax ID')} {order.billingTaxId} · {order.billingName}</p>
			{#if order.receipt}
				<p>
					<a
						href={resolve(`admin/facturacion/${order.receipt.id}`)}
						class="text-brand-800 hover:underline"
						>{t('Comprobante', 'Receipt')} {formatOrderNumber('CI', order.receipt.number)}</a
					>
					· {order.receipt.status === 'VOIDED'
						? t('anulado', 'voided')
						: order.receipt.felStatus === 'CERTIFIED'
							? `FEL ${order.receipt.felSeries}-${order.receipt.felNumber}`
							: t('FEL pendiente', 'FEL pending')}
				</p>
			{/if}
			<p class="text-stone-600">
				{s.recipientName} · {s.phone}<br />
				{s.addressLine1}{s.addressLine2 ? `, ${s.addressLine2}` : ''}{s.zone
					? `, ${t('zona', 'zone')} ${s.zone}`
					: ''},
				{s.municipality}, {s.department}
			</p>
			{#if s.reference}<p class="text-stone-500">
					{t('Referencia', 'Reference')}: {s.reference}
				</p>{/if}
			{#if order.customerNotes}<p class="text-stone-500">
					{t('Indicaciones', 'Instructions')}: {order.customerNotes}
				</p>{/if}
			<p>{t('Envío', 'Shipping')}: {s.methodName} ({formatMoney(s.cost)})</p>
		</section>

		<section class={box}>
			<h2 class="font-semibold text-stone-900">{t('Envío', 'Shipping')}</h2>
			{#if order.adminShipment}
				{@const sh = order.adminShipment}
				<p>
					{sh.courierName} · {SHIPMENT_STATUS_LABELS[sh.status]}{sh.trackingNumber
						? ` · ${t('Guía', 'Tracking')} ${sh.trackingNumber}`
						: ''}
				</p>
				{#if sh.trackingUrl}
					<a
						href={sh.trackingUrl}
						target="_blank"
						rel="noopener noreferrer"
						class="text-brand-800 hover:underline">{t('Rastrear ↗', 'Track ↗')}</a
					>
				{/if}
				{#if sh.courierCost}<p class="text-stone-500">
						{t('Costo de la mensajería', 'Courier cost')}: {formatMoney(sh.courierCost)}
					</p>{/if}
				<ol class="flex flex-col gap-1 border-l border-stone-200 pl-3">
					{#each sh.events as e, i (i)}
						<li>
							{e.description}
							<span class="text-xs text-stone-500"
								>· {formatDateTime(e.occurredAt)}{e.location ? ` · ${e.location}` : ''}</span
							>
						</li>
					{/each}
				</ol>
			{:else}
				<p class="text-stone-500">{t('Aún no se despacha.', 'Not dispatched yet.')}</p>
			{/if}
		</section>
	</div>

	<section class={box}>
		<h2 class="font-semibold text-stone-900">{t('Productos y lotes', 'Products and lots')}</h2>
		<table class="min-w-full text-sm">
			<thead class="text-left text-xs text-stone-500 uppercase">
				<tr>
					<th class="py-2">{t('Producto', 'Product')}</th>
					<th class="py-2 text-right">{t('Precio', 'Price')}</th>
					<th class="py-2 text-right">{t('Cant.', 'Qty')}</th>
					<th class="py-2 text-right">{t('Devueltas', 'Returned')}</th>
					<th class="py-2 text-right">{t('Total', 'Total')}</th>
				</tr>
			</thead>
			<tbody class="divide-y divide-stone-100">
				{#each order.items as item (item.id)}
					<tr>
						<td class="py-2">
							{item.productName} <span class="text-xs text-stone-500">{item.sku}</span>
							<ul class="text-xs text-stone-500">
								{#each order.reservations.filter((r) => r.orderItemId === item.id) as r (r.lotId)}
									<li>
										{t('Lote', 'Lot')}
										{r.lotNumber} ({t('vence', 'expires')}
										{formatDate(r.expirationDate)}): {r.quantity}
										· {r.status}
									</li>
								{/each}
							</ul>
						</td>
						<td class="py-2 text-right">{formatMoney(item.unitPrice)}</td>
						<td class="py-2 text-right">{item.quantity}</td>
						<td class="py-2 text-right">{item.quantityReturned}</td>
						<td class="py-2 text-right">{formatMoney(item.lineTotal)}</td>
					</tr>
				{/each}
			</tbody>
		</table>
		<div class="ml-auto w-full max-w-xs">
			<OrderTotals
				subtotal={order.subtotal}
				discountTotal={order.discountTotal}
				shippingCost={order.shippingCost}
				taxTotal={order.taxTotal}
				total={order.total}
			/>
		</div>
	</section>

	<section class={box}>
		<h2 class="font-semibold text-stone-900">{t('Pagos', 'Payments')}</h2>
		{#each order.payments as p (p.id)}
			<div class="flex flex-col gap-2 rounded-lg border border-stone-200 p-3">
				<div class="flex flex-wrap items-center gap-2">
					<Badge tone={PAYMENT_STATUS_TONES[p.status]}>{PAYMENT_STATUS_LABELS[p.status]}</Badge>
					<span>{PAYMENT_METHOD_LABELS[p.method]} · {formatMoney(p.amount)}</span>
					<span class="text-xs text-stone-500">{formatDateTime(p.createdAt)}</span>
				</div>
				{#if p.bankAccount}
					<p>
						{p.bankAccount.bankName}
						{p.bankAccount.accountNumber} · {t('referencia', 'reference')}
						{p.bankReference} · {formatDate(p.transferDate)}
					</p>
				{/if}
				{#if p.hasProof && allowed('payments.verify')}
					<a
						href={proofPath(p.id)}
						target="_blank"
						rel="noopener"
						class="text-brand-800 hover:underline"
						>{t('Ver comprobante', 'View receipt')} ({p.proofMimeType === 'application/pdf'
							? 'PDF'
							: t('imagen', 'image')}) ↗</a
					>
				{/if}
				{#if p.rejectionReason}<p class="text-red-700">
						{t('Rechazado', 'Rejected')}: {p.rejectionReason}
					</p>{/if}
				{#if p.verifiedBy}<p class="text-stone-500">
						{t('Verificó', 'Verified by')}
						{p.verifiedBy.name} · {formatDateTime(p.verifiedAt)}
					</p>{/if}
				{#if p.collectedAmount}
					<p>
						{t('Cobrado', 'Collected')}
						{formatMoney(p.collectedAmount)}
						{t('por', 'by')}
						{p.collectedBy?.name} · {formatDateTime(p.collectedAt)}
						{#if p.collectionNote}<span class="text-stone-500">· {p.collectionNote}</span>{/if}
					</p>
				{/if}

				{#if p.status === 'IN_REVIEW' && allowed('payments.verify')}
					<div class="flex flex-wrap items-end gap-3">
						<form method="post" action="?/approvePayment" use:enhance>
							<input type="hidden" name="paymentId" value={p.id} />
							<Button type="submit">{t('Aprobar transferencia', 'Approve transfer')}</Button>
						</form>
						<form
							method="post"
							action="?/rejectPayment"
							class="flex flex-1 flex-wrap items-end gap-2"
							use:enhance={keep}
						>
							<input type="hidden" name="paymentId" value={p.id} />
							<label class="flex flex-1 flex-col gap-1">
								<span class="font-medium text-stone-700"
									>{t('Motivo del rechazo', 'Reason for rejection')}</span
								>
								<input name="reason" required maxlength={500} class={field} />
							</label>
							<Button type="submit" variant="danger">{t('Rechazar', 'Reject')}</Button>
						</form>
					</div>
				{/if}

				{#if p.refunds.length > 0}
					<ul class="flex flex-col gap-2">
						{#each p.refunds as r (r.id)}
							<li class="flex flex-wrap items-center gap-2">
								<Badge tone={REFUND_STATUS_TONES[r.status]}>{REFUND_STATUS_LABELS[r.status]}</Badge>
								<span
									>{t('Reembolso', 'Refund')}
									{formatMoney(r.amount)} · {REFUND_METHOD_LABELS[r.method]} · {r.reason}</span
								>
								{#if r.reference}<span class="text-stone-500"
										>{t('Ref.', 'Ref.')} {r.reference}</span
									>{/if}
								{#if r.status === 'PENDING' && allowed('refunds.manage')}
									<form
										method="post"
										action="?/completeRefund"
										class="flex items-end gap-2"
										use:enhance={keep}
									>
										<input type="hidden" name="refundId" value={r.id} />
										<input
											name="reference"
											required
											maxlength={100}
											placeholder={t('Referencia', 'Reference')}
											class={field}
										/>
										<Button type="submit" variant="secondary">{t('Completar', 'Complete')}</Button>
									</form>
									<form method="post" action="?/cancelRefund" use:enhance>
										<input type="hidden" name="refundId" value={r.id} />
										<Button type="submit" variant="ghost">{t('Anular', 'Void')}</Button>
									</form>
								{/if}
							</li>
						{/each}
					</ul>
				{/if}

				{#if Number(p.refundableAmount) > 0 && allowed('refunds.manage')}
					<form
						method="post"
						action="?/createRefund"
						class="grid gap-2 sm:grid-cols-5 sm:items-end"
						use:enhance={keep}
					>
						<input type="hidden" name="paymentId" value={p.id} />
						<label class="flex flex-col gap-1">
							<span class="font-medium text-stone-700"
								>{t('Reembolsar', 'Refund')} ({t('máx.', 'max.')}
								{formatMoney(p.refundableAmount)})</span
							>
							<input
								name="amount"
								required
								inputmode="decimal"
								pattern={'\\d{1,10}(\\.\\d{1,2})?'}
								class={field}
							/>
						</label>
						<label class="flex flex-col gap-1">
							<span class="font-medium text-stone-700">{t('Medio', 'Method')}</span>
							<select name="method" class={field}>
								<option value="BANK_TRANSFER">{t('Transferencia', 'Transfer')}</option>
								<option value="CASH">{t('Efectivo', 'Cash')}</option>
							</select>
						</label>
						<label class="flex flex-col gap-1">
							<span class="font-medium text-stone-700">{t('Devolución', 'Return')}</span>
							<select name="returnId" class={field}>
								<option value="">{t('Ninguna', 'None')}</option>
								{#each order.returns as ret (ret.id)}
									<option value={ret.id}>DEV-{ret.number} ({formatMoney(ret.amount)})</option>
								{/each}
							</select>
						</label>
						<label class="flex flex-col gap-1">
							<span class="font-medium text-stone-700">{t('Motivo', 'Reason')}</span>
							<input name="reason" required maxlength={500} class={field} />
						</label>
						<Button type="submit" variant="secondary"
							>{t('Registrar reembolso', 'Record refund')}</Button
						>
					</form>
				{/if}
			</div>
		{/each}
	</section>

	<section class={box}>
		<h2 class="font-semibold text-stone-900">{t('Devoluciones', 'Returns')}</h2>
		{#if order.returnDeadline}
			<p class="text-stone-500">
				{t('Plazo para registrar devoluciones: hasta el', 'Returns can be recorded until')}
				{formatDate(order.returnDeadline)}.
			</p>
		{/if}
		{#each order.returns as ret (ret.id)}
			<div class="flex flex-wrap items-center gap-2">
				<a
					href={resolve(`admin/devoluciones/${ret.id}`)}
					class="font-medium text-brand-800 hover:underline">DEV-{ret.number}</a
				>
				<Badge tone={RETURN_STATUS_TONES[ret.status]}>{RETURN_STATUS_LABELS[ret.status]}</Badge>
				<span>{ret.reason} · {formatMoney(ret.amount)}</span>
				<span class="text-xs text-stone-500">
					{ret.items
						.map((i) => `${i.quantity} × ${i.productName} (${DISPOSITION_LABELS[i.disposition]})`)
						.join('; ')}
				</span>
			</div>
		{:else}
			<p class="text-stone-500">{t('Sin devoluciones.', 'No returns.')}</p>
		{/each}
		{#if has('createReturn') && allowed('returns.manage')}
			<form
				method="post"
				action="?/createReturn"
				class="flex flex-col gap-3 border-t border-stone-100 pt-3"
				use:enhance={keep}
			>
				<h3 class="font-medium text-stone-800">{t('Registrar devolución', 'Record return')}</h3>
				{#each order.items.filter((i) => i.quantityReturned < i.quantity) as item (item.id)}
					<label class="flex items-center gap-3">
						<input type="hidden" name="orderItemId" value={item.id} />
						<input
							type="number"
							name="quantity"
							min={0}
							max={item.quantity - item.quantityReturned}
							value={0}
							class="{field} w-20"
						/>
						<span
							>{item.productName} ({t('hasta', 'up to')}
							{item.quantity - item.quantityReturned})</span
						>
					</label>
				{/each}
				<input
					name="reason"
					required
					maxlength={500}
					placeholder={t('Motivo', 'Reason')}
					class={field}
				/>
				<input
					name="notes"
					maxlength={1000}
					placeholder={t('Notas (opcional)', 'Notes (optional)')}
					class={field}
				/>
				<p class="text-xs text-stone-500">
					{t(
						'Las unidades devueltas no vuelven al inventario hasta que el responsable técnico las inspeccione.',
						'Returned units do not go back into inventory until the technical lead inspects them.'
					)}
				</p>
				<div>
					<Button type="submit" variant="secondary"
						>{t('Registrar devolución', 'Record return')}</Button
					>
				</div>
			</form>
		{/if}
	</section>

	<section class={box}>
		<h2 class="font-semibold text-stone-900">{t('Historial', 'History')}</h2>
		<ol class="flex flex-col gap-1">
			{#each order.history as h, i (i)}
				<li class="flex flex-wrap justify-between gap-2">
					<span>{ORDER_STATUS_LABELS[h.toStatus]}{h.note ? ` · ${h.note}` : ''}</span>
					<span class="text-stone-500">{formatDateTime(h.createdAt)}</span>
				</li>
			{/each}
		</ol>
	</section>
</div>
