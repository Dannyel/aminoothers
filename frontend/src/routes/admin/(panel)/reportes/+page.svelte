<script lang="ts">
	import { t } from '#lib/i18n.ts';
	import { resolve } from '$app/paths';
	import PageHeading from '#lib/components/PageHeading.svelte';
	import EmptyState from '#lib/components/ui/EmptyState.svelte';
	import { formatDate, formatMoney, PAYMENT_METHOD_LABELS } from '#lib/utils/labels.ts';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
	const p = $derived(data.params);
	const base = resolve('admin/reportes');
	const tabs = [
		{ view: 'ventas', label: t('Ventas por día', 'Sales by day') },
		{ view: 'productos', label: t('Productos más vendidos', 'Best-selling products') },
		{ view: 'categorias', label: t('Ventas por categoría', 'Sales by category') },
		{ view: 'inventario', label: t('Inventario valorizado', 'Inventory valuation') }
	] as const;
	const range = $derived(`from=${p.from}&to=${p.to}`);
	const field =
		'rounded-lg border-stone-300 text-sm shadow-sm focus:border-brand-600 focus:ring-brand-600';
	const th = 'px-4 py-3';
	const td = 'px-4 py-2';
	const num = 'px-4 py-2 text-right tabular-nums';
</script>

<!-- Las pestañas y la descarga agregan parámetros a rutas resueltas con resolve(). -->
<!-- eslint-disable svelte/no-navigation-without-resolve -->

<PageHeading
	title={t('Reportes', 'Reports')}
	description={t(
		'Ventas de pedidos confirmados (sin cancelados ni pendientes de pago), por la fecha en que se hicieron, en hora de Guatemala. Montos con IVA incluido.',
		'Sales from confirmed orders (excluding cancelled and awaiting payment), by the date they were placed, in Guatemala time. Amounts include VAT.'
	)}
/>

<nav class="mb-4 flex flex-wrap gap-2" aria-label={t('Reportes', 'Reports')}>
	{#each tabs as tab (tab.view)}
		<a
			href="{base}?vista={tab.view}&{range}"
			aria-current={p.view === tab.view ? 'page' : undefined}
			class="rounded-full border px-3 py-1.5 text-sm {p.view === tab.view
				? 'border-brand-700 bg-brand-700 text-white'
				: 'border-stone-300 bg-white text-stone-700 hover:border-brand-600'}">{tab.label}</a
		>
	{/each}
</nav>

