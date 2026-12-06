<script lang="ts">
	import { t } from '#lib/i18n.ts';
	import { enhance } from '$app/forms';
	import RecoveryCodes from '#lib/components/RecoveryCodes.svelte';
	import Alert from '#lib/components/ui/Alert.svelte';
	import Button from '#lib/components/ui/Button.svelte';
	import TextField from '#lib/components/ui/TextField.svelte';

	let {
		enrollment,
		form,
		loginHref
	}: {
		enrollment: { secret: string; qrSvg: string } | null;
		form:
			| { messages?: string[]; expired?: boolean; recoveryCodes?: string[]; next?: string }
			| null
			| undefined;
		loginHref: string;
	} = $props();

	let submitting = $state(false);
	const groupedSecret = $derived(enrollment?.secret.match(/.{1,4}/g)?.join(' ') ?? '');
</script>

<!-- loginHref llega resuelto desde la página y next es una ruta interna validada en el servidor. -->
<!-- eslint-disable svelte/no-navigation-without-resolve -->

{#if form?.recoveryCodes}
	<Alert
		variant="success"
		messages={t('El doble factor quedó configurado.', 'Two-factor authentication is set up.')}
	/>
	<div class="mt-4"><RecoveryCodes codes={form.recoveryCodes} /></div>
	<a
		href={form.next}
		class="mt-6 inline-flex rounded-lg bg-brand-700 px-4 py-2 text-sm font-medium text-white hover:bg-brand-800"
		>{t('Ya los guardé, continuar', "I've saved them, continue")}</a
	>
{:else if form?.expired}
	<Alert variant="error" messages={form.messages} />
	<a href={loginHref} class="mt-4 inline-block font-medium text-brand-700 hover:underline"
		>{t('Volver a iniciar sesión', 'Back to sign in')}</a
	>
{:else if enrollment}
	<ol class="flex list-decimal flex-col gap-4 pl-5 text-sm text-stone-700">
		<li>
			{t(
				'Instale una app autenticadora en su teléfono (Google Authenticator, Microsoft Authenticator, Authy…).',
				'Install an authenticator app on your phone (Google Authenticator, Microsoft Authenticator, Authy…).'
			)}
		</li>
		<li>
			{t('Escanee este código con la app:', 'Scan this code with the app:')}
			<!-- SVG generado en el servidor por la librería qrcode a partir del secreto. -->
			<div class="mt-3 w-48 rounded-lg border border-stone-200 bg-white p-2">
				<!-- eslint-disable-next-line svelte/no-at-html-tags -->
				{@html enrollment.qrSvg}
			</div>
			<p class="mt-2 text-xs text-stone-500">
				{t('¿No puede escanearlo? Ingrese esta clave:', "Can't scan it? Enter this key:")}
				<span class="font-mono text-stone-800 select-all">{groupedSecret}</span>
			</p>
		</li>
		<li>
			{t(
				'Escriba el código de 6 dígitos que muestra la app.',
				'Enter the 6-digit code shown in the app.'
			)}
		</li>
	</ol>
	<form
		method="post"
		class="mt-6 flex flex-col gap-4"
		use:enhance={() => {
			submitting = true;
			return async ({ update }) => {
				await update({ reset: false });
				submitting = false;
			};
		}}
	>
		<Alert variant="error" messages={form?.messages} />
		<TextField
			label={t('Código de 6 dígitos', '6-digit code')}
			name="code"
			inputmode="numeric"
			autocomplete="one-time-code"
			maxlength={7}
			required
		/>
		<Button type="submit" loading={submitting}
			>{t('Activar y continuar', 'Enable and continue')}</Button
		>
	</form>
{/if}
