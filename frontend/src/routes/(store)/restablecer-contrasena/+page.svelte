<script lang="ts">
	import { t } from '#lib/i18n.ts';
	import { resolve } from '$app/paths';
	import { enhance } from '$app/forms';
	import AuthCard from '#lib/components/AuthCard.svelte';
	import Alert from '#lib/components/ui/Alert.svelte';
	import Button from '#lib/components/ui/Button.svelte';
	import TextField from '#lib/components/ui/TextField.svelte';
	import type { PageProps } from './$types';

	let { data, form }: PageProps = $props();
	let submitting = $state(false);
</script>

<AuthCard title={t('Definir contraseña', 'Set password')}>
	{#if form && 'success' in form}
		<Alert variant="success" messages={form.success} />
		<a
			href={resolve(form.loginHref ?? 'login')}
			class="mt-4 inline-block font-medium text-brand-700 hover:underline"
			>{t('Iniciar sesión', 'Sign in')}</a
		>
	{:else if !data.token}
		<Alert
			variant="error"
			messages={t(
				'El enlace no es válido. Solicite uno nuevo desde «Recuperar contraseña».',
				'This link is not valid. Request a new one from “Reset password”.'
			)}
		/>
	{:else}
		<form
			method="post"
			class="flex flex-col gap-4"
			use:enhance={() => {
				submitting = true;
				return async ({ update }) => {
					await update({ reset: false });
					submitting = false;
				};
			}}
		>
			<Alert variant="error" messages={form && 'messages' in form ? form.messages : undefined} />
			<input type="hidden" name="token" value={data.token} />
			<TextField
				label={t('Nueva contraseña', 'New password')}
				name="password"
				type="password"
				autocomplete="new-password"
				required
				minlength={10}
				hint={t(
					'Mínimo 10 caracteres, con al menos una letra y un número.',
					'At least 10 characters, including a letter and a number.'
				)}
			/>
			<TextField
				label={t('Confirmar contraseña', 'Confirm password')}
				name="passwordConfirm"
				type="password"
				autocomplete="new-password"
				required
			/>
			<Button type="submit" loading={submitting}>{t('Guardar contraseña', 'Save password')}</Button>
		</form>
	{/if}
</AuthCard>
