<script lang="ts">
	import { t } from '#lib/i18n.ts';
	import { resolve } from '$app/paths';
	import { enhance } from '$app/forms';
	import AuthCard from '#lib/components/AuthCard.svelte';
	import Alert from '#lib/components/ui/Alert.svelte';
	import Button from '#lib/components/ui/Button.svelte';
	import type { PageProps } from './$types';

	let { data, form }: PageProps = $props();
	let submitting = $state(false);
</script>

<AuthCard title={t('Confirmar correo electrónico', 'Confirm email address')}>
	{#if form && 'success' in form}
		<Alert variant="success" messages={form.success} />
		<a
			href={resolve(data.user ? 'cuenta/perfil' : 'login')}
			class="mt-4 inline-block font-medium text-brand-700 hover:underline"
			>{data.user ? t('Ir a mi cuenta', 'Go to my account') : t('Iniciar sesión', 'Sign in')}</a
		>
	{:else if !data.token}
		<Alert variant="error" messages={t('El enlace no es válido.', 'This link is not valid.')} />
	{:else}
		<form
			method="post"
			class="flex flex-col gap-4"
			use:enhance={() => {
				submitting = true;
				return async ({ update }) => {
					await update();
					submitting = false;
				};
			}}
		>
			<Alert variant="error" messages={form && 'messages' in form ? form.messages : undefined} />
			<input type="hidden" name="token" value={data.token} />
			<p class="text-sm text-stone-600">
				{t(
					'Presione el botón para confirmar su correo.',
					'Press the button to confirm your email.'
				)}
			</p>
			<Button type="submit" loading={submitting}
				>{t('Confirmar mi correo', 'Confirm my email')}</Button
			>
		</form>
	{/if}
</AuthCard>
