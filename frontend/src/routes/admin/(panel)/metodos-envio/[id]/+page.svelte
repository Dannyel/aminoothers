<script lang="ts">
	import { t } from '#lib/i18n.ts';
	import { enhance } from '$app/forms';
	import { resolve } from '$app/paths';
	import ShippingMethodForm from '#lib/components/admin/ShippingMethodForm.svelte';
	import PageHeading from '#lib/components/PageHeading.svelte';
	import Alert from '#lib/components/ui/Alert.svelte';
	import ConfirmButton from '#lib/components/ui/ConfirmButton.svelte';
	import type { PageProps } from './$types';

	let { data, form }: PageProps = $props();
</script>

<PageHeading title={data.method.name}>
	{#snippet actions()}
		<a
			href={resolve('admin/metodos-envio')}
			class="rounded-lg px-3 py-2 text-sm text-stone-700 hover:bg-stone-200"
			>{t('← Volver', '← Back')}</a
		>
	{/snippet}
</PageHeading>

<div class="flex max-w-3xl flex-col gap-4">
	<Alert variant="success" messages={form && 'success' in form ? form.success : undefined} />
	<Alert variant="error" messages={form && 'messages' in form ? form.messages : undefined} />
	<ShippingMethodForm
		method={data.method}
		couriers={data.couriers}
		action="?/update"
		submitLabel={t('Guardar', 'Save')}
	/>
	<form method="post" action="?/remove" use:enhance>
		<ConfirmButton
			message={t(
				`¿Dar de baja el método «${data.method.name}»? Los pedidos existentes lo conservan.`,
				`Deactivate the method “${data.method.name}”? Existing orders keep it.`
			)}
			confirmLabel={t('Dar de baja', 'Deactivate')}
		>
			{t('Dar de baja', 'Deactivate')}
		</ConfirmButton>
	</form>
</div>
