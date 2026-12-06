<script lang="ts">
	import { t } from '#lib/i18n.ts';
	import { resolve } from '$app/paths';
	import AuthCard from '#lib/components/AuthCard.svelte';
	import MfaEnrollment from '#lib/components/MfaEnrollment.svelte';
	import type { PageProps } from './$types';

	let { data, form }: PageProps = $props();
</script>

<AuthCard
	title={t('Proteja su cuenta', 'Protect your account')}
	subtitle={t(
		'Para cuidar sus datos y sus compras, la cuenta exige una app autenticadora además de la contraseña.',
		'To protect your data and purchases, your account requires an authenticator app in addition to your password.'
	)}
>
	<MfaEnrollment enrollment={data.enrollment} {form} loginHref={resolve('login')} />
</AuthCard>
