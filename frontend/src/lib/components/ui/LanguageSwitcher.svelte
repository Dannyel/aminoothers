<script lang="ts">
	/** Selector de idioma EN / ES. Envía un formulario a /idioma, así funciona sin JavaScript. */
	import { page } from '$app/state';
	import { locale, t, type Locale } from '#lib/i18n.ts';

	let { inverse = false }: { inverse?: boolean } = $props();
	const current = $derived(locale());
	const options: ReadonlyArray<{ value: Locale; label: string; name: string }> = [
		{ value: 'en', label: 'EN', name: 'English' },
		{ value: 'es', label: 'ES', name: 'Español' }
	];
</script>

<form
	method="post"
	action="/idioma"
	class="flex items-center rounded-full border p-0.5 text-xs font-semibold tracking-wide {inverse
		? 'border-white/25'
		: 'border-stone-300'}"
	aria-label={t('Idioma', 'Language')}
>
	<input type="hidden" name="redirectTo" value={page.url.pathname + page.url.search} />
	{#each options as option (option.value)}
		{@const active = current === option.value}
		<button
			type="submit"
			name="locale"
			value={option.value}
			lang={option.value}
			aria-pressed={active}
			title={option.name}
			class="min-h-9 min-w-10 rounded-full px-2.5 transition-colors duration-200 {active
				? inverse
					? 'bg-white text-stone-950'
					: 'bg-stone-900 text-white'
				: inverse
					? 'text-stone-300 hover:text-white'
					: 'text-stone-600 hover:text-stone-950'}"
		>
			<span class="sr-only">{option.name}</span><span aria-hidden="true">{option.label}</span>
		</button>
	{/each}
</form>
