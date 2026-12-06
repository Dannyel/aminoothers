<script lang="ts">
	import { t } from '#lib/i18n.ts';
	import AddressForm from '#lib/components/AddressForm.svelte';
	import PageHeading from '#lib/components/PageHeading.svelte';
	import type { PageProps } from './$types';

	let { data, form }: PageProps = $props();
</script>

<PageHeading title={t('Editar dirección', 'Edit address')} />
<AddressForm
	departments={data.departments}
	address={form?.values ?? data.address}
	messages={form?.messages}
	submitLabel={t('Guardar cambios', 'Save changes')}
/>
