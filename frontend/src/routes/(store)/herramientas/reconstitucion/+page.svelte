<script lang="ts">
	import { intlLocale, t } from '#lib/i18n.ts';
	import { page } from '$app/state';
	import { untrack } from 'svelte';
	import SyringeGauge from '#lib/components/store/SyringeGauge.svelte';
	import Icon from '#lib/components/ui/Icon.svelte';
	import {
		calculateReconstitution,
		LIMITS,
		parseDecimal,
		pickSyringe,
		SYRINGE_SIZES,
		type AmountUnit,
		type ReconstitutionField,
		type SyringeSize
	} from '#lib/reconstitution.ts';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	const VIAL_PRESETS = ['2', '5', '10', '15', '20'];
	const SOLVENT_PRESETS = ['0.5', '1', '2', '3', '5'];
	const AMOUNT_PRESETS: { value: string; unit: AmountUnit; label: string }[] = [
		{ value: '100', unit: 'ug', label: '100 µg' },
		{ value: '250', unit: 'ug', label: '250 µg' },
		{ value: '500', unit: 'ug', label: '500 µg' },
		{ value: '1', unit: 'mg', label: '1 mg' },
		{ value: '2', unit: 'mg', label: '2 mg' },
		{ value: '5', unit: 'mg', label: '5 mg' }
	];

	// La ficha del producto enlaza con ?producto=<slug> (o ?mg=<mg>) para precargar el vial.
	// Solo el valor inicial: el formulario es independiente de cambios posteriores.
	const linked = untrack(() =>
		data.peptides.find((p) => p.slug === page.url.searchParams.get('producto'))
	);
	const linkedMg = linked?.vialMg ?? parseDecimal(page.url.searchParams.get('mg'));

	let peptideSlug = $state(linked?.slug ?? '');
	let vialMg = $state(linkedMg !== null && linkedMg <= LIMITS.vialMg ? String(linkedMg) : '5');
	let solventMl = $state('2');
	let amount = $state('250');
	let amountUnit = $state<AmountUnit>('ug');
	let syringeChoice = $state<'auto' | SyringeSize>('auto');

	const peptide = $derived(data.peptides.find((p) => p.slug === peptideSlug) ?? null);

	function selectPeptide(slug: string) {
		peptideSlug = slug;
		const mg = data.peptides.find((p) => p.slug === slug)?.vialMg;
		if (mg && mg <= LIMITS.vialMg) vialMg = String(mg);
	}

	const result = $derived(
		calculateReconstitution({
			vialMg: parseDecimal(vialMg),
			solventMl: parseDecimal(solventMl),
			amount: amount.trim() === '' ? null : parseDecimal(amount),
			amountUnit
		})
	);
	const aliquot = $derived(result.ok ? result.aliquot : null);
	const syringeSize = $derived<SyringeSize>(
		syringeChoice === 'auto' ? ((aliquot && pickSyringe(aliquot.volumeMl)) ?? 1) : syringeChoice
	);

	/** Solo se marca un campo con error si el usuario ya escribió algo en él. */
	const raw: Record<ReconstitutionField, () => string> = {
		vialMg: () => vialMg,
		solventMl: () => solventMl,
		amount: () => amount
	};
	const fieldErrors = $derived(
		new Set(result.ok ? [] : result.errors.filter((field) => raw[field]().trim() !== ''))
	);

	const ERROR_TEXT: Record<ReconstitutionField, () => string> = {
		vialMg: () =>
			t(
				`Ingrese un valor mayor que 0 y hasta ${LIMITS.vialMg} mg.`,
				`Enter a value greater than 0 and up to ${LIMITS.vialMg} mg.`
			),
		solventMl: () =>
			t(
				`Ingrese un valor mayor que 0 y hasta ${LIMITS.solventMl} mL.`,
				`Enter a value greater than 0 and up to ${LIMITS.solventMl} mL.`
			),
		amount: () =>
			t(
				'La cantidad debe ser mayor que 0 y no superar el contenido del vial.',
				'The amount must be greater than 0 and no more than the vial contents.'
			)
	};

	function format(value: number, maxDigits = 3): string {
		return new Intl.NumberFormat(intlLocale(), { maximumFractionDigits: maxDigits }).format(value);
	}

	const same = (a: string, b: string) =>
		parseDecimal(a) !== null && parseDecimal(a) === parseDecimal(b);

	const chip =
		'rounded-full border px-4 py-2 text-sm font-medium tabular-nums transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600';
	const chipOn = 'border-stone-900 bg-stone-900 text-white';
	const chipOff = 'border-stone-300 bg-white text-stone-700 hover:border-stone-500';
	const input =
		'w-full rounded-full border-stone-300 px-4 text-sm tabular-nums shadow-sm focus:border-brand-600 focus:ring-brand-600 aria-invalid:border-red-600';
