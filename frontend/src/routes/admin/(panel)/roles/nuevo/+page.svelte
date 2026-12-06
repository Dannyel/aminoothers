<script lang="ts">
	import { t } from '#lib/i18n.ts';
	import { resolve } from '$app/paths';
	import { enhance } from '$app/forms';
	import PermissionPicker from '#lib/components/admin/PermissionPicker.svelte';
	import PageHeading from '#lib/components/PageHeading.svelte';
	import Alert from '#lib/components/ui/Alert.svelte';
	import Button from '#lib/components/ui/Button.svelte';
	import TextField from '#lib/components/ui/TextField.svelte';
	import type { PageProps } from './$types';

	let { data, form }: PageProps = $props();
</script>

<PageHeading title={t('Nuevo rol', 'New role')} />

<form
	method="post"
	class="card flex max-w-2xl flex-col gap-4 p-6"
	use:enhance={() =>
		async ({ update }) =>
			update({ reset: false })}
>
	<Alert variant="error" messages={form?.messages} />
	<div class="grid gap-4 sm:grid-cols-2">
		<TextField
			label={t('Código', 'Code')}
			name="code"
			required
			maxlength={50}
			pattern="[A-Za-z][A-Za-z0-9_]+"
			hint={t(
				'Mayúsculas, números y guion bajo. No se puede cambiar.',
				'Uppercase letters, numbers and underscores. Cannot be changed.'
			)}
			value={form?.values?.code ?? ''}
		/>
		<TextField
			label={t('Nombre', 'Name')}
			name="name"
			required
			maxlength={100}
			value={form?.values?.name ?? ''}
		/>
	</div>
	<TextField
		label={t('Descripción', 'Description')}
		name="description"
		maxlength={500}
		value={form?.values?.description ?? ''}
	/>
	<PermissionPicker permissions={data.permissions} selected={form?.values?.permissions ?? []} />
	<div class="flex gap-2">
		<Button type="submit">{t('Crear rol', 'Create role')}</Button>
		<a
			href={resolve('admin/roles')}
			class="rounded-lg px-4 py-2 text-sm text-stone-700 hover:bg-stone-100"
			>{t('Cancelar', 'Cancel')}</a
		>
	</div>
</form>