<div class="mb-6 flex flex-wrap items-end justify-between gap-3">
	{#if p.view !== 'inventario'}
		<form method="get" class="flex flex-wrap items-end gap-3">
			<input type="hidden" name="vista" value={p.view} />
			<label class="flex flex-col gap-1 text-sm">
				<span class="font-medium text-stone-700">{t('Desde', 'From')}</span>
				<input type="date" name="from" value={p.from} class={field} />
			</label>
			<label class="flex flex-col gap-1 text-sm">
				<span class="font-medium text-stone-700">{t('Hasta', 'To')}</span>
				<input type="date" name="to" value={p.to} class={field} />
			</label>
			<button
				class="rounded-lg border border-stone-300 bg-white px-4 py-2 text-sm font-medium hover:bg-stone-50"
				>{t('Consultar', 'View')}</button
			>
		</form>
	{:else}
		<p class="text-sm text-stone-600">
			{t('Existencias al', 'Stock as of')}
			{formatDate(data.data.view === 'inventario' ? data.data.report.date : p.to)},
			{t('al costo promedio de cada lote.', 'at the average cost of each lot.')}
		</p>
	{/if}
	<a
		href="{resolve('admin/reportes/csv')}?vista={p.view}&{range}"
		class="rounded-lg bg-brand-700 px-4 py-2 text-sm font-medium text-white hover:bg-brand-800"
		>{t('Descargar CSV', 'Download CSV')}</a
	>
</div>

{#if data.data.view === 'ventas'}
	{@const r = data.data.report}
	<div class="mb-6 grid gap-4 sm:grid-cols-4">
		{#each [{ label: t('Total vendido', 'Total sold'), value: formatMoney(r.totals.total) }, { label: t('Pedidos', 'Orders'), value: String(r.totals.orders) }, { label: t('Ticket promedio', 'Average order'), value: formatMoney(r.totals.averageTicket) }, { label: t('IVA incluido', 'VAT included'), value: formatMoney(r.totals.tax) }] as item (item.label)}
			<div class="card p-5">
				<p class="text-sm text-stone-500">{item.label}</p>
				<p class="text-2xl font-semibold text-stone-900">{item.value}</p>
			</div>
		{/each}
	</div>
	{#if r.byPaymentMethod.length > 0}
		<p class="mb-4 text-sm text-stone-600">
			{#each r.byPaymentMethod as m, i (m.method)}{i > 0 ? ' · ' : ''}{PAYMENT_METHOD_LABELS[
					m.method
				]}: {formatMoney(m.total)} ({m.orders}
				{t('pedido(s)', 'order(s)')}){/each}
		</p>
	{/if}
	<div class="card overflow-x-auto">
		<table class="min-w-full divide-y divide-stone-200 text-sm">
			<thead
				class="bg-stone-50 text-left text-xs font-medium tracking-wide text-stone-500 uppercase"
			>
				<tr>
					<th class={th}>{t('Fecha', 'Date')}</th>
					<th class="{th} text-right">{t('Pedidos', 'Orders')}</th>
					<th class="{th} text-right">{t('Unidades', 'Units')}</th>
					<th class="{th} text-right">{t('Subtotal', 'Subtotal')}</th>
					<th class="{th} text-right">{t('Descuentos', 'Discounts')}</th>
					<th class="{th} text-right">{t('Envío', 'Shipping')}</th>
					<th class="{th} text-right">{t('Total', 'Total')}</th>
				</tr>
			</thead>
			<tbody class="divide-y divide-stone-100">
				{#each r.days as d (d.date)}
					<tr class={d.orders === 0 ? 'text-stone-400' : ''}>
						<td class={td}>{formatDate(d.date)}</td>
						<td class={num}>{d.orders}</td>
						<td class={num}>{d.units}</td>
						<td class={num}>{formatMoney(d.subtotal)}</td>
						<td class={num}>{formatMoney(d.discount)}</td>
						<td class={num}>{formatMoney(d.shipping)}</td>
						<td class="{num} font-medium">{formatMoney(d.total)}</td>
					</tr>
				{/each}
			</tbody>
			<tfoot class="bg-stone-50 font-semibold">
				<tr>
					<td class={td}>{t('Total', 'Total')}</td>
					<td class={num}>{r.totals.orders}</td>
					<td class={num}>{r.totals.units}</td>
					<td class={num}>{formatMoney(r.totals.subtotal)}</td>
					<td class={num}>{formatMoney(r.totals.discount)}</td>
					<td class={num}>{formatMoney(r.totals.shipping)}</td>
					<td class={num}>{formatMoney(r.totals.total)}</td>
				</tr>
			</tfoot>
		</table>
	</div>
	<p class="mt-2 text-xs text-stone-500">
		{t(
			'Montos brutos: las devoluciones y reembolsos se ven en',
			'Gross amounts: returns and refunds are shown in'
		)}
		<a href={resolve('admin/ingresos')} class="text-brand-800 hover:underline"
			>{t('Ingresos', 'Revenue')}</a
		>.
	</p>
{:else if data.data.view === 'productos'}
	{@const r = data.data.report}
	{#if r.rows.length === 0}
		<EmptyState title={t('No hay ventas en el período', 'No sales in this period')} />
	{:else}
		<div class="card overflow-x-auto">
			<table class="min-w-full divide-y divide-stone-200 text-sm">
				<thead
					class="bg-stone-50 text-left text-xs font-medium tracking-wide text-stone-500 uppercase"
				>
					<tr>
						<th class={th}>#</th>
						<th class={th}>{t('Producto', 'Product')}</th>
						<th class="{th} text-right">{t('Unidades', 'Units')}</th>
						<th class="{th} text-right">{t('Descuentos', 'Discounts')}</th>
						<th class="{th} text-right">{t('Total vendido', 'Total sold')}</th>
					</tr>
				</thead>
				<tbody class="divide-y divide-stone-100">
					{#each r.rows as row, i (row.productId)}
						<tr>
							<td class="{td} text-stone-500">{i + 1}</td>
							<td class={td}>
								<a
									href={resolve(`admin/productos/${row.productId}`)}
									class="font-medium text-brand-800 hover:underline">{row.name}</a
								>
								<p class="text-xs text-stone-500">{row.sku}</p>
							</td>
							<td class={num}>{row.units}</td>
							<td class={num}>{formatMoney(row.discount)}</td>
							<td class="{num} font-medium">{formatMoney(row.revenue)}</td>
						</tr>
					{/each}
				</tbody>
			</table>
		</div>
	{/if}
{:else if data.data.view === 'categorias'}
	{@const r = data.data.report}
	{#if r.rows.length === 0}
		<EmptyState title={t('No hay ventas en el período', 'No sales in this period')} />
	{:else}
		<div class="card overflow-x-auto">
			<table class="min-w-full divide-y divide-stone-200 text-sm">
				<thead
					class="bg-stone-50 text-left text-xs font-medium tracking-wide text-stone-500 uppercase"
				>
					<tr>
						<th class={th}>{t('Categoría', 'Category')}</th>
						<th class="{th} text-right">{t('Unidades', 'Units')}</th>
						<th class="{th} text-right">{t('Total vendido', 'Total sold')}</th>
						<th class="{th} w-1/3">{t('% del total', '% of total')}</th>
					</tr>
				</thead>
				<tbody class="divide-y divide-stone-100">
					{#each r.rows as row (row.categoryId)}
						<tr>
							<td class="{td} font-medium">{row.name}</td>
							<td class={num}>{row.units}</td>
							<td class={num}>{formatMoney(row.revenue)}</td>
							<td class={td}>
								<div class="flex items-center gap-2">
									<div class="h-2 flex-1 rounded-full bg-stone-100" aria-hidden="true">
										<div class="h-2 rounded-full bg-brand-600" style:width="{row.share}%"></div>
									</div>
									<span class="w-12 text-right tabular-nums">{row.share} %</span>
								</div>
							</td>
						</tr>
					{/each}
				</tbody>
				<tfoot class="bg-stone-50 font-semibold">
					<tr>
						<td class={td}>{t('Total', 'Total')}</td>
						<td></td>
						<td class={num}>{formatMoney(r.total)}</td>
						<td></td>
					</tr>
				</tfoot>
			</table>
		</div>
	{/if}
{:else}
	{@const r = data.data.report}
	<div class="mb-6 grid gap-4 sm:grid-cols-3">
		<div class="card p-5">
			<p class="text-sm text-stone-500">{t('Valor al costo', 'Value at cost')}</p>
			<p class="text-2xl font-semibold">{formatMoney(r.totalValue)}</p>
		</div>
		<div class="card p-5">
			<p class="text-sm text-stone-500">{t('Unidades en existencia', 'Units in stock')}</p>
			<p class="text-2xl font-semibold">{r.totalUnits}</p>
		</div>
		<div class="card p-5">
			<p class="text-sm text-stone-500">
				{t(
					'No vendible (vencido, cuarentena, retirado o bloqueado)',
					'Unsellable (expired, quarantined, recalled or blocked)'
				)}
			</p>
			<p class="text-2xl font-semibold {Number(r.unsellableValue) > 0 ? 'text-amber-700' : ''}">
				{formatMoney(r.unsellableValue)}
			</p>
		</div>
	</div>
	{#if r.rows.length === 0}
		<EmptyState title={t('No hay existencias', 'No stock')} />
	{:else}
		<div class="card overflow-x-auto">
			<table class="min-w-full divide-y divide-stone-200 text-sm">
				<thead
					class="bg-stone-50 text-left text-xs font-medium tracking-wide text-stone-500 uppercase"
				>
					<tr>
						<th class={th}>{t('Producto', 'Product')}</th>
						<th class="{th} text-right">{t('Unidades', 'Units')}</th>
						<th class="{th} text-right">{t('No vendibles', 'Unsellable')}</th>
						<th class="{th} text-right">{t('Valor al costo', 'Value at cost')}</th>
					</tr>
				</thead>
				<tbody class="divide-y divide-stone-100">
					{#each r.rows as row (row.productId)}
						<tr>
							<td class={td}>
								<span class="font-medium">{row.name}</span>
								<p class="text-xs text-stone-500">{row.sku}</p>
							</td>
							<td class={num}>{row.units}</td>
							<td class="{num} {row.unsellableUnits > 0 ? 'text-amber-700' : 'text-stone-400'}"
								>{row.unsellableUnits}</td
							>
							<td class="{num} font-medium">{formatMoney(row.value)}</td>
						</tr>
					{/each}
				</tbody>
			</table>
		</div>
	{/if}
{/if}