</script>

<svelte:head>
	<title
		>{t('Calculadora de reconstitución', 'Reconstitution calculator')} · {data.info
			.tradeName}</title
	>
	<meta
		name="description"
		content={t(
			'Calcule la concentración de un péptido liofilizado reconstituido y el volumen por alícuota para uso en laboratorio.',
			'Calculate the concentration of a reconstituted lyophilized peptide and the volume per aliquot for laboratory use.'
		)}
	/>
</svelte:head>

{#snippet step(number: number, title: string, hint?: string)}
	<div class="flex items-baseline gap-3">
		<span
			class="flex size-7 shrink-0 items-center justify-center rounded-full bg-stone-900 text-xs font-semibold text-white"
			aria-hidden="true">{number}</span
		>
		<div>
			<h2 class="font-display text-lg font-medium text-stone-950">{title}</h2>
			{#if hint}<p class="text-xs text-stone-500">{hint}</p>{/if}
		</div>
	</div>
{/snippet}

{#snippet fieldError(field: ReconstitutionField)}
	{#if fieldErrors.has(field)}
		<p id="{field}-error" class="text-xs text-red-700" role="alert">{ERROR_TEXT[field]()}</p>
	{/if}
{/snippet}

<div class="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-14">
	<header class="mb-10 max-w-2xl">
		<p class="eyebrow">{t('Herramientas de laboratorio', 'Lab tools')}</p>
		<h1 class="mt-2 text-4xl sm:text-5xl">
			{t('Calculadora de reconstitución', 'Reconstitution calculator')}
		</h1>
		<p class="mt-4 text-stone-600">
			{t(
				'Elija el péptido, la cantidad del vial, el solvente y la cantidad que necesita por alícuota. La jeringa muestra el volumen a extraer.',
				'Choose the peptide, vial amount, solvent and the amount you need per aliquot. The syringe shows the volume to draw.'
			)}
		</p>
	</header>

	<div class="grid items-start gap-8 lg:grid-cols-[1.1fr_1fr]">
		<form
			class="flex flex-col gap-8 rounded-panel bg-sunken p-6 sm:p-8"
			onsubmit={(e) => e.preventDefault()}
		>
			<!-- 1. Péptido -->
			<section class="flex flex-col gap-4">
				{@render step(
					1,
					t('Péptido', 'Peptide'),
					t(
						'Opcional: carga los mg del vial del catálogo.',
						'Optional: loads the vial mg from the catalog.'
					)
				)}
				<select
					aria-label={t('Péptido', 'Peptide')}
					class="w-full rounded-full border-stone-300 px-4 text-sm shadow-sm focus:border-brand-600 focus:ring-brand-600"
					value={peptideSlug}
					onchange={(e) => selectPeptide(e.currentTarget.value)}
				>
					<option value="">{t('Otro / personalizado', 'Other / custom')}</option>
					{#each data.peptides as option (option.slug)}
						<option value={option.slug}>
							{option.name}{option.concentration ? ` · ${option.concentration}` : ''}
						</option>
					{/each}
				</select>
				{#if data.catalogError}
					<p class="text-xs text-stone-500">
						{t(
							'No se pudo cargar el catálogo; ingrese los mg del vial a mano.',
							'The catalog could not be loaded; enter the vial mg manually.'
						)}
					</p>
				{:else if peptide && peptide.vialMg === null}
					<p class="text-xs text-stone-500">
						{t(
							'Este producto no indica los mg por vial; ingréselos a mano.',
							'This product does not state the mg per vial; enter them manually.'
						)}
					</p>
				{/if}
			</section>

			<!-- 2. Cantidad del vial -->
			<section class="flex flex-col gap-4">
				{@render step(2, t('Cantidad de péptido en el vial', 'Peptide amount in the vial'), 'mg')}
				<div
					class="flex flex-wrap gap-2"
					role="group"
					aria-label={t('Cantidades comunes', 'Common amounts')}
				>
					{#each VIAL_PRESETS as preset (preset)}
						<button
							type="button"
							class="{chip} {same(vialMg, preset) ? chipOn : chipOff}"
							aria-pressed={same(vialMg, preset)}
							onclick={() => (vialMg = preset)}>{preset} mg</button
						>
					{/each}
				</div>
				<label class="flex flex-col gap-1.5 text-sm font-semibold text-stone-700">
					{t('Otra cantidad (mg)', 'Other amount (mg)')}
					<input
						class={input}
						inputmode="decimal"
						autocomplete="off"
						bind:value={vialMg}
						aria-invalid={fieldErrors.has('vialMg')}
						aria-describedby={fieldErrors.has('vialMg') ? 'vialMg-error' : undefined}
					/>
				</label>
				{@render fieldError('vialMg')}
			</section>

			<!-- 3. Solvente -->
			<section class="flex flex-col gap-4">
				{@render step(
					3,
					t('Solvente a agregar', 'Solvent to add'),
					t(
						'mL de agua bacteriostática u otro solvente.',
						'mL of bacteriostatic water or other solvent.'
					)
				)}
				<div
					class="flex flex-wrap gap-2"
					role="group"
					aria-label={t('Volúmenes comunes', 'Common volumes')}
				>
					{#each SOLVENT_PRESETS as preset (preset)}
						<button
							type="button"
							class="{chip} {same(solventMl, preset) ? chipOn : chipOff}"
							aria-pressed={same(solventMl, preset)}
							onclick={() => (solventMl = preset)}>{format(Number(preset))} mL</button
						>
					{/each}
				</div>
				<label class="flex flex-col gap-1.5 text-sm font-semibold text-stone-700">
					{t('Otro volumen (mL)', 'Other volume (mL)')}
					<input
						class={input}
						inputmode="decimal"
						autocomplete="off"
						bind:value={solventMl}
						aria-invalid={fieldErrors.has('solventMl')}
						aria-describedby={fieldErrors.has('solventMl') ? 'solventMl-error' : undefined}
					/>
				</label>
				{@render fieldError('solventMl')}
			</section>

			<!-- 4. Cantidad por alícuota -->
			<section class="flex flex-col gap-4">
				{@render step(4, t('Cantidad a medir por alícuota', 'Amount to measure per aliquot'))}
				<div
					class="flex flex-wrap gap-2"
					role="group"
					aria-label={t('Cantidades comunes', 'Common amounts')}
				>
					{#each AMOUNT_PRESETS as preset (preset.label)}
						{@const active = amountUnit === preset.unit && same(amount, preset.value)}
						<button
							type="button"
							class="{chip} {active ? chipOn : chipOff}"
							aria-pressed={active}
							onclick={() => {
								amount = preset.value;
								amountUnit = preset.unit;
							}}>{preset.label}</button
						>
					{/each}
				</div>
				<div class="grid grid-cols-[1fr_6.5rem] items-end gap-3">
					<label class="flex flex-col gap-1.5 text-sm font-semibold text-stone-700">
						{t('Otra cantidad', 'Other amount')}
						<input
							class={input}
							inputmode="decimal"
							autocomplete="off"
							bind:value={amount}
							aria-invalid={fieldErrors.has('amount')}
							aria-describedby={fieldErrors.has('amount') ? 'amount-error' : undefined}
						/>
					</label>
					<label class="flex flex-col gap-1.5 text-sm font-semibold text-stone-700">
						{t('Unidad', 'Unit')}
						<select
							class="w-full rounded-full border-stone-300 px-4 text-sm shadow-sm focus:border-brand-600 focus:ring-brand-600"
							bind:value={amountUnit}
						>
							<option value="ug">µg</option>
							<option value="mg">mg</option>
						</select>
					</label>
				</div>
				{@render fieldError('amount')}
			</section>

			<!-- 5. Jeringa -->
			<section class="flex flex-col gap-4">
				{@render step(5, t('Capacidad de la jeringa', 'Syringe capacity'))}
				<div class="flex flex-wrap gap-2" role="group" aria-label={t('Capacidad', 'Capacity')}>
					<button
						type="button"
						class="{chip} {syringeChoice === 'auto' ? chipOn : chipOff}"
						aria-pressed={syringeChoice === 'auto'}
						onclick={() => (syringeChoice = 'auto')}>{t('Automática', 'Automatic')}</button
					>
					{#each SYRINGE_SIZES as size (size)}
						<button
							type="button"
							class="{chip} {syringeChoice === size ? chipOn : chipOff}"
							aria-pressed={syringeChoice === size}
							onclick={() => (syringeChoice = size)}>{format(size)} mL</button
						>
					{/each}
				</div>
			</section>
		</form>

		<!-- Resultados -->
		<section
			aria-live="polite"
			aria-label={t('Resultado', 'Result')}
			class="flex flex-col gap-6 rounded-panel bg-night p-6 text-white sm:p-8 lg:sticky lg:top-6"
		>
			<div>
				<p class="text-xs font-semibold tracking-[0.18em] text-ice-400 uppercase">
					{t('Resultado', 'Result')}
				</p>
				{#if peptide}
					<p class="mt-1 font-display text-xl">{peptide.name}</p>
				{/if}
			</div>

			{#if result.ok}
				<div class="grid grid-cols-[auto_1fr] items-center gap-6">
					{#if aliquot}
						<div class="rounded-2xl bg-white px-2 py-4">
							<SyringeGauge size={syringeSize} volumeMl={aliquot.volumeMl} />
						</div>
					{:else}
						<p class="max-w-[9rem] rounded-2xl border border-white/15 p-4 text-sm text-ice-200">
							{t(
								'Indique una cantidad por alícuota para ver la jeringa.',
								'Enter an amount per aliquot to see the syringe.'
							)}
						</p>
					{/if}

					<dl class="flex flex-col gap-6">
						{#if aliquot}
							<div>
								<dt class="text-sm text-ice-200">{t('Extraiga', 'Draw')}</dt>
								<dd class="font-display text-5xl font-medium tracking-tight tabular-nums">
									{format(aliquot.volumeMl, 3)} <span class="text-2xl text-ice-200">mL</span>
								</dd>
								<dd class="mt-1 text-ice-200 tabular-nums">= {format(aliquot.volumeUl, 1)} µL</dd>
								{#if aliquot.volumeMl > 1}
									<dd class="mt-3 text-sm text-accent-200">
										{t(
											'El volumen supera 1 mL: use una pipeta o reduzca el solvente.',
											'The volume exceeds 1 mL: use a pipette or reduce the solvent.'
										)}
									</dd>
								{/if}
							</div>
						{/if}
						<div class="border-t border-white/15 pt-5">
							<dt class="text-sm text-ice-200">{t('Concentración', 'Concentration')}</dt>
							<dd class="mt-1 font-display text-2xl tabular-nums">
								{format(result.concentrationMgPerMl, 4)}
								<span class="text-sm text-ice-200">mg/mL</span>
							</dd>
							<dd class="text-xs text-ice-200 tabular-nums">
								{format(result.concentrationUgPerMl, 2)} µg/mL
							</dd>
						</div>
						{#if aliquot}
							<div class="border-t border-white/15 pt-5">
								<dt class="text-sm text-ice-200">{t('Alícuotas por vial', 'Aliquots per vial')}</dt>
								<dd class="mt-1 font-display text-2xl tabular-nums">
									{aliquot.count}
									<span class="text-sm text-ice-200">{t('completas', 'full')}</span>
								</dd>
							</div>
						{/if}
					</dl>
				</div>
			{:else}
				<div class="flex flex-col items-center gap-3 py-10 text-center">
					<Icon name="info" class="size-6 text-ice-400" />
					<p class="max-w-xs text-sm text-ice-200">
						{t(
							'Revise los valores marcados para ver el resultado.',
							'Check the highlighted values to see the result.'
						)}
					</p>
				</div>
			{/if}
		</section>
	</div>

	<section class="mt-12 grid gap-6 text-sm text-stone-600 md:grid-cols-2">
		<div>
			<h2 class="text-xl text-stone-950">{t('Cómo se calcula', 'How it is calculated')}</h2>
			<ul class="mt-3 flex list-disc flex-col gap-1.5 pl-5">
				<li>
					{t(
						'Concentración = mg del vial ÷ mL de solvente.',
						'Concentration = vial mg ÷ solvent mL.'
					)}
				</li>
				<li>
					{t(
						'Volumen por alícuota = cantidad deseada ÷ concentración.',
						'Volume per aliquot = desired amount ÷ concentration.'
					)}
				</li>
				<li>{t('1 mg = 1000 µg · 1 mL = 1000 µL.', '1 mg = 1000 µg · 1 mL = 1000 µL.')}</li>
			</ul>
		</div>
		<div class="flex gap-3 rounded-2xl bg-sunken p-5">
			<Icon name="alert" class="mt-0.5 size-5 shrink-0 text-accent-800" />
			<p>
				{t(
					'Herramienta de apoyo para uso exclusivo en laboratorio e investigación. No constituye una indicación de uso en personas ni en animales. Verifique siempre sus cálculos y siga los procedimientos de su laboratorio.',
					'Support tool for laboratory and research use only. It is not a recommendation for use in humans or animals. Always double-check your calculations and follow your laboratory procedures.'
				)}
			</p>
		</div>
	</section>
</div>
