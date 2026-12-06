<script lang="ts">
	import { t } from '#lib/i18n.ts';
	import { resolve } from '$app/paths';
	import AdminAuthCard from '#lib/components/admin/AdminAuthCard.svelte';
	import MfaVerifyForm from '#lib/components/MfaVerifyForm.svelte';
	import type { PageProps } from './$types';

	let { form }: PageProps = $props();
</script>

<AdminAuthCard title={t('Verificación en dos pasos', 'Two-step verification')}>
	<MfaVerifyForm {form} loginHref={resolve('admin/login')} />
</AdminAuthCard>
