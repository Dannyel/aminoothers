<script lang="ts">
	import { t } from '#lib/i18n.ts';
	import { resolve } from '$app/paths';
	import DailySalesChart from '#lib/components/admin/DailySalesChart.svelte';
	import PageHeading from '#lib/components/PageHeading.svelte';
	import { can, formatDate, formatMoney } from '#lib/utils/labels.ts';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
	const d = $derived(data.dashboard);
	const nothing = $derived(!d.orders && !d.sales && !d.finance && !d.inventory && !d.notifications);
	const card = 'card p-5';
	const tile = 'block card p-4 hover:border-brand-600 focus-visible:border-brand-600';
</script>

<!-- Los accesos agregan filtros (?status=…) a rutas resueltas con resolve(). -->
<!-- eslint-disable svelte/no-navigation-without-resolve -->

<PageHeading
	title={t(`Bienvenido, ${data.staff.firstName}`, `Welcome, ${data.staff.firstName}`)}
	description={t(
		`Resumen al ${formatDate(d.today)}. Cada sección aparece según sus permisos.`,
		`Summary as of ${formatDate(d.today)}. Each section appears according to your permissions.`
	)}
/>

{#if nothing}
	<p class="text-sm text-stone-600">
		{t(
			'Su usuario aún no tiene permisos asignados. Solicítelos a un administrador.',
			'Your user has no permissions assigned yet. Ask an administrator.'
		)}
	</p>
{/if}

{#if d.orders}
	{@const o = d.orders}
	<section class="mb-8" aria-labelledby="pendientes">
		<h2 id="pendientes" class="mb-3 text-base font-semibold text-stone-900">
			{t('Pedidos por atender', 'Orders to handle')}
		</h2>
		<div class="grid gap-3 sm:grid-cols-3 lg:grid-cols-6">
			{#each [{ label: t('Pedidos de hoy', "Today's orders"), value: o.placedToday, href: resolve('admin/pedidos') }, { label: t('Pagos por verificar', 'Payments to verify'), value: o.paymentInReview, href: resolve('admin/pagos'), warn: true }, { label: t('Contra entrega por confirmar', 'Cash on delivery to confirm'), value: o.pendingConfirmation, href: `${resolve('admin/pedidos')}?status=PENDING_CONFIRMATION`, warn: true }, { label: t('Por preparar', 'To prepare'), value: o.toPrepare, href: `${resolve('admin/pedidos')}?status=CONFIRMED` }, { label: t('Por despachar', 'To dispatch'), value: o.toShip, href: `${resolve('admin/pedidos')}?status=PREPARING` }, { label: t('Entrega fallida', 'Delivery failed'), value: o.deliveryFailed, href: `${resolve('admin/pedidos')}?status=DELIVERY_FAILED`, warn: true }] as item (item.label)}
				<a href={item.href} class={tile}>
					<p class="text-xs text-stone-500">{item.label}</p>
					<p
						class="mt-1 text-2xl font-semibold {item.warn && item.value > 0
							? 'text-amber-700'
							: 'text-stone-900'}"
					>
						{item.value}
					</p>
				</a>
			{/each}
		</div>
	</section>
{/if}

{#if d.sales}
	{@const s = d.sales}
	<section class="mb-8" aria-labelledby="ventas">
		<div class="mb-3 flex items-baseline justify-between">
			<h2 id="ventas" class="text-base font-semibold text-stone-900">{t('Ventas', 'Sales')}</h2>
			<a href={resolve('admin/reportes')} class="text-sm text-brand-800 hover:underline"
				>{t('Ver reportes', 'View reports')}</a
			>
		</div>
		<div class="grid gap-3 sm:grid-cols-3">
			{#each [{ label: t('Hoy', 'Today'), v: s.today }, { label: t('Últimos 7 días', 'Last 7 days'), v: s.last7Days }, { label: t('Mes en curso', 'Month to date'), v: s.monthToDate }] as item (item.label)}
				<div class={card}>
					<p class="text-sm text-stone-500">{item.label}</p>
					<p class="text-2xl font-semibold text-stone-900">{formatMoney(item.v.total)}</p>
					<p class="text-xs text-stone-500">{item.v.orders} {t('pedido(s)', 'order(s)')}</p>
				</div>
			{/each}
		</div>
		<div class="mt-4 grid gap-4 lg:grid-cols-3">
			<div class="{card} lg:col-span-2">
				<h3 class="mb-2 text-sm font-medium text-stone-700">
					{t('Ventas por día · últimos 30 días', 'Sales by day · last 30 days')}
				</h3>
				<DailySalesChart days={s.daily} />
			</div>
			<div class={card}>
				<h3 class="mb-2 text-sm font-medium text-stone-700">
					{t('Más vendidos · 30 días', 'Best sellers · 30 days')}
				</h3>
				{#if s.topProducts.length === 0}
					<p class="text-sm text-stone-500">
						{t('Aún no hay ventas en el período.', 'No sales in this period yet.')}
					</p>
				{:else}
					<ol class="divide-y divide-stone-100 text-sm">
						{#each s.topProducts as p (p.productId)}
							<li class="flex justify-between gap-3 py-2">
								<span class="text-stone-800">{p.name}</span>
								<span class="shrink-0 text-stone-600 tabular-nums">{p.units} u.</span>
							</li>
						{/each}
					</ol>
				{/if}
			</div>
		</div>
		<p class="mt-2 text-xs text-stone-500">
			{t(
				'Pedidos confirmados por la fecha en que se hicieron (con IVA y envío). No descuenta devoluciones ni reembolsos.',
				'Confirmed orders by the date they were placed (including VAT and shipping). Returns and refunds are not deducted.'
			)}
		</p>
	</section>
{/if}

<div class="grid gap-4 lg:grid-cols-3">
	{#if d.inventory}
		{@const i = d.inventory}
		<section class={card} aria-labelledby="inventario">
			<h2 id="inventario" class="mb-3 text-base font-semibold text-stone-900">
				{t('Inventario', 'Inventory')}
			</h2>
			<ul class="space-y-2 text-sm">
				{#each [{ label: t('Lotes vencidos con existencia', 'Expired lots with stock'), value: i.expiredLots, q: 'expired', bad: true }, { label: t('Lotes en cuarentena', 'Quarantined lots'), value: i.quarantineLots, q: 'quarantine' }, { label: t('Lotes retirados del mercado', 'Recalled lots'), value: i.recalledLots, q: null }, { label: t('Lotes próximos a vencer', 'Lots expiring soon'), value: i.nearExpiryLots, q: 'near' }, { label: t('Productos con existencias bajas', 'Low-stock products'), value: i.lowStockProducts, q: 'low' }] as item (item.label)}
					<li class="flex justify-between gap-3">
						{#if item.q}
							<a
								href="{resolve('admin/inventario')}?alerta={item.q}"
								class="text-brand-800 hover:underline">{item.label}</a
							>
						{:else}
							<span class="text-stone-700">{item.label}</span>
						{/if}
						<span
							class="font-semibold tabular-nums {item.value > 0
								? item.bad
									? 'text-red-700'
									: 'text-amber-700'
								: 'text-stone-500'}">{item.value}</span
						>
					</li>
				{/each}
			</ul>
		</section>
	{/if}

	{#if d.finance}
		{@const f = d.finance}
		<section class={card} aria-labelledby="finanzas">
			<h2 id="finanzas" class="mb-3 text-base font-semibold text-stone-900">
				{t('Finanzas', 'Finance')}
			</h2>
			<ul class="space-y-2 text-sm">
				<li class="flex justify-between gap-3">
					<a href={resolve('admin/reembolsos')} class="text-brand-800 hover:underline"
						>{t('Reembolsos pendientes', 'Pending refunds')} ({f.pendingRefunds})</a
					>
					<span class="font-semibold tabular-nums">{formatMoney(f.pendingRefundsTotal)}</span>
				</li>
				<li class="flex justify-between gap-3">
					<a
						href="{resolve('admin/facturacion')}?felStatus=PENDING&status=ISSUED"
						class="text-brand-800 hover:underline"
						>{t('FEL pendientes de registrar', 'FEL pending')}</a
					>
					<span
						class="font-semibold tabular-nums {f.felPending > 0
							? 'text-amber-700'
							: 'text-stone-500'}">{f.felPending}</span
					>
				</li>
			</ul>
		</section>
	{/if}

	{#if d.notifications}
		{@const n = d.notifications}
		<section class={card} aria-labelledby="correos">
			<h2 id="correos" class="mb-3 text-base font-semibold text-stone-900">
				{t('Correos', 'Emails')}
			</h2>
			<ul class="space-y-2 text-sm">
				<li class="flex justify-between gap-3">
					<span class="text-stone-700">{t('En cola', 'Queued')}</span>
					<span class="font-semibold tabular-nums">{n.pending}</span>
				</li>
				<li class="flex justify-between gap-3">
					<a
						href="{resolve('admin/notificaciones')}?status=FAILED"
						class="text-brand-800 hover:underline">{t('Fallidos', 'Failed')}</a
					>
					<span
						class="font-semibold tabular-nums {n.failed > 0 ? 'text-red-700' : 'text-stone-500'}"
						>{n.failed}</span
					>
				</li>
			</ul>
		</section>
	{/if}
</div>

{#if can(data.staff, 'audit.read')}
	<p class="mt-6 text-xs text-stone-500">
		{t('Las operaciones del personal quedan en la', 'Staff operations are recorded in the')}
		<a href={resolve('admin/auditoria')} class="text-brand-800 hover:underline"
			>{t('auditoría', 'audit log')}</a
		>.
	</p>
{/if}
