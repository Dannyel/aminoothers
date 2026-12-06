<script lang="ts">
	import { t } from '#lib/i18n.ts';
	import { enhance } from '$app/forms';
	import PageHeading from '#lib/components/PageHeading.svelte';
	import Alert from '#lib/components/ui/Alert.svelte';
	import Button from '#lib/components/ui/Button.svelte';
	import TextField from '#lib/components/ui/TextField.svelte';
	import type { PageProps } from './$types';

	let { data, form }: PageProps = $props();
	const profile = $derived(data.profile);
	let submitting = $state(false);
</script>

<PageHeading title={t('Mi perfil', 'My profile')} description={profile.email} />

<div class="flex flex-col gap-4">
	<Alert variant="success" messages={form && 'success' in form ? form.success : undefined} />
	<Alert variant="error" messages={form && 'messages' in form ? form.messages : undefined} />

	{#if !profile.emailVerified}
		<div
			class="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900"
		>
			<p>
				{t(
					'Confirme su correo electrónico para poder realizar compras.',
					'Confirm your email address to be able to place orders.'
				)}
			</p>
			<form method="post" action="?/resendVerification" use:enhance>
				<Button type="submit" variant="secondary">{t('Reenviar enlace', 'Resend link')}</Button>
			</form>
		</div>
	{/if}

	<form
		method="post"
		action="?/update"
		class="card flex flex-col gap-4 p-6"
		use:enhance={() => {
			submitting = true;
			return async ({ update }) => {
				await update({ reset: false });
				submitting = false;
			};
		}}
	>
		<div class="grid gap-4 sm:grid-cols-2">
			<TextField
				label={t('Nombre', 'First name')}
				name="firstName"
				required
				maxlength={100}
				value={profile.firstName}
			/>
			<TextField
				label={t('Apellido', 'Last name')}
				name="lastName"
				required
				maxlength={100}
				value={profile.lastName}
			/>
			<TextField
				label={t('Teléfono', 'Phone')}
				name="phone"
				type="tel"
				value={profile.phone ?? ''}
			/>
			<TextField
				label={t('Fecha de nacimiento', 'Date of birth')}
				name="birthDate"
				type="date"
				value={profile.birthDate ?? ''}
			/>
		</div>
		<fieldset class="grid gap-4 border-t border-stone-200 pt-4 sm:grid-cols-2">
			<legend class="mb-2 text-sm font-medium text-stone-800"
				>{t('Datos de facturación', 'Billing details')}</legend
			>
			<TextField
				label={t('NIT', 'Tax ID (NIT)')}
				name="taxId"
				value={profile.taxId}
				hint={t('Escriba CF si es consumidor final.', 'Enter CF if you are a final consumer.')}
			/>
			<TextField
				label={t('Nombre para la factura', 'Name on invoice')}
				name="taxName"
				maxlength={200}
				value={profile.taxName ?? ''}
			/>
		</fieldset>
		<div>
			<Button type="submit" loading={submitting}>{t('Guardar cambios', 'Save changes')}</Button>
		</div>
	</form>
</div>
