<script lang="ts">
	import { t } from '#lib/i18n.ts';
	import { resolve } from '$app/paths';
	import AuthCard from '#lib/components/AuthCard.svelte';
	import LoginForm from '#lib/components/LoginForm.svelte';
	import type { PageProps } from './$types';

	let { form }: PageProps = $props();
</script>

<AuthCard
	title={t('Iniciar sesión', 'Sign in')}
	subtitle={t('Ingrese para comprar y ver sus pedidos.', 'Sign in to shop and track your orders.')}
>
	<LoginForm {form} />
	{#snippet footer()}
		{t('¿No tiene cuenta?', "Don't have an account?")}
		<a href={resolve('registro')} class="font-medium text-brand-700 hover:underline"
			>{t('Regístrese', 'Sign up')}</a
		>
	{/snippet}
</AuthCard>
