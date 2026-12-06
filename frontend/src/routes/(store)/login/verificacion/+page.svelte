<script lang="ts">
	import { t } from '#lib/i18n.ts';
	import { resolve } from '$app/paths';
	import AuthCard from '#lib/components/AuthCard.svelte';
	import MfaVerifyForm from '#lib/components/MfaVerifyForm.svelte';
	import type { PageProps } from './$types';

	let { form }: PageProps = $props();
</script>

<AuthCard
	title={t('Verificación en dos pasos', 'Two-step verification')}
	subtitle={t(
		'Ingrese el código de su app autenticadora.',
		'Enter the code from your authenticator app.'
	)}
>
	<MfaVerifyForm {form} loginHref={resolve('login')} />
</AuthCard>
