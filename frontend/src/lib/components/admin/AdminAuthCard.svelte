<script lang="ts">
	import { t } from '#lib/i18n.ts';
	import type { Snippet } from 'svelte';
	import Icon from '#lib/components/ui/Icon.svelte';
	import LanguageSwitcher from '#lib/components/ui/LanguageSwitcher.svelte';

	let { title, children }: { title: string; children: Snippet } = $props();
</script>

<svelte:head>
	<title>{title} · {t('Panel administrativo', 'Admin dashboard')}</title>
	<meta name="robots" content="noindex" />
</svelte:head>

<div class="relative flex min-h-screen items-center justify-center bg-stone-950 px-4 py-10">
	<div class="absolute top-4 right-4 sm:top-6 sm:right-6"><LanguageSwitcher inverse /></div>
	<div class="w-full max-w-md">
		<p class="mb-8 flex items-center justify-center gap-2.5 font-display font-medium text-white">
			<span
				class="flex size-8 items-center justify-center rounded-lg bg-white font-semibold text-stone-950"
				aria-hidden="true">A</span
			>
			{t('Panel administrativo', 'Admin dashboard')}
		</p>
		<div class="rounded-3xl bg-white p-8 sm:p-10">
			<h1 class="text-3xl">{title}</h1>
			<div class="mt-8">{@render children()}</div>
		</div>
		<p class="mt-6 flex items-center justify-center gap-1.5 text-xs text-stone-400">
			<Icon name="lock" class="size-3.5" />
			{t(
				'Acceso exclusivo del personal · Doble factor obligatorio',
				'Staff only · Two-factor authentication required'
			)}
		</p>
	</div>
</div>
