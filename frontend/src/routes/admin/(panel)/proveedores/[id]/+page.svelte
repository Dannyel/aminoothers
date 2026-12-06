<script lang="ts">
	import { t } from '#lib/i18n.ts';
	import { enhance } from '$app/forms';
	import { resolve } from '$app/paths';
	import SupplierForm from '#lib/components/admin/SupplierForm.svelte';
	import PageHeading from '#lib/components/PageHeading.svelte';
	import Alert from '#lib/components/ui/Alert.svelte';
	import ConfirmButton from '#lib/components/ui/ConfirmButton.svelte';
	import { can } from '#lib/utils/labels.ts';
	import type { PageProps } from './$types';

	let { data, form }: PageProps = $props();
	const canManage = $derived(can(data.staff, 'purchases.manage'));
</script>

<PageHeading
	title={data.supplier.name}
	description="{data.supplier.purchaseOrderCount} {t('orden(es) de compra', 'purchase order(s)')}"
>
	{#snippet actions()}
		<a
			href={resolve(`admin/compras?supplierId=${data.supplier.id}`)}
			class="rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm hover:bg-stone-50"
			>{t('Ver órdenes', 'View orders')}</a
		>
		<a
			href={resolve('admin/proveedores')}
			class="rounded-lg px-3 py-2 text-sm text-stone-700 hover:bg-stone-200"
			>{t('← Volver', '← Back')}</a
		>
	{/snippet}
</PageHeading>

<div class="flex max-w-3xl flex-col gap-4">
	<Alert variant="success" messages={form && 'success' in form ? form.success : undefined} />
	<Alert variant="error" messages={form && 'messages' in form ? form.messages : undefined} />
	<SupplierForm
		supplier={data.supplier}
		action="?/update"
		submitLabel={t('Guardar', 'Save')}
		disabled={!canManage}
	/>
	{#if canManage}
		<form method="post" action="?/remove" use:enhance>
			<ConfirmButton
				message={t(
					`¿Dar de baja al proveedor «${data.supplier.name}»?`,
					`Deactivate the supplier “${data.supplier.name}”?`
				)}
				confirmLabel={t('Dar de baja', 'Deactivate')}
			>
				{t('Dar de baja', 'Deactivate')}
			</ConfirmButton>
		</form>
	{/if}
</div>
