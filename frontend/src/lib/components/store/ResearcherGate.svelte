<script lang="ts">
	/**
	 * Aviso de verificación de investigador en la primera visita. Lo muestra el servidor
	 * cuando falta la cookie; el formulario funciona sin JavaScript y el servidor
	 * solo guarda la cookie si se marcaron las dos declaraciones.
	 */
	import { page } from '$app/state';
	import Button from '#lib/components/ui/Button.svelte';
	import LanguageSwitcher from '#lib/components/ui/LanguageSwitcher.svelte';
	import { t } from '#lib/i18n.ts';

	let { tradeName, notice }: { tradeName: string; notice: string } = $props();
	let age = $state(false);
	let researcher = $state(false);
	let showNotice = $state(false);
</script>

<div
	class="fixed inset-0 z-50 flex items-end justify-center overflow-y-auto bg-night/80 p-4 backdrop-blur-sm sm:items-center"
>
	<div
		role="dialog"
		aria-modal="true"
		aria-labelledby="researcher-gate-title"
		aria-describedby="researcher-gate-intro"
		class="w-full max-w-lg rounded-3xl bg-white p-6 shadow-raised sm:p-8"
	>
		<div class="flex items-start justify-between gap-4">
			<h2 id="researcher-gate-title" class="text-2xl sm:text-3xl">
				{t('Verificación de investigador', 'Researcher verification')}
			</h2>
			<LanguageSwitcher />
		</div>
		<p id="researcher-gate-intro" class="mt-4 text-stone-700">
			{t(
				`${tradeName} vende péptidos de investigación exclusivamente a investigadores y laboratorios calificados, para uso in vitro y de laboratorio. Confirme antes de continuar.`,
				`${tradeName} sells research peptides exclusively to qualified researchers and laboratories for in vitro and laboratory use. Please confirm before continuing.`
			)}
		</p>

		<form method="post" action="/verificacion-investigador" class="mt-6 flex flex-col gap-4">
			<input type="hidden" name="redirectTo" value={page.url.pathname + page.url.search} />
			<label class="flex cursor-pointer items-start gap-3 text-sm text-stone-800">
				<input
					type="checkbox"
					name="age"
					required
					bind:checked={age}
					class="mt-0.5 size-5 shrink-0 rounded border-stone-400"
				/>
				{t('Tengo al menos 21 años de edad.', 'I am at least 21 years of age.')}
			</label>
			<label class="flex cursor-pointer items-start gap-3 text-sm text-stone-800">
				<input
					type="checkbox"
					name="researcher"
					required
					bind:checked={researcher}
					class="mt-0.5 size-5 shrink-0 rounded border-stone-400"
				/>
				{t(
					'Confirmo que soy un investigador calificado y que compro solo para investigación in vitro / de laboratorio, no para uso humano ni veterinario.',
					'I confirm I am a qualified researcher purchasing for in vitro / laboratory research only — not for human or veterinary use.'
				)}
			</label>

			<p class="text-xs leading-relaxed text-stone-500">
				{t(
					'Al continuar, usted afirma que las declaraciones anteriores son verdaderas. Los productos no son para uso humano ni veterinario, ni para procedimientos de diagnóstico, y no han sido evaluados por la Administración de Alimentos y Medicamentos de EE. UU. (FDA).',
					'By proceeding you affirm the statements above are true. Products are not for human or veterinary use, not for use in diagnostic procedures, and have not been evaluated by the U.S. Food and Drug Administration.'
				)}
				<button
					type="button"
					class="font-medium text-stone-800 underline underline-offset-2"
					aria-expanded={showNotice}
					aria-controls="researcher-gate-notice"
					onclick={() => (showNotice = !showNotice)}
					>{t('Aviso completo.', 'Full disclaimer.')}</button
				>
			</p>
			{#if showNotice}
				<p
					id="researcher-gate-notice"
					class="max-h-40 overflow-y-auto rounded-xl bg-sunken px-4 py-3 text-xs whitespace-pre-line text-stone-700"
				>
					{notice}
				</p>
			{/if}

			<Button type="submit" size="lg" class="w-full" disabled={!(age && researcher)}>
				{t('Continuar', 'Continue')}
			</Button>
		</form>
	</div>
</div>
