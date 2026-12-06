<script lang="ts">
	import { t } from '#lib/i18n.ts';
	import { enhance } from '$app/forms';
	import ConfirmButton from '#lib/components/ui/ConfirmButton.svelte';

	/** Restablece el doble factor de otro usuario (acción ?/mfaReset). */
	let { name }: { name: string } = $props();
</script>

<form method="post" action="?/mfaReset" use:enhance>
	<ConfirmButton
		variant="secondary"
		message={t(
			`Use esta opción solo si ${name} perdió su teléfono y sus códigos de recuperación, y confirmó su identidad. Se cerrarán sus sesiones y deberá configurar el doble factor de nuevo al ingresar. ¿Continuar?`,
			`Use this option only if ${name} lost their phone and recovery codes and has confirmed their identity. Their sessions will be closed and they will have to set up two-factor authentication again at the next sign-in. Continue?`
		)}
		confirmLabel={t('Restablecer', 'Reset')}
	>
		{t('Restablecer doble factor', 'Reset two-factor authentication')}
	</ConfirmButton>
</form>
