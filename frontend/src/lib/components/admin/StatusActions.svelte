<script lang="ts">
	import { t } from '#lib/i18n.ts';
	import { enhance } from '$app/forms';
	import type { UserStatus } from '#lib/api/types.ts';
	import ConfirmButton from '#lib/components/ui/ConfirmButton.svelte';

	/** Botones para cambiar el estado de una cuenta (acción ?/status). */
	let { status, name }: { status: UserStatus; name: string } = $props();
</script>

<form method="post" action="?/status" class="flex flex-wrap gap-2" use:enhance>
	{#if status !== 'ACTIVE'}
		<ConfirmButton
			variant="primary"
			name="status"
			value="ACTIVE"
			message={t(`¿Activar la cuenta de ${name}?`, `Activate ${name}'s account?`)}
			confirmLabel={t('Activar', 'Activate')}>{t('Activar', 'Activate')}</ConfirmButton
		>
	{/if}
	{#if status !== 'BLOCKED'}
		<ConfirmButton
			name="status"
			value="BLOCKED"
			message={t(
				`${name} no podrá ingresar y se cerrarán sus sesiones. ¿Bloquear la cuenta?`,
				`${name} will not be able to sign in and their sessions will be closed. Block the account?`
			)}
			confirmLabel={t('Bloquear', 'Block')}>{t('Bloquear', 'Block')}</ConfirmButton
		>
	{/if}
	{#if status !== 'INACTIVE'}
		<ConfirmButton
			variant="secondary"
			name="status"
			value="INACTIVE"
			message={t(
				`${name} no podrá ingresar y se cerrarán sus sesiones. ¿Desactivar la cuenta?`,
				`${name} will not be able to sign in and their sessions will be closed. Deactivate the account?`
			)}
			confirmLabel={t('Desactivar', 'Deactivate')}>{t('Desactivar', 'Deactivate')}</ConfirmButton
		>
	{/if}
</form>
