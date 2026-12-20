<script lang="ts">
	import { intlLocale, t } from '#lib/i18n.ts';
	import { syringeTicks, type SyringeSize } from '#lib/reconstitution.ts';

	let {
		size,
		volumeMl,
		svgClass = 'h-96 sm:h-[28rem]'
	}: { size: SyringeSize; volumeMl: number; svgClass?: string } = $props();

	// Jeringa vertical en unidades del viewBox (236 × 720). La aguja apunta hacia
	// abajo y el cero de la escala está junto a ella; el émbolo sube al llenarse,
	// por eso el dibujo reserva arriba el largo del cilindro.
	const LEFT = 90;
	const RIGHT = 162;
	const MID = (LEFT + RIGHT) / 2;
	const TOP = 336;
	const BOTTOM = 636;
	const LENGTH = BOTTOM - TOP;
	const INNER = RIGHT - LEFT - 6;

	const ticks = $derived(syringeTicks(size));
	const ratio = $derived(Math.min(Math.max(volumeMl / size, 0), 1));
	const overflow = $derived(volumeMl > size + 1e-9);
	const shift = $derived(-ratio * LENGTH);
	const yFor = (ml: number) => BOTTOM - (ml / size) * LENGTH;
	const label = (ml: number) =>
		new Intl.NumberFormat(intlLocale(), { maximumFractionDigits: 2 }).format(ml);
	const motion = 'motion-safe:transition-transform motion-safe:duration-500 motion-safe:ease-out';
</script>

<figure class="flex flex-col items-center gap-2">
	<svg
		viewBox="0 0 236 720"
		class="w-auto {svgClass}"
		role="img"
		aria-label={t(
			`Jeringa de ${label(size)} mL llena con ${label(Math.min(volumeMl, size))} mL`,
			`${label(size)} mL syringe filled with ${label(Math.min(volumeMl, size))} mL`
		)}
	>
		<!-- Émbolo (apoyo del pulgar, varilla y tope de goma): sube con el llenado. -->
		<g class={motion} style="transform: translateY({shift}px)">
			<rect
				x={MID - 7}
				y={TOP - 20}
				width="14"
				height={LENGTH + 20}
				rx="2"
				class="fill-stone-300"
			/>
			<rect x={MID - 44} y={TOP - 32} width="88" height="12" rx="4" class="fill-stone-400" />
			<rect x={LEFT + 3} y={BOTTOM - 14} width={INNER} height="14" rx="3" class="fill-stone-800" />
		</g>

		<!-- Líquido: crece desde la aguja hacia arriba. -->
		<rect
			x={LEFT + 3}
			y={TOP}
			width={INNER}
			height={LENGTH}
			class="fill-accent-300/70 {motion}"
			style="transform-origin: 0 {BOTTOM}px; transform: scaleY({ratio})"
		/>

		<!-- Cilindro, aletas, cono y aguja. -->
		<rect
			x={LEFT}
			y={TOP}
			width={RIGHT - LEFT}
			height={LENGTH}
			rx="6"
			class="fill-white/30 stroke-stone-500"
			stroke-width="2"
		/>
		<rect
			x={LEFT - 16}
			y={TOP - 10}
			width={RIGHT - LEFT + 32}
			height="10"
			rx="3"
			class="fill-stone-500"
		/>
		<path
			d="M{LEFT + 16} {BOTTOM} L{MID - 6} {BOTTOM + 26} L{MID + 6} {BOTTOM + 26} L{RIGHT -
				16} {BOTTOM} Z"
			class="fill-stone-200 stroke-stone-500"
			stroke-width="2"
		/>
		<line x1={MID} y1={BOTTOM + 26} x2={MID} y2="716" class="stroke-stone-500" stroke-width="2" />

		<!-- Graduación en mL, a la derecha del cilindro. -->
		{#each ticks as tick (tick.ml)}
			<line
				x1={RIGHT}
				x2={RIGHT - (tick.major ? 26 : 13)}
				y1={yFor(tick.ml)}
				y2={yFor(tick.ml)}
				class="stroke-stone-700"
				stroke-width={tick.major ? 1.8 : 0.9}
			/>
			{#if tick.major}
				<text
					x={RIGHT + 22}
					y={yFor(tick.ml)}
					dominant-baseline="middle"
					class="fill-stone-600 text-[22px] tabular-nums">{label(tick.ml)}</text
				>
			{/if}
		{/each}

		<!-- Nivel exacto, a la izquierda. -->
		{#if ratio > 0}
			<g class={motion} style="transform: translateY({shift}px)">
				<line
					x1={LEFT - 10}
					x2={RIGHT}
					y1={BOTTOM}
					y2={BOTTOM}
					class="stroke-accent-700"
					stroke-width="2.5"
					stroke-dasharray="5 4"
				/>
				<text
					x={LEFT - 14}
					y={BOTTOM}
					text-anchor="end"
					dominant-baseline="middle"
					class="fill-accent-800 text-[22px] font-semibold tabular-nums"
					>{label(Math.min(volumeMl, size))}</text
				>
			</g>
		{/if}
	</svg>
	<figcaption class="text-center text-xs text-stone-500">
		{label(size)} mL · {t('escala en mL', 'mL scale')}
		{#if overflow}
			<span class="block max-w-[10rem] font-semibold text-red-700">
				{t('Supera la capacidad de esta jeringa.', 'Exceeds this syringe capacity.')}
			</span>
		{/if}
	</figcaption>
</figure>
