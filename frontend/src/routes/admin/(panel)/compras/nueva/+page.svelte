<script lang="ts">
	import { t } from '#lib/i18n.ts';
	import { resolve } from '$app/paths';
	import PurchaseOrderForm from '#lib/components/admin/PurchaseOrderForm.svelte';
	import PageHeading from '#lib/components/PageHeading.svelte';
	import type { PageProps } from './$types';

	let { data, form }: PageProps = $props();
</script>

<PageHeading
	title={t('Nueva orden de compra', 'New purchase order')}
	description={t(
		'Se guarda como borrador hasta su aprobación.',
		'Saved as a draft until approved.'
	)}
>
	{#snippet actions()}
		<a
			href={resolve('admin/compras')}
			class="rounded-lg px-3 py-2 text-sm text-stone-700 hover:bg-stone-200"
			>{t('← Volver', '← Back')}</a
		>
	{/snippet}
</PageHeading>

<div class="max-w-4xl">
	<PurchaseOrderForm
		suppliers={data.suppliers}
		products={data.products}
		messages={form?.messages}
		submitLabel={t('Guardar borrador', 'Save draft')}
	/>
</div>
