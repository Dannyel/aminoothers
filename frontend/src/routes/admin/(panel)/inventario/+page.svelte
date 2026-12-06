<script lang="ts">
	import { t } from '#lib/i18n.ts';
	import { enhance } from '$app/forms';
	import { resolve } from '$app/paths';
	import PageHeading from '#lib/components/PageHeading.svelte';
	import Alert from '#lib/components/ui/Alert.svelte';
	import Badge from '#lib/components/ui/Badge.svelte';
	import Button from '#lib/components/ui/Button.svelte';
	import EmptyState from '#lib/components/ui/EmptyState.svelte';
	import Pagination from '#lib/components/ui/Pagination.svelte';
	import TextField from '#lib/components/ui/TextField.svelte';
	import { can, formatDate } from '#lib/utils/labels.ts';
	import type { PageProps } from './$types';

	let { data, form }: PageProps = $props();

	const tabs = $derived([
		{ value: 'all', label: t('Todos', 'All'), count: null },
		{
			value: 'low',
			label: t('Existencias bajas', 'Low stock'),
			count: data.alerts.lowStockProducts
		},
		{
			value: 'expired',
			label: t('Con vencidos', 'With expired lots'),
			count: data.alerts.expiredLots
		},
		{
			value: 'near',
			label: t('Próximos a vencer', 'Expiring soon'),
			count: data.alerts.nearExpiryLots
		},
		{
			value: 'quarantine',
			label: t('En cuarentena', 'Quarantined'),
			count: data.alerts.quarantineLots
		}
	]);
	const tabHref = (value: string) =>
		value === 'all' ? resolve('admin/inventario') : resolve(`admin/inventario?alerta=${value}`);
</script>

<PageHeading
	title={t('Existencias', 'Stock')}
	description={t(
		`Disponible = en lotes habilitados, sin reservar y con al menos ${data.settings.minShelfLifeDaysForSale} días de vida útil.`,
		`Available = in enabled lots, unreserved and with at least ${data.settings.minShelfLifeDaysForSale} days of shelf life.`
	)}
/>

