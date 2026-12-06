<script lang="ts">
	import { t } from '#lib/i18n.ts';
	let { codes }: { codes: string[] } = $props();
	let copied = $state(false);

	async function copy() {
		await navigator.clipboard.writeText(codes.join('\n'));
		copied = true;
	}
</script>

<div class="flex flex-col gap-3">
	<p class="text-sm text-stone-700">
		{t(
			'Guarde estos códigos en un lugar seguro. Cada uno sirve',
			'Keep these codes somewhere safe. Each one works'
		)}
		<strong>{t('una sola vez', 'only once')}</strong>
		{t(
			'para entrar si pierde su teléfono. No se volverán a mostrar.',
			'to sign in if you lose your phone. They will not be shown again.'
		)}
	</p>
	<ul
		class="grid grid-cols-2 gap-2 rounded-lg border border-stone-200 bg-stone-50 p-4 font-mono text-sm"
	>
		{#each codes as code (code)}<li>{code}</li>{/each}
	</ul>
	<button type="button" class="self-start text-sm text-brand-700 hover:underline" onclick={copy}>
		{copied ? t('Copiados', 'Copied') : t('Copiar códigos', 'Copy codes')}
	</button>
</div>
