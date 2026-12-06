<script lang="ts">
	import { t } from '#lib/i18n.ts';
	import { resolve } from '$app/paths';
	import PageHeading from '#lib/components/PageHeading.svelte';
	import { formatDate, formatMoney } from '#lib/utils/labels.ts';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
	const r = $derived(data.report);
	const field =
		'rounded-lg border-stone-300 text-sm shadow-sm focus:border-brand-600 focus:ring-brand-600';
	const card = 'card p-5';
</script>

<!-- El enlace a comprobantes pendientes agrega filtros a una ruta resuelta con resolve(). -->
<!-- eslint-disable svelte/no-navigation-without-resolve -->

<PageHeading
	title={t('Ingresos', 'Revenue')}
	description={t(
		'Pagos aprobados o cobrados menos reembolsos completados, por fecha. No es contabilidad de partida doble.',
		'Approved or collected payments minus completed refunds, by date. This is not double-entry accounting.'
	)}
/>

<form method="get" class="mb-6 flex flex-wrap items-end gap-3">
	<label class="flex flex-col gap-1 text-sm">
		<span class="font-medium text-stone-700">{t('Desde', 'From')}</span>
		<input type="date" name="from" value={data.from} class={field} />
	</label>
	<label class="flex flex-col gap-1 text-sm">
		<span class="font-medium text-stone-700">{t('Hasta', 'To')}</span>
		<input type="date" name="to" value={data.to} class={field} />
	</label>
	<button
		class="rounded-lg border border-stone-300 bg-white px-4 py-2 text-sm font-medium hover:bg-stone-50"
		>{t('Consultar', 'View')}</button
	>
</form>

<p class="mb-4 text-sm text-stone-600">
	{t('Del', 'From')}
	{formatDate(r.from)}
	{t('al', 'to')}
	{formatDate(r.to)}
</p>

<div class="grid gap-4 sm:grid-cols-3">
	<div class={card}>
		<p class="text-sm text-stone-500">
			{t('Recibido', 'Received')} ({r.receivedCount}
			{t('pago(s)', 'payment(s)')})
		</p>
		<p class="text-2xl font-semibold">{formatMoney(r.received)}</p>
		<p class="text-xs text-stone-500">
			{t('Transferencias', 'Transfers')}
			{formatMoney(r.receivedByMethod.bankTransfer)} ·
			{t('Contra entrega', 'Cash on delivery')}
			{formatMoney(r.receivedByMethod.cashOnDelivery)}
		</p>
	</div>
	<div class={card}>
		<p class="text-sm text-stone-500">{t('Reembolsado', 'Refunded')} ({r.refundedCount})</p>
		<p class="text-2xl font-semibold text-red-700">−{formatMoney(r.refunded)}</p>
	</div>
	<div class={card}>
		<p class="text-sm text-stone-500">{t('Ingreso neto', 'Net revenue')}</p>
		<p class="text-2xl font-semibold text-emerald-700">{formatMoney(r.net)}</p>
	</div>
	<div class={card}>
		<p class="text-sm text-stone-500">
			{t('Comprobantes emitidos', 'Receipts issued')} ({r.invoicesIssued})
		</p>
		<p class="text-2xl font-semibold">{formatMoney(r.invoicedTotal)}</p>
		<p class="text-xs text-stone-500">
			{t('IVA incluido', 'VAT included')}
			{formatMoney(r.invoicedTax)}
		</p>
	</div>
	<div class={card}>
		<p class="text-sm text-stone-500">{t('Anulados', 'Voided')} ({r.invoicesVoided})</p>
		<p class="text-2xl font-semibold">{formatMoney(r.voidedTotal)}</p>
	</div>
	<div class={card}>
		<p class="text-sm text-stone-500">{t('FEL pendientes de registrar', 'FEL pending')}</p>
		<p class="text-2xl font-semibold {r.felPending > 0 ? 'text-amber-700' : ''}">{r.felPending}</p>
		<a
			href="{resolve('admin/facturacion')}?felStatus=PENDING&status=ISSUED"
			class="text-xs text-brand-800 hover:underline">{t('Ver comprobantes', 'View receipts')}</a
		>
	</div>
</div>