<div class="flex flex-col gap-4">
	<Alert variant="success" messages={form && 'success' in form ? form.success : undefined} />
	<Alert variant="error" messages={form && 'messages' in form ? form.messages : undefined} />
	{#if data.alerts.recalledLots > 0}
		<Alert
			variant="warning"
			messages={t(
				`Hay ${data.alerts.recalledLots} lote(s) retirado(s) del mercado con existencia: deles de baja o devuélvalos al proveedor.`,
				`There are ${data.alerts.recalledLots} recalled lot(s) with stock: write them off or return them to the supplier.`
			)}
		/>
	{/if}

	<nav class="flex flex-wrap gap-2" aria-label={t('Alertas', 'Alerts')}>
		{#each tabs as tab (tab.value)}
			<a
				href={tabHref(tab.value)}
				aria-current={data.alert === tab.value ? 'page' : undefined}
				class="rounded-full border px-3 py-1 text-sm {data.alert === tab.value
					? 'border-brand-700 bg-brand-700 text-white'
					: 'border-stone-300 bg-white text-stone-700 hover:bg-stone-50'}"
			>
				{tab.label}
				{#if tab.count}<span class="ml-1 font-semibold">{tab.count}</span>{/if}
			</a>
		{/each}
	</nav>

	<form method="get" class="flex flex-wrap items-end gap-3" role="search">
		<input type="hidden" name="alerta" value={data.alert === 'all' ? '' : data.alert} />
		<label class="flex min-w-60 flex-1 flex-col gap-1 text-sm">
			<span class="font-medium text-stone-700">{t('Buscar producto', 'Search product')}</span>
			<input
				type="search"
				name="search"
				value={data.search}
				maxlength={100}
				class="rounded-lg border-stone-300 text-sm shadow-sm focus:border-brand-600 focus:ring-brand-600"
			/>
		</label>
		<button
			class="rounded-lg border border-stone-300 bg-white px-4 py-2 text-sm font-medium hover:bg-stone-50"
			>{t('Buscar', 'Search')}</button
		>
	</form>

	{#if data.stock.items.length === 0}
		<EmptyState title={t('No hay productos que coincidan', 'No matching products')} />
	{:else}
		<div class="card overflow-x-auto">
			<table class="min-w-full divide-y divide-stone-200 text-sm">
				<thead
					class="bg-stone-50 text-left text-xs font-medium tracking-wide text-stone-500 uppercase"
				>
					<tr>
						<th class="px-4 py-3">{t('Producto', 'Product')}</th>
						<th class="px-4 py-3 text-right">{t('Física', 'Physical')}</th>
						<th class="px-4 py-3 text-right">{t('Reservada', 'Reserved')}</th>
						<th class="px-4 py-3 text-right">{t('Disponible', 'Available')}</th>
						<th class="px-4 py-3 text-right">{t('Vencida', 'Expired')}</th>
						<th class="px-4 py-3 text-right">{t('Cuarentena', 'Quarantine')}</th>
						<th class="px-4 py-3">{t('Próx. vencimiento', 'Next expiry')}</th>
					</tr>
				</thead>
				<tbody class="divide-y divide-stone-100">
					{#each data.stock.items as row (row.productId)}
						<tr class="hover:bg-stone-50">
							<td class="px-4 py-3">
								<a
									href={resolve(`admin/inventario/${row.productId}`)}
									class="font-medium text-brand-800 hover:underline">{row.name}</a
								>
								<p class="text-stone-500">
									{row.sku}
									{#if !row.isActive}<Badge>{t('Inactivo', 'Inactive')}</Badge>{/if}
									{#if row.isLowStock}<Badge tone="warning"
											>{t('Bajo', 'Low')} ({t('mín.', 'min.')} {row.lowStockThreshold})</Badge
										>{/if}
								</p>
							</td>
							<td class="px-4 py-3 text-right">{row.physical}</td>
							<td class="px-4 py-3 text-right">{row.reserved}</td>
							<td class="px-4 py-3 text-right font-semibold">{row.available}</td>
							<td class="px-4 py-3 text-right {row.expired ? 'text-red-700' : ''}">{row.expired}</td
							>
							<td class="px-4 py-3 text-right {row.quarantine ? 'text-amber-700' : ''}"
								>{row.quarantine}</td
							>
							<td class="px-4 py-3 whitespace-nowrap">{formatDate(row.nextExpiration)}</td>
						</tr>
					{/each}
				</tbody>
			</table>
		</div>
		<Pagination
			basePath={resolve('admin/inventario')}
			page={data.stock.page}
			pageSize={data.stock.pageSize}
			total={data.stock.total}
		/>
	{/if}

	{#if can(data.staff, 'inventory.settings')}
		<details class="card p-4">
			<summary class="cursor-pointer text-sm font-medium text-stone-800"
				>{t('Parámetros de vencimiento', 'Expiry parameters')}</summary
			>
			<form
				method="post"
				action="?/settings"
				class="mt-4 grid max-w-xl gap-4 sm:grid-cols-2"
				use:enhance={() =>
					async ({ update }) =>
						update({ reset: false })}
			>
				<TextField
					label={t('Vida útil mínima para vender (días)', 'Minimum shelf life to sell (days)')}
					name="minShelfLifeDaysForSale"
					type="number"
					min={0}
					max={365}
					required
					value={String(data.settings.minShelfLifeDaysForSale)}
					hint={t('Los lotes que vencen antes no se venden.', 'Lots expiring sooner are not sold.')}
				/>
				<TextField
					label={t('Alerta de próximo a vencer (días)', 'Expiring soon alert (days)')}
					name="nearExpiryDays"
					type="number"
					min={1}
					max={730}
					required
					value={String(data.settings.nearExpiryDays)}
				/>
				<div><Button type="submit">{t('Guardar', 'Save')}</Button></div>
			</form>
		</details>
	{/if}
</div>
