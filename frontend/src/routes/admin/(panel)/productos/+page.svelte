<script lang="ts">
	import { t } from '#lib/i18n.ts';
	import { resolve } from '$app/paths';
	import PageHeading from '#lib/components/PageHeading.svelte';
	import Badge from '#lib/components/ui/Badge.svelte';
	import EmptyState from '#lib/components/ui/EmptyState.svelte';
	import Pagination from '#lib/components/ui/Pagination.svelte';
	import { can, formatMoney, SALE_CONDITION_LABELS } from '#lib/utils/labels.ts';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
	const selectClass =
		'rounded-lg border-stone-300 text-sm shadow-sm focus:border-brand-600 focus:ring-brand-600';
</script>

<PageHeading
	title={t('Productos', 'Products')}
	description={t(
		'Búsqueda por nombre, SKU, código de barras, marca o principio activo.',
		'Search by name, SKU, barcode, brand or active ingredient.'
	)}
>
	{#snippet actions()}
		{#if can(data.staff, 'products.manage')}
			<a
				href={resolve('admin/productos/nuevo')}
				class="rounded-lg bg-brand-700 px-4 py-2 text-sm font-medium text-white hover:bg-brand-800"
				>{t('Nuevo producto', 'New product')}</a
			>
		{/if}
	{/snippet}
</PageHeading>

<form method="get" class="mb-4 grid gap-3 sm:grid-cols-3 lg:grid-cols-7 lg:items-end" role="search">
	<label class="flex flex-col gap-1 text-sm sm:col-span-3 lg:col-span-2">
		<span class="font-medium text-stone-700">{t('Buscar', 'Search')}</span>
		<input
			type="search"
			name="search"
			value={data.filters.search}
			maxlength={100}
			class={selectClass}
		/>
	</label>
	<label class="flex flex-col gap-1 text-sm">
		<span class="font-medium text-stone-700">{t('Categoría', 'Category')}</span>
		<select name="categoryId" value={data.filters.categoryId} class={selectClass}>
			<option value="">{t('Todas', 'All')}</option>
			{#each data.categories as c (c.id)}<option value={c.id}>{c.name}</option>{/each}
		</select>
	</label>
	<label class="flex flex-col gap-1 text-sm">
		<span class="font-medium text-stone-700">{t('Marca', 'Brand')}</span>
		<select name="brandId" value={data.filters.brandId} class={selectClass}>
			<option value="">{t('Todas', 'All')}</option>
			{#each data.brands as b (b.id)}<option value={b.id}>{b.name}</option>{/each}
		</select>
	</label>
	<label class="flex flex-col gap-1 text-sm">
		<span class="font-medium text-stone-700">{t('Condición', 'Condition')}</span>
		<select name="saleCondition" value={data.filters.saleCondition} class={selectClass}>
			<option value="">{t('Todas', 'All')}</option>
			{#each Object.entries(SALE_CONDITION_LABELS) as [value, label] (value)}
				<option {value}>{label}</option>
			{/each}
		</select>
	</label>
	<label class="flex flex-col gap-1 text-sm">
		<span class="font-medium text-stone-700">{t('Estado', 'Status')}</span>
		<select name="status" value={data.filters.status} class={selectClass}>
			<option value="all">{t('Todos', 'All')}</option>
			<option value="active">{t('Activos', 'Active')}</option>
			<option value="inactive">{t('Inactivos', 'Inactive')}</option>
		</select>
	</label>
	<div class="flex items-end gap-2">
		<label class="flex flex-1 flex-col gap-1 text-sm">
			<span class="font-medium text-stone-700">{t('En línea', 'Online')}</span>
			<select name="onlineSale" value={data.filters.onlineSale} class={selectClass}>
				<option value="all">{t('Todos', 'All')}</option>
				<option value="yes">{t('Habilitados', 'Enabled')}</option>
				<option value="no">{t('No habilitados', 'Not enabled')}</option>
			</select>
		</label>
		<button
			class="rounded-lg border border-stone-300 bg-white px-4 py-2 text-sm font-medium hover:bg-stone-50"
		>
			{t('Filtrar', 'Filter')}
		</button>
	</div>
</form>

{#if data.result.items.length === 0}
	<EmptyState title={t('No hay productos que coincidan', 'No matching products')} />
{:else}
	<div class="card overflow-x-auto">
		<table class="min-w-full divide-y divide-stone-200 text-sm">
			<thead
				class="bg-stone-50 text-left text-xs font-medium tracking-wide text-stone-500 uppercase"
			>
				<tr>
					<th class="px-4 py-3">{t('Producto', 'Product')}</th>
					<th class="px-4 py-3">{t('Categoría', 'Category')}</th>
					<th class="px-4 py-3 text-right">{t('Precio', 'Price')}</th>
					<th class="px-4 py-3">{t('Estado', 'Status')}</th>
				</tr>
			</thead>
			<tbody class="divide-y divide-stone-100">
				{#each data.result.items as product (product.id)}
					<tr class="hover:bg-stone-50">
						<td class="px-4 py-3">
							<div class="flex items-center gap-3">
								{#if product.primaryImageFileId}
									<img
										src={resolve(`media/${product.primaryImageFileId}`)}
										alt=""
										class="size-10 rounded border border-stone-200 object-cover"
										loading="lazy"
									/>
								{:else}
									<div class="size-10 rounded border border-dashed border-stone-300"></div>
								{/if}
								<div>
									<a
										href={resolve(`admin/productos/${product.id}`)}
										class="font-medium text-brand-800 hover:underline">{product.name}</a
									>
									<p class="text-stone-500">
										{product.sku}
										{#if product.presentation}· {product.presentation.name}{/if}
										{#if product.concentration}· {product.concentration.name}{/if}
									</p>
								</div>
							</div>
						</td>
						<td class="px-4 py-3 text-stone-700">{product.category.name}</td>
						<td class="px-4 py-3 text-right whitespace-nowrap text-stone-900"
							>{formatMoney(product.price)}</td
						>
						<td class="px-4 py-3">
							<div class="flex flex-wrap gap-1">
								{#if !product.isActive}<Badge>{t('Inactivo', 'Inactive')}</Badge>{/if}
								{#if product.saleCondition !== 'OTC'}
									<Badge tone="warning">{SALE_CONDITION_LABELS[product.saleCondition]}</Badge>
								{/if}
								{#if product.onlineSaleEnabled}<Badge tone="success"
										>{t('En línea', 'Online')}</Badge
									>{/if}
							</div>
						</td>
					</tr>
				{/each}
			</tbody>
		</table>
	</div>
	<div class="mt-4">
		<Pagination
			basePath={resolve('admin/productos')}
			page={data.result.page}
			pageSize={data.result.pageSize}
			total={data.result.total}
		/>
	</div>
{/if}
