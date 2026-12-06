<script lang="ts">
	import { t } from '#lib/i18n.ts';
	import PageHeading from '#lib/components/PageHeading.svelte';
	import SecurityForms from '#lib/components/SecurityForms.svelte';
	import type { PageProps } from './$types';

	let { data, form }: PageProps = $props();
</script>

<PageHeading title={t('Mi cuenta', 'My account')} description={data.staff.email} />
<SecurityForms {form} mfa={data.mfa} />
