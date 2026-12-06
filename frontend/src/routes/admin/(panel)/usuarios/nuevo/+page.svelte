<script lang="ts">
	import { t } from '#lib/i18n.ts';
	import { resolve } from '$app/paths';
	import { enhance } from '$app/forms';
	import RoleCheckboxes from '#lib/components/admin/RoleCheckboxes.svelte';
	import PageHeading from '#lib/components/PageHeading.svelte';
	import Alert from '#lib/components/ui/Alert.svelte';
	import Button from '#lib/components/ui/Button.svelte';
	import TextField from '#lib/components/ui/TextField.svelte';
	import type { PageProps } from './$types';

	let { data, form }: PageProps = $props();
	let submitting = $state(false);
</script>

<PageHeading
	title={t('Nuevo usuario', 'New user')}
	description={t(
		'El usuario recibirá un correo para definir su contraseña.',
		'The user will receive an email to set their password.'
	)}
/>

<form
	method="post"
	class="card flex max-w-2xl flex-col gap-4 p-6"
	use:enhance={() => {
		submitting = true;
		return async ({ update }) => {
			await update({ reset: false });
			submitting = false;
		};
	}}
>
	<Alert variant="error" messages={form?.messages} />
	<div class="grid gap-4 sm:grid-cols-2">
		<TextField
			label={t('Nombre', 'Name')}
			name="firstName"
			required
			maxlength={100}
			value={form?.values?.firstName ?? ''}
		/>
		<TextField
			label={t('Apellido', 'Last name')}
			name="lastName"
			required
			maxlength={100}
			value={form?.values?.lastName ?? ''}
		/>
		<TextField
			label={t('Correo electrónico', 'Email')}
			name="email"
			type="email"
			required
			value={form?.values?.email ?? ''}
		/>
		<TextField
			label={t('Teléfono', 'Phone')}
			name="phone"
			type="tel"
			value={form?.values?.phone ?? ''}
		/>
	</div>
	<RoleCheckboxes roles={data.roles} selected={form?.values?.roleIds ?? []} />
	<div class="flex gap-2">
		<Button type="submit" loading={submitting}>{t('Crear usuario', 'Create user')}</Button>
		<a
			href={resolve('admin/usuarios')}
			class="rounded-lg px-4 py-2 text-sm text-stone-700 hover:bg-stone-100"
			>{t('Cancelar', 'Cancel')}</a
		>
	</div>
</form>
