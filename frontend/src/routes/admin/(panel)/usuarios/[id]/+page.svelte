<script lang="ts">
	import { t } from '#lib/i18n.ts';
	import { resolve } from '$app/paths';
	import { enhance } from '$app/forms';
	import RoleCheckboxes from '#lib/components/admin/RoleCheckboxes.svelte';
	import MfaResetButton from '#lib/components/admin/MfaResetButton.svelte';
	import StatusActions from '#lib/components/admin/StatusActions.svelte';
	import PageHeading from '#lib/components/PageHeading.svelte';
	import Alert from '#lib/components/ui/Alert.svelte';
	import Badge from '#lib/components/ui/Badge.svelte';
	import Button from '#lib/components/ui/Button.svelte';
	import TextField from '#lib/components/ui/TextField.svelte';
	import { can, formatDateTime, USER_STATUS_LABELS, USER_STATUS_TONES } from '#lib/utils/labels.ts';
	import type { PageProps } from './$types';

	let { data, form }: PageProps = $props();
	const user = $derived(data.user);
	const canManage = $derived(can(data.staff, 'users.manage'));
	const isSelf = $derived(user.id === data.staff.id);
	const fullName = $derived(`${user.firstName} ${user.lastName}`);
</script>

<PageHeading title={fullName} description={user.email}>
	{#snippet actions()}
		<a
			href={resolve('admin/usuarios')}
			class="rounded-lg px-3 py-2 text-sm text-stone-700 hover:bg-stone-200"
			>{t('← Volver', '← Back')}</a
		>
	{/snippet}
</PageHeading>

<div class="flex flex-col gap-6">
	{#if data.created}
		<Alert
			variant="success"
			messages={t(
				'Usuario creado. Se le envió un correo para definir su contraseña.',
				'User created. An email was sent to set their password.'
			)}
		/>
	{/if}
	<Alert variant="success" messages={form && 'success' in form ? form.success : undefined} />
	<Alert variant="error" messages={form && 'messages' in form ? form.messages : undefined} />

	<section class="card flex flex-wrap gap-x-8 gap-y-2 p-6 text-sm">
		<p>
			{t('Estado:', 'Status:')}
			<Badge tone={USER_STATUS_TONES[user.status]}>{USER_STATUS_LABELS[user.status]}</Badge>
			{#if user.lockedUntil}
				<Badge tone="warning"
					>{t('Bloqueo temporal hasta', 'Locked until')} {formatDateTime(user.lockedUntil)}</Badge
				>
			{/if}
		</p>
		<p>
			{t('Doble factor:', 'Two-factor:')}
			<Badge tone={user.mfaEnabled ? 'success' : 'warning'}
				>{user.mfaEnabled
					? t('Configurado', 'Set up')
					: t('Pendiente de configurar', 'Not set up yet')}</Badge
			>
		</p>
		<p>{t('Último acceso', 'Last access')}: {formatDateTime(user.lastLoginAt)}</p>
		<p>{t('Creado', 'Created')}: {formatDateTime(user.createdAt)}</p>
	</section>

	{#if canManage}
		<section class="card p-6">
			<h2 class="font-medium text-stone-900">{t('Datos', 'Details')}</h2>
			<form
				method="post"
				action="?/update"
				class="mt-4 grid max-w-2xl gap-4 sm:grid-cols-2"
				use:enhance={() =>
					async ({ update }) =>
						update({ reset: false })}
			>
				<TextField
					label={t('Nombre', 'Name')}
					name="firstName"
					required
					maxlength={100}
					value={user.firstName}
				/>
				<TextField
					label={t('Apellido', 'Last name')}
					name="lastName"
					required
					maxlength={100}
					value={user.lastName}
				/>
				<TextField
					label={t('Teléfono', 'Phone')}
					name="phone"
					type="tel"
					value={user.phone ?? ''}
				/>
				<div class="sm:col-span-2">
					<Button type="submit">{t('Guardar datos', 'Save details')}</Button>
				</div>
			</form>
		</section>

		<section class="card p-6">
			<h2 class="font-medium text-stone-900">{t('Roles', 'Roles')}</h2>
			{#if isSelf}
				<p class="mt-1 text-sm text-stone-600">
					{t('No puede modificar sus propios roles.', 'You cannot change your own roles.')}
				</p>
			{/if}
			<form
				method="post"
				action="?/roles"
				class="mt-4 flex flex-col gap-4"
				use:enhance={() =>
					async ({ update }) =>
						update({ reset: false })}
			>
				<RoleCheckboxes
					roles={data.roles}
					selected={user.roles.map((r) => r.id)}
					disabled={isSelf}
				/>
				{#if !isSelf}<div>
						<Button type="submit">{t('Guardar roles', 'Save roles')}</Button>
					</div>{/if}
			</form>
		</section>

		{#if !isSelf}
			<section class="card flex flex-col gap-4 p-6">
				<h2 class="font-medium text-stone-900">{t('Acceso', 'Access')}</h2>
				<StatusActions status={user.status} name={fullName} />
				<MfaResetButton name={fullName} />
				{#if user.status === 'ACTIVE'}
					<form method="post" action="?/passwordReset" use:enhance>
						<Button type="submit" variant="secondary"
							>{t('Enviar enlace para definir contraseña', 'Send link to set password')}</Button
						>
					</form>
				{/if}
			</section>
		{/if}
	{:else}
		<section class="card p-6 text-sm text-stone-700">
			{t('Roles', 'Roles')}: {user.roles.map((r) => r.name).join(', ') || '—'}
		</section>
	{/if}
</div>
