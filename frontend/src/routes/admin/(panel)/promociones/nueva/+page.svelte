<script lang="ts">
	import { t } from '#lib/i18n.ts';
	import { resolve } from '$app/paths';
	import PromotionForm from '#lib/components/admin/PromotionForm.svelte';
	import PageHeading from '#lib/components/PageHeading.svelte';
	import Alert from '#lib/components/ui/Alert.svelte';
	import type { PageProps } from './$types';

	let { data, form }: PageProps = $props();
</script>

<PageHeading title={t('Nueva promoción', 'New promotion')}>
	{#snippet actions()}
		<a
			href={resolve('admin/promociones')}
			class="rounded-lg px-3 py-2 text-sm text-stone-700 hover:bg-stone-200"
			>{t('← Volver', '← Back')}</a
		>
	{/snippet}
</PageHeading>

<div class="flex max-w-4xl flex-col gap-4">
	<Alert variant="error" messages={form?.messages} />
	<PromotionForm
		products={data.products}
		action=""
		submitLabel={t('Crear promoción', 'Create promotion')}
	/>
</div>
