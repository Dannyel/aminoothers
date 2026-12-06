<script lang="ts">
	import { t } from '#lib/i18n.ts';
	import { resolve } from '$app/paths';
	import { enhance } from '$app/forms';
	import AuthCard from '#lib/components/AuthCard.svelte';
	import Alert from '#lib/components/ui/Alert.svelte';
	import Button from '#lib/components/ui/Button.svelte';
	import TextField from '#lib/components/ui/TextField.svelte';
	import type { PageProps } from './$types';

	let { form }: PageProps = $props();
	let submitting = $state(false);
	const values = $derived(form && 'values' in form ? form.values : undefined);
</script>

<AuthCard
	title={t('Crear cuenta', 'Create account')}
	subtitle={t(
		'Solo los clientes registrados pueden comprar.',
		'Only registered customers can place orders.'
	)}
>
	{#if form && 'success' in form}
		<Alert variant="success" messages={form.success} />
		<p class="mt-4 text-sm text-stone-600">
			{t('Cuando confirme su correo podrá', 'Once you confirm your email you can')}
			<a href={resolve('login')} class="text-brand-700 hover:underline"
				>{t('iniciar sesión', 'sign in')}</a
			>
			{t('y comprar.', 'and shop.')}
		</p>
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
			<div class="grid gap-4 sm:grid-cols-2">
				<TextField
					label={t('Nombre', 'First name')}
					name="firstName"
					autocomplete="given-name"
					required
					maxlength={100}
					value={values?.firstName ?? ''}
				/>
				<TextField
					label={t('Apellido', 'Last name')}
					name="lastName"
					autocomplete="family-name"
					required
					maxlength={100}
					value={values?.lastName ?? ''}
				/>
			</div>
			<TextField
				label={t('Correo electrónico', 'Email')}
				name="email"
				type="email"
				autocomplete="email"
				required
				value={values?.email ?? ''}
			/>
			<TextField
				label={t('Teléfono', 'Phone')}
				name="phone"
				type="tel"
				autocomplete="tel"
				value={values?.phone ?? ''}
			/>
			<TextField
				label={t('Contraseña', 'Password')}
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
			<Button type="submit" loading={submitting}>{t('Crear cuenta', 'Create account')}</Button>
		</form>
	{/if}
	{#snippet footer()}
		{t('¿Ya tiene cuenta?', 'Already have an account?')}
		<a href={resolve('login')} class="font-medium text-brand-700 hover:underline"
			>{t('Inicie sesión', 'Sign in')}</a
		>
	{/snippet}
</AuthCard>
