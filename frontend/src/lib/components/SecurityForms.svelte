<script lang="ts">
	import { t } from '#lib/i18n.ts';
	import { enhance } from '$app/forms';
	import type { MfaStatus } from '#lib/api/types.ts';
	import RecoveryCodes from '#lib/components/RecoveryCodes.svelte';
	import Alert from '#lib/components/ui/Alert.svelte';
	import Button from '#lib/components/ui/Button.svelte';
	import ConfirmButton from '#lib/components/ui/ConfirmButton.svelte';
	import TextField from '#lib/components/ui/TextField.svelte';
	import { formatDateTime } from '#lib/utils/labels.ts';

	let {
		form,
		mfa
	}: {
		form:
			| { section?: string; success?: string; messages?: string[]; recoveryCodes?: string[] }
			| null
			| undefined;
		mfa: MfaStatus;
	} = $props();

	let submitting = $state(false);
	const passwordForm = $derived(form?.section === 'password' ? form : null);
	const mfaForm = $derived(form?.section === 'mfa' ? form : null);
</script>

<div class="flex flex-col gap-6">
	<section class="card p-6">
		<h2 class="font-medium text-stone-900">{t('Cambiar contraseña', 'Change password')}</h2>
		<p class="mt-1 text-sm text-stone-600">
			{t(
				'Al cambiarla se cierran sus otras sesiones.',
				'Changing it signs out your other sessions.'
			)}
		</p>
		<form
			method="post"
			action="?/changePassword"
			class="mt-4 flex max-w-md flex-col gap-4"
			use:enhance={() => {
				submitting = true;
				return async ({ update }) => {
					await update();
					submitting = false;
				};
			}}
		>
			<Alert variant="success" messages={passwordForm?.success} />
			<Alert variant="error" messages={passwordForm?.messages} />
			<TextField
				label={t('Contraseña actual', 'Current password')}
				name="currentPassword"
				type="password"
				autocomplete="current-password"
				required
			/>
			<TextField
				label={t('Nueva contraseña', 'New password')}
				name="newPassword"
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
				label={t('Confirmar nueva contraseña', 'Confirm new password')}
				name="newPasswordConfirm"
				type="password"
				autocomplete="new-password"
				required
			/>
			<div>
				<Button type="submit" loading={submitting}
					>{t('Actualizar contraseña', 'Update password')}</Button
				>
			</div>
		</form>
	</section>

	<section class="card p-6">
		<h2 class="font-medium text-stone-900">{t('Doble factor', 'Two-factor authentication')}</h2>
		<p class="mt-1 text-sm text-stone-600">
			{t('Activo desde', 'Active since')}
			{formatDateTime(mfa.enabledAt)}. {t('Le quedan', 'You have')}
			<strong>{mfa.recoveryCodesRemaining}</strong>
			{t('código(s) de recuperación.', 'recovery code(s) left.')}
		</p>
		{#if mfaForm?.recoveryCodes}
			<div class="mt-4 max-w-md"><RecoveryCodes codes={mfaForm.recoveryCodes} /></div>
		{:else}
			<form
				method="post"
				action="?/regenerateCodes"
				class="mt-4 flex max-w-md flex-col gap-4"
				use:enhance
			>
				<Alert variant="error" messages={mfaForm?.messages} />
				<p class="text-sm text-stone-600">
					{t(
						'Para generar códigos nuevos (los anteriores dejarán de servir), ingrese el código actual de su app autenticadora.',
						'To generate new codes (the previous ones will stop working), enter the current code from your authenticator app.'
					)}
				</p>
				<TextField
					label={t('Código de 6 dígitos', '6-digit code')}
					name="code"
					inputmode="numeric"
					autocomplete="one-time-code"
					maxlength={7}
					required
				/>
				<div>
					<Button type="submit" variant="secondary"
						>{t('Generar códigos nuevos', 'Generate new codes')}</Button
					>
				</div>
			</form>
		{/if}
		<p class="mt-4 text-xs text-stone-500">
			{t(
				'Si cambia de teléfono y perdió los códigos, pida a la tienda que restablezca su doble factor.',
				'If you change phones and lost your codes, ask the store to reset your two-factor authentication.'
			)}
		</p>
	</section>

	<section class="card p-6">
		<h2 class="font-medium text-stone-900">{t('Sesiones', 'Sessions')}</h2>
		<p class="mt-1 text-sm text-stone-600">
			{t(
				'Si usó su cuenta en un equipo ajeno, cierre la sesión en todos los dispositivos.',
				"If you used your account on someone else's device, sign out on all devices."
			)}
		</p>
		<form method="post" action="?/logoutAll" class="mt-4">
			<ConfirmButton
				message={t(
					'Se cerrará su sesión en todos los dispositivos, incluido este. ¿Continuar?',
					'You will be signed out on all devices, including this one. Continue?'
				)}
				confirmLabel={t('Cerrar todas', 'Sign out all')}
			>
				{t('Cerrar todas las sesiones', 'Sign out of all sessions')}
			</ConfirmButton>
		</form>
	</section>
</div>
