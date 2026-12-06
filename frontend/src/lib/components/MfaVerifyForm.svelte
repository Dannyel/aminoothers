<script lang="ts">
	import { t } from '#lib/i18n.ts';
	import { enhance } from '$app/forms';
	import Alert from '#lib/components/ui/Alert.svelte';
	import Button from '#lib/components/ui/Button.svelte';
	import TextField from '#lib/components/ui/TextField.svelte';

	let {
		form,
		loginHref
	}: {
		form:
			| { messages?: string[]; expired?: boolean; values?: { useRecovery?: boolean } }
			| null
			| undefined;
		loginHref: string;
	} = $props();

	let useRecovery = $derived(form?.values?.useRecovery ?? false);
	let submitting = $state(false);
</script>

<!-- loginHref llega resuelto desde la página. -->
<!-- eslint-disable svelte/no-navigation-without-resolve -->

{#if form?.expired}
	<Alert variant="error" messages={form.messages} />
	<a href={loginHref} class="mt-4 inline-block font-medium text-brand-700 hover:underline"
		>{t('Volver a iniciar sesión', 'Back to sign in')}</a
	>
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
		<Alert variant="error" messages={form?.messages} />
		<input type="hidden" name="method" value={useRecovery ? 'recovery' : 'totp'} />
		{#if useRecovery}
			<TextField
				label={t('Código de recuperación', 'Recovery code')}
				name="recoveryCode"
				autocomplete="off"
				required
				maxlength={20}
				placeholder="ABCDE-FGHIJ"
			/>
		{:else}
			<TextField
				label={t('Código de 6 dígitos', '6-digit code')}
				name="code"
				inputmode="numeric"
				autocomplete="one-time-code"
				maxlength={7}
				required
				hint={t(
					'Ábralo en su app autenticadora (Google Authenticator, Microsoft Authenticator…).',
					'Open your authenticator app (Google Authenticator, Microsoft Authenticator…).'
				)}
			/>
		{/if}
		<Button type="submit" loading={submitting}>{t('Verificar', 'Verify')}</Button>
		<button
			type="button"
			class="text-sm text-brand-700 hover:underline"
			onclick={() => (useRecovery = !useRecovery)}
		>
			{useRecovery
				? t('Usar el código de la app', 'Use the app code')
				: t(
						'¿Perdió su teléfono? Use un código de recuperación',
						'Lost your phone? Use a recovery code'
					)}
		</button>
	</form>
{/if}
