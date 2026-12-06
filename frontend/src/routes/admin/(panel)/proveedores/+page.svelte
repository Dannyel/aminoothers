<script lang="ts">
	import { t } from '#lib/i18n.ts';
	import { resolve } from '$app/paths';
	import SupplierForm from '#lib/components/admin/SupplierForm.svelte';
	import PageHeading from '#lib/components/PageHeading.svelte';
	import Alert from '#lib/components/ui/Alert.svelte';
	import Badge from '#lib/components/ui/Badge.svelte';
	import EmptyState from '#lib/components/ui/EmptyState.svelte';
	import Pagination from '#lib/components/ui/Pagination.svelte';
	import { can } from '#lib/utils/labels.ts';
	import type { PageProps } from './$types';

	let { data, form }: PageProps = $props();
</script>

<PageHeading title={t('Proveedores', 'Suppliers')} />

<div class="flex flex-col gap-4">
	<Alert variant="success" messages={form && 'success' in form ? form.success : undefined} />
	<Alert variant="error" messages={form && 'messages' in form ? form.messages : undefined} />

	<form method="get" class="flex flex-wrap items-end gap-3" role="search">
		<label class="flex min-w-60 flex-1 flex-col gap-1 text-sm">
			<span class="font-medium text-stone-700"
				>{t('Buscar por nombre o NIT', 'Search by name or tax ID')}</span
			>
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

	{#if data.suppliers.items.length === 0}
		<EmptyState title={t('No hay proveedores registrados', 'No suppliers yet')} />
	{:else}
		<ul class="card divide-y divide-stone-100">
			{#each data.suppliers.items as supplier (supplier.id)}
				<li class="flex flex-wrap items-center justify-between gap-3 px-4 py-3">
					<div>
						<a
							href={resolve(`admin/proveedores/${supplier.id}`)}
							class="font-medium text-brand-800 hover:underline">{supplier.name}</a
						>
						{#if !supplier.isActive}<Badge>{t('Inactivo', 'Inactive')}</Badge>{/if}
						<p class="text-sm text-stone-500">
							{supplier.taxId
								? `${t('NIT', 'Tax ID')} ${supplier.taxId}`
								: t('Sin NIT', 'No tax ID')}
							{#if supplier.phone}· {supplier.phone}{/if}
						</p>
					</div>
					<span class="text-sm text-stone-600"
						>{supplier.purchaseOrderCount} {t('orden(es)', 'order(s)')}</span
					>
				</li>
			{/each}
		</ul>
		<Pagination
			basePath={resolve('admin/proveedores')}
			page={data.suppliers.page}
			pageSize={data.suppliers.pageSize}
			total={data.suppliers.total}
		/>
	{/if}

	{#if can(data.staff, 'purchases.manage')}
		<details class="flex flex-col gap-3">
			<summary class="cursor-pointer text-sm font-medium text-brand-700"
				>{t('Agregar proveedor', 'Add supplier')}</summary
			>
			<div class="mt-3">
				<SupplierForm action="?/create" submitLabel={t('Agregar proveedor', 'Add supplier')} />
			</div>
		</details>
	{/if}
</div>
