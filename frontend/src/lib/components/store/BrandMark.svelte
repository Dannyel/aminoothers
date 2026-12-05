<script lang="ts">
	/**
	 * Identidad de la tienda. Un logotipo subido en Configuración tiene prioridad; si no hay,
	 * se usa el logotipo de la marca (static/brand), que ya incluye el nombre.
	 */
	let {
		name,
		logoFileId,
		inverse = false
	}: { name: string; logoFileId: string | null; inverse?: boolean } = $props();
</script>

{#if logoFileId}
	<span class="flex items-center gap-2.5">
		<img src="/media/{logoFileId}" alt="" class="h-9 w-auto" />
		<span
			class="font-display text-lg font-semibold tracking-tight {inverse
				? 'text-white'
				: 'text-stone-950'}">{name}</span
		>
	</span>
{:else}
	<!-- self-start y shrink-0: dentro de un contenedor flex en columna (pie) no se estira. -->
	<img
		src={inverse ? '/brand/logo-white.svg' : '/brand/logo.svg'}
		alt={name}
		width="349"
		height="100"
		class="h-10 w-auto shrink-0 self-start sm:h-11"
	/>
{/if}
