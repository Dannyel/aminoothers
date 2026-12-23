<script lang="ts">
	import { t } from '#lib/i18n.ts';
	import { enhance } from '$app/forms';
	import { resolve } from '$app/paths';
	import LotActions from '#lib/components/admin/LotActions.svelte';
	import LotStatusBadges from '#lib/components/admin/LotStatusBadges.svelte';
	import PageHeading from '#lib/components/PageHeading.svelte';
	import Alert from '#lib/components/ui/Alert.svelte';
	import Button from '#lib/components/ui/Button.svelte';
	import EmptyState from '#lib/components/ui/EmptyState.svelte';
	import SelectField from '#lib/components/ui/SelectField.svelte';
	import TextField from '#lib/components/ui/TextField.svelte';
	import { can, formatDate, formatUnitCost } from '#lib/utils/labels.ts';
	import type { PageProps } from './$types';

	let { data, form }: PageProps = $props();
	const product = $derived(data.product);
	const canAdjust = $derived(can(data.staff, 'inventory.adjust'));
	const canQuarantine = $derived(can(data.staff, 'inventory.quarantine'));
	const isMedicine = $derived(product.activeIngredients.length > 0);
	const values = $derived(form && 'values' in form ? form.values : undefined);
</script>

<PageHeading
	title={product.name}
	description="{product.sku} · {t('lotes y existencias', 'lots and stock')}"
>
	{#snippet actions()}
		<a
			href={resolve(`admin/movimientos?productId=${product.id}`)}
			class="rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm hover:bg-stone-50"
			>{t('Ver movimientos', 'View movements')}</a
		>
		<a
			href={resolve('admin/inventario')}
			class="rounded-lg px-3 py-2 text-sm text-stone-700 hover:bg-stone-200"
			>{t('← Volver', '← Back')}</a
		>
	{/snippet}
</PageHeading>

<div class="flex flex-col gap-4">
	<Alert variant="success" messages={form && 'success' in form ? form.success : undefined} />
	<Alert variant="error" messages={form && 'messages' in form ? form.messages : undefined} />

	<div class="flex items-center justify-between">
		<h2 class="font-medium text-stone-900">
			{t('Lotes (orden de salida FEFO)', 'Lots (FEFO dispatch order)')}
		</h2>
		<a
			href={data.withStock
				? resolve(`admin/inventario/${product.id}?todos`)
				: resolve(`admin/inventario/${product.id}`)}
			class="text-sm text-brand-700 hover:underline"
			>{data.withStock
				? t('Ver también lotes agotados', 'Also show depleted lots')
				: t('Ver solo lotes con existencia', 'Show only lots with stock')}</a
		>
	</div>

	{#if data.lots.items.length === 0}
		<EmptyState title={t('No hay lotes con existencia', 'No lots with stock')}>
			{t(
				'Registre la existencia inicial o reciba una orden de compra.',
				'Record the initial stock or receive a purchase order.'
			)}
		</EmptyState>
	{:else}
		<ul class="flex flex-col gap-3">
			{#each data.lots.items as lot (lot.id)}
				<li class="card p-4">
					<div class="flex flex-wrap items-start justify-between gap-3">
						<div>
							<p class="font-medium text-stone-900">
								{t('Lote', 'Lot')}
								{lot.lotNumber}
								<LotStatusBadges {lot} />
							</p>
							<p class="text-sm text-stone-600">
								{t('Vence', 'Expires')}: {formatDate(lot.expirationDate)} · {t(
									'Costo promedio',
									'Average cost'
								)}: {formatUnitCost(lot.avgUnitCost)}
								{#if lot.statusReason}· {lot.statusReason}{/if}
							</p>
							<a
								href={resolve(`admin/inventario/${product.id}/lotes/${lot.id}/certificado`)}
								class="mt-1 inline-block text-sm text-brand-700 hover:underline"
								>{t('Certificado de análisis', 'Certificate of analysis')} →</a
							>
						</div>
						<dl class="grid grid-cols-3 gap-4 text-center text-sm">
							<div>
								<dt class="text-stone-500">{t('Física', 'Physical')}</dt>
								<dd class="font-semibold">{lot.qtyOnHand}</dd>
							</div>
							<div>
								<dt class="text-stone-500">{t('Reservada', 'Reserved')}</dt>
								<dd class="font-semibold">{lot.qtyReserved}</dd>
							</div>
							<div>
								<dt class="text-stone-500">{t('Disponible', 'Available')}</dt>
								<dd class="font-semibold text-brand-800">{lot.qtyAvailable}</dd>
							</div>
						</dl>
					</div>
					{#if canAdjust || canQuarantine}
						<div class="mt-3 border-t border-stone-100 pt-3">
							<LotActions {lot} {canAdjust} {canQuarantine} />
						</div>
					{/if}
				</li>
			{/each}
		</ul>
	{/if}

	{#if canAdjust}
		<details class="card p-4" open={Boolean(values)}>
			<summary class="cursor-pointer text-sm font-medium text-stone-800">
				{t(
					'Registrar existencia inicial o ingreso fuera de compra',
					'Record initial stock or a receipt outside a purchase'
				)}
			</summary>
			<form
				method="post"
				action="?/createLot"
				class="mt-4 grid gap-4 sm:grid-cols-3"
				use:enhance={() =>
					async ({ update }) =>
						update({ reset: false })}
			>
				<TextField
					label={t('Número de lote', 'Lot number')}
					name="lotNumber"
					required
					maxlength={50}
					value={values?.lotNumber ?? ''}
				/>
				<TextField
					label={t('Vencimiento', 'Expiry')}
					name="expirationDate"
					type="date"
					required={isMedicine}
					value={values?.expirationDate ?? ''}
					hint={isMedicine
						? t(
								'Obligatorio para productos con principio activo.',
								'Required for products with an active ingredient.'
							)
						: t('Déjelo vacío si no vence.', "Leave it empty if it doesn't expire.")}
				/>
				<TextField
					label={t('Fabricación', 'Manufactured')}
					name="manufacturingDate"
					type="date"
					value={values?.manufacturingDate ?? ''}
				/>
				<TextField
					label={t('Cantidad', 'Quantity')}
					name="quantity"
					type="number"
					min={1}
					required
					value={values ? String(values.quantity) : ''}
				/>
				<TextField
					label={t('Costo unitario (Q, sin IVA)', 'Unit cost (Q, excl. VAT)')}
					name="unitCost"
					inputmode="decimal"
					required
					value={values?.unitCost ?? ''}
				/>
				<SelectField
					label={t('Estado inicial', 'Initial status')}
					name="status"
					options={[
						{ value: 'AVAILABLE', label: 'Disponible' },
						{ value: 'QUARANTINE', label: 'Cuarentena' }
					]}
					value={values?.status ?? 'AVAILABLE'}
				/>
				<div class="sm:col-span-3">
					<TextField
						label={t('Observaciones', 'Remarks')}
						name="notes"
						maxlength={500}
						value={values?.notes ?? ''}
					/>
				</div>
				<div><Button type="submit">{t('Registrar lote', 'Record lot')}</Button></div>
			</form>
		</details>
	{/if}
</div>
