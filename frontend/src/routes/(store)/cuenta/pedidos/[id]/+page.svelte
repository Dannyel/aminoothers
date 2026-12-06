<script lang="ts">
	import { t } from '#lib/i18n.ts';
	import { enhance } from '$app/forms';
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import PageHeading from '#lib/components/PageHeading.svelte';
	import OrderTotals from '#lib/components/store/OrderTotals.svelte';
	import Alert from '#lib/components/ui/Alert.svelte';
	import Badge from '#lib/components/ui/Badge.svelte';
	import Button from '#lib/components/ui/Button.svelte';
	import ConfirmButton from '#lib/components/ui/ConfirmButton.svelte';
	import {
		formatDateTime,
		formatMoney,
		formatOrderNumber,
		ORDER_STATUS_LABELS,
		ORDER_STATUS_TONES,
		PAYMENT_METHOD_LABELS,
		PAYMENT_STATUS_LABELS,
		SHIPMENT_STATUS_LABELS
	} from '#lib/utils/labels.ts';
	import type { PageProps } from './$types';

	let { data, form }: PageProps = $props();
	const order = $derived(data.order);
	const label = $derived(formatOrderNumber('PED', order.number));
	const isNew = $derived(page.url.searchParams.get('nuevo') === '1');
	const pending = $derived(
		order.status === 'PENDING_PAYMENT' || order.status === 'PENDING_CONFIRMATION'
	);
	const s = $derived(order.shipping);
	const values = $derived(form && 'values' in form ? form.values : undefined);
	const today = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Guatemala' }).format(
		new Date()
	);
	let sending = $state(false);
	const field =
		'rounded-lg border-stone-300 text-sm shadow-sm focus:border-brand-600 focus:ring-brand-600';
</script>

<!-- El enlace de rastreo apunta al sitio externo de la mensajería. -->
<!-- eslint-disable svelte/no-navigation-without-resolve -->

<svelte:head>
	<title>{t('Pedido', 'Order')} {label} · {data.info.tradeName}</title>
</svelte:head>

<PageHeading
	title="{t('Pedido', 'Order')} {label}"
	description="{t('Realizado el', 'Placed on')} {formatDateTime(order.placedAt)}"
>
	{#snippet actions()}
		<a
			href={resolve('cuenta/pedidos')}
			class="rounded-lg px-3 py-2 text-sm text-stone-700 hover:bg-stone-200"
			>← {t('Mis pedidos', 'My orders')}</a
		>
	{/snippet}
</PageHeading>

<div class="flex flex-col gap-4">
	<Alert variant="success" messages={form && 'success' in form ? form.success : undefined} />
	<Alert variant="error" messages={form && 'messages' in form ? form.messages : undefined} />
	{#if isNew}
		<Alert
			variant="success"
			messages={t(
				'¡Gracias! Recibimos su pedido y le enviamos la confirmación por correo.',
				'Thank you! We received your order and sent you a confirmation email.'
			)}
		/>
	{/if}

	<section class="card flex flex-wrap items-center gap-3 p-5">
		<Badge tone={ORDER_STATUS_TONES[order.status]}>{ORDER_STATUS_LABELS[order.status]}</Badge>
		{#if pending && order.reservationExpiresAt}
			<p class="text-sm text-stone-700">
				{order.paymentMethod === 'BANK_TRANSFER'
					? t('Reservamos sus productos hasta el', 'We are holding your items until')
					: t('Confirmaremos su pedido antes del', 'We will confirm your order before')}
				<strong>{formatDateTime(order.reservationExpiresAt)}</strong>.
				{t(
					'Si no se completa en ese plazo, el pedido se cancela automáticamente.',
					'If it is not completed by then, the order is cancelled automatically.'
				)}
			</p>
		{/if}
		{#if order.status === 'PAYMENT_IN_REVIEW'}
			<p class="text-sm text-stone-700">
				{t(
					'Recibimos su comprobante. La tienda verifica cada transferencia antes de preparar el pedido.',
					'We received your receipt. The store verifies every transfer before preparing the order.'
				)}
			</p>
		{/if}
		{#if order.cancelReason}
			<p class="text-sm text-stone-700">
				{t('Motivo de la cancelación', 'Cancellation reason')}: {order.cancelReason}
			</p>
		{/if}
		{#if order.canCancel}
			<form method="post" action="?/cancel" class="ml-auto" use:enhance>
				<ConfirmButton
					message={t(
						`¿Cancelar el pedido ${label}? Los productos reservados se liberan.`,
						`Cancel order ${label}? The reserved items will be released.`
					)}
					confirmLabel={t('Sí, cancelar', 'Yes, cancel')}
				>
					{t('Cancelar pedido', 'Cancel order')}
				</ConfirmButton>
			</form>
		{/if}
	</section>

	{#if order.canSubmitTransfer}
		<section class="flex flex-col gap-4 rounded-lg border border-brand-200 bg-white p-5">
			<h2 class="font-semibold text-stone-900">
				{t('Pague por transferencia', 'Pay by bank transfer')}
			</h2>
			{#if order.paymentRejectionReason}
				<Alert
					variant="warning"
					messages={t(
						`No pudimos verificar su comprobante anterior: ${order.paymentRejectionReason}. Puede enviar uno nuevo.`,
						`We could not verify your previous receipt: ${order.paymentRejectionReason}. You can send a new one.`
					)}
				/>
			{/if}
			<p class="text-sm text-stone-700">
				{t('Transfiera', 'Transfer')} <strong>{formatMoney(order.total)}</strong>
				{t(
					'a una de estas cuentas y registre los datos de la transferencia con su comprobante.',
					'to one of these accounts and enter the transfer details with your receipt.'
				)}
			</p>
			{#if data.bankAccounts.length === 0}
				<Alert
					variant="warning"
					messages={t(
						'Por ahora no hay cuentas disponibles. Comuníquese con la tienda.',
						'No accounts are available right now. Please contact the store.'
					)}
				/>
			{:else}
				<ul class="grid gap-3 sm:grid-cols-2">
					{#each data.bankAccounts as account (account.id)}
						<li class="rounded-lg border border-stone-200 p-3 text-sm">
							<p class="font-medium text-stone-900">{account.bankName}</p>
							<p>{t('Cuenta', 'Account')} {account.accountType} {account.accountNumber}</p>
							<p class="text-stone-600">
								{t('A nombre de', 'Account holder:')}
								{account.accountHolder}
							</p>
							{#if account.instructions}<p class="text-stone-500">{account.instructions}</p>{/if}
						</li>
					{/each}
				</ul>
				<form
					method="post"
					action="?/transfer"
					enctype="multipart/form-data"
					class="grid gap-3 sm:grid-cols-2"
					use:enhance={() => {
						sending = true;
						return async ({ update }) => {
							await update();
							sending = false;
						};
					}}
				>
					<label class="flex flex-col gap-1 text-sm">
						<span class="font-medium text-stone-700"
							>{t('Cuenta a la que transfirió', 'Account you transferred to')}</span
						>
						<select name="bankAccountId" required value={values?.bankAccountId ?? ''} class={field}>
							<option value="" disabled>{t('Elija una cuenta', 'Choose an account')}</option>
							{#each data.bankAccounts as account (account.id)}
								<option value={account.id}>{account.bankName} · {account.accountNumber}</option>
							{/each}
						</select>
					</label>
					<label class="flex flex-col gap-1 text-sm">
						<span class="font-medium text-stone-700"
							>{t('Número de referencia', 'Reference number')}</span
						>
						<input
							name="bankReference"
							required
							minlength={4}
							maxlength={50}
							pattern={'[A-Za-z0-9-]{4,50}'}
							value={values?.bankReference ?? ''}
							class={field}
						/>
					</label>
					<label class="flex flex-col gap-1 text-sm">
						<span class="font-medium text-stone-700"
							>{t('Fecha de la transferencia', 'Transfer date')}</span
						>
						<input
							type="date"
							name="transferDate"
							required
							max={today}
							value={values?.transferDate ?? today}
							class={field}
						/>
					</label>
					<label class="flex flex-col gap-1 text-sm">
						<span class="font-medium text-stone-700"
							>{t('Comprobante (imagen o PDF)', 'Receipt (image or PDF)')}</span
						>
						<input
							type="file"
							name="file"
							required
							accept="image/jpeg,image/png,image/webp,application/pdf"
							class="text-sm"
						/>
					</label>
					<div class="sm:col-span-2">
						<Button type="submit" loading={sending}
							>{t('Enviar comprobante', 'Send receipt')}</Button
						>
					</div>
				</form>
			{/if}
		</section>
	{/if}

	{#if order.shipment}
		{@const shipment = order.shipment}
		<section class="card p-5 text-sm">
			<h2 class="mb-2 font-semibold text-stone-900">
				{t('Seguimiento del envío', 'Shipment tracking')}
			</h2>
			<p>
				{shipment.courierName} · {SHIPMENT_STATUS_LABELS[shipment.status]}
				{#if shipment.trackingNumber}· {t('Guía', 'Tracking')} {shipment.trackingNumber}{/if}
			</p>
			{#if shipment.trackingUrl}
				<a
					href={shipment.trackingUrl}
					target="_blank"
					rel="noopener noreferrer"
					class="text-brand-800 hover:underline"
					>{t('Rastrear en el sitio de la mensajería', "Track on the courier's website")} ↗</a
				>
			{/if}
			<ol class="mt-3 flex flex-col gap-2 border-l border-stone-200 pl-4">
				{#each shipment.events as event, i (i)}
					<li>
						<p class="font-medium text-stone-800">{event.description}</p>
						<p class="text-xs text-stone-500">
							{formatDateTime(event.occurredAt)}{event.location ? ` · ${event.location}` : ''}
						</p>
					</li>
				{/each}
			</ol>
		</section>
	{/if}

	<div class="grid gap-4 md:grid-cols-2">
		<section class="card p-5 text-sm">
			<h2 class="mb-2 font-semibold text-stone-900">{t('Entrega', 'Delivery')}</h2>
			<p>{s.recipientName} · {s.phone}</p>
			<p class="text-stone-600">
				{s.addressLine1}{s.addressLine2 ? `, ${s.addressLine2}` : ''}{s.zone
					? `, ${t('zona', 'zone')} ${s.zone}`
					: ''},
				{s.municipality}, {s.department}
			</p>
			{#if s.reference}<p class="text-stone-500">
					{t('Referencia', 'Reference')}: {s.reference}
				</p>{/if}
			<p class="mt-2">{t('Envío', 'Shipping')}: {s.methodName}</p>
			{#if order.customerNotes}<p class="text-stone-500">
					{t('Indicaciones', 'Instructions')}: {order.customerNotes}
				</p>{/if}
		</section>
		<section class="card p-5 text-sm">
			<h2 class="mb-2 font-semibold text-stone-900">
				{t('Pago y facturación', 'Payment and billing')}
			</h2>
			<p>{PAYMENT_METHOD_LABELS[order.paymentMethod]}</p>
			{#if order.payment}
				<p class="text-stone-600">
					{t('Estado del pago', 'Payment status')}: {PAYMENT_STATUS_LABELS[order.payment.status]} · {formatMoney(
						order.payment.amount
					)}
				</p>
				{#if order.payment.bankReference}
					<p class="text-stone-500">
						{order.payment.bankName} · {t('referencia', 'reference')}
						{order.payment.bankReference}
					</p>
				{/if}
			{/if}
			<p class="mt-2">{t('NIT', 'Tax ID')} {order.billingTaxId} · {order.billingName}</p>
			{#if order.receipt}
				<p class="mt-2">
					<a
						href={resolve(`cuenta/pedidos/${order.id}/comprobante`)}
						class="text-brand-800 hover:underline"
						>{t('Ver comprobante interno', 'View internal receipt')}</a
					>
					{#if order.receipt.felStatus === 'CERTIFIED'}
						<span class="text-stone-500"
							>· FEL {t('serie', 'series')}
							{order.receipt.felSeries}
							{t('n.º', 'no.')}
							{order.receipt.felNumber}</span
						>
					{/if}
				</p>
			{/if}
		</section>
	</div>

	<section class="card p-5">
		<h2 class="mb-3 font-semibold text-stone-900">{t('Productos', 'Products')}</h2>
		<table class="min-w-full text-sm">
			<thead class="text-left text-xs text-stone-500 uppercase">
				<tr>
					<th class="py-2">{t('Producto', 'Product')}</th>
					<th class="py-2 text-right">{t('Precio', 'Price')}</th>
					<th class="py-2 text-right">{t('Cant.', 'Qty')}</th>
					<th class="py-2 text-right">{t('Total', 'Total')}</th>
				</tr>
			</thead>
			<tbody class="divide-y divide-stone-100">
				{#each order.items as item (item.productId)}
					<tr>
						<td class="py-2">
							{item.productName}
							<span class="block text-xs text-stone-500">
								{[item.presentationLabel, item.concentrationLabel].filter(Boolean).join(' · ')}
							</span>
						</td>
						<td class="py-2 text-right">
							{formatMoney(item.unitPrice)}
							{#if Number(item.unitDiscount) > 0}
								<span class="block text-xs text-red-700"
									>−{formatMoney(item.unitDiscount)}
									{t('c/u', 'each')}</span
								>
							{/if}
						</td>
						<td class="py-2 text-right">{item.quantity}</td>
						<td class="py-2 text-right">{formatMoney(item.lineTotal)}</td>
					</tr>
				{/each}
			</tbody>
		</table>
		<div class="mt-4 ml-auto max-w-xs">
			<OrderTotals
				subtotal={order.subtotal}
				discountTotal={order.discountTotal}
				shippingCost={order.shippingCost}
				taxTotal={order.taxTotal}
				total={order.total}
			/>
		</div>
		<p class="mt-3 text-xs text-stone-500">
			{t('Este resumen no constituye factura.', 'This summary is not an invoice.')}
		</p>
	</section>

	<section class="card p-5 text-sm">
		<h2 class="mb-2 font-semibold text-stone-900">{t('Historial', 'History')}</h2>
		<ol class="flex flex-col gap-2">
			{#each order.history as entry, i (i)}
				<li class="flex flex-wrap justify-between gap-2">
					<span>
						{ORDER_STATUS_LABELS[entry.toStatus]}
						{#if entry.note}<span class="text-stone-500">· {entry.note}</span>{/if}
					</span>
					<span class="text-stone-500">{formatDateTime(entry.createdAt)}</span>
				</li>
			{/each}
		</ol>
	</section>
</div>
