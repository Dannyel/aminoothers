<script lang="ts">
	import { t } from '#lib/i18n.ts';
	import { resolve } from '$app/paths';
	import ProductCard from '#lib/components/store/ProductCard.svelte';
	import SyringeGauge from '#lib/components/store/SyringeGauge.svelte';
	import Icon, { type IconName } from '#lib/components/ui/Icon.svelte';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
	const catalogPath = resolve('productos');
	const categories = $derived(data.categories.filter((c) => c.productCount > 0).slice(0, 6));
	// Columnas según la cantidad, para que la última fila no quede con una tarjeta sola.
	const categoryCols = $derived(
		categories.length === 4
			? 'lg:grid-cols-4'
			: categories.length >= 3
				? 'lg:grid-cols-3'
				: 'lg:grid-cols-2'
	);

	const benefits: ReadonlyArray<{ icon: IconName; title: string; text: string }> = $derived([
		{
			icon: 'truck',
			title: t('Entrega a domicilio', 'Home delivery'),
			text: t(
				'Le compartimos la guía para que siga su pedido.',
				'We share the tracking number so you can follow your order.'
			)
		},
		{
			icon: 'banknote',
			title: t('Pago contra entrega', 'Cash on delivery'),
			text: t(
				'Pague en efectivo cuando reciba su pedido.',
				'Pay in cash when you receive your order.'
			)
		},
		{
			icon: 'refresh',
			title: t('Transferencia bancaria', 'Bank transfer'),
			text: t('Reservamos sus productos mientras paga.', 'We hold your items while you pay.')
		},
		{
			icon: 'lock',
			title: t('Compra protegida', 'Secure checkout'),
			text: t(
				'Precios confirmados antes de pagar y datos cifrados.',
				'Prices confirmed before you pay, and encrypted data.'
			)
		}
	]);
</script>

<!-- Los enlaces a categorías se arman sobre catalogPath, resuelto con resolve(). -->
<!-- eslint-disable svelte/no-navigation-without-resolve -->

<svelte:head>
	<title>{data.info.tradeName} · {t('Péptidos de investigación', 'Research peptides')}</title>
	<meta
		name="description"
		content={t(
			`Péptidos de investigación en ${data.info.tradeName}. Entrega a domicilio y pago por transferencia o en efectivo al recibir.`,
			`Research peptides at ${data.info.tradeName}. Home delivery and payment by bank transfer or cash on delivery.`
		)}
	/>
</svelte:head>

<!-- Hero: video ambiental de fondo (design/hero-video, HyperFrames) con el vial de la marca. -->
<section class="relative isolate overflow-hidden bg-night text-white">
	<video
		class="absolute inset-0 -z-10 size-full object-cover motion-reduce:hidden"
		autoplay
		muted
		loop
		playsinline
		preload="metadata"
		poster="/brand/hero-poster.webp"
		aria-hidden="true"
	>
		<source src="/brand/hero.webm" type="video/webm" />
		<source src="/brand/hero.mp4" type="video/mp4" />
	</video>
	<img
		src="/brand/hero-poster.webp"
		alt=""
		class="absolute inset-0 -z-10 hidden size-full object-cover motion-reduce:block"
	/>
	<div
		class="absolute inset-0 -z-10 bg-night/65 lg:bg-transparent lg:bg-linear-to-r lg:from-night/85 lg:via-night/40 lg:to-transparent"
		aria-hidden="true"
	></div>

	<div
		class="mx-auto grid max-w-7xl items-center gap-6 px-4 pt-14 pb-12 sm:px-6 sm:pt-20 lg:grid-cols-[1.1fr_0.9fr] lg:gap-10 lg:pt-24 lg:pb-20"
	>
		<div class="animate-fade-up">
			<p class="spec text-ice-200!">Research grade · Lyophilized</p>
			<h1
				class="mt-5 text-[2.6rem] leading-[1.02] font-normal tracking-[-0.035em] text-white sm:text-6xl lg:text-[4.5rem]"
			>
				{t('Péptidos de investigación,', 'Research peptides,')}
				<span class="text-ice-200/80"
					>{t('con precisión de laboratorio.', 'with laboratory precision.')}</span
				>
			</h1>
			<p class="mt-6 max-w-md text-base text-stone-300 sm:text-lg">
				{t(
					'Un catálogo enfocado en péptidos. Fichas claras, entrega a domicilio y pago por transferencia o en efectivo al recibir.',
					'A catalog focused on peptides. Clear product sheets, home delivery and payment by bank transfer or cash on delivery.'
				)}
			</p>
			<div class="mt-9 flex flex-wrap gap-3">
				<a href={catalogPath} class="btn btn-light min-h-12 px-7"
					>{t('Ver catálogo', 'View catalog')} <Icon name="arrowRight" class="size-4" /></a
				>
				{#if data.offers.length > 0}
					<a href="#ofertas" class="btn btn-ghost-light min-h-12 px-7"
						>{t('Ver ofertas', 'View offers')}</a
					>
				{:else}
					<a href={resolve('categorias')} class="btn btn-ghost-light min-h-12 px-7"
						>{t('Categorías', 'Categories')}</a
					>
				{/if}
			</div>
			{#if data.total > 0}
				<dl class="mt-12 flex gap-10 border-t border-white/15 pt-6">
					<div>
						<dt class="spec text-stone-400!">{t('Productos', 'Products')}</dt>
						<dd class="mt-1 font-display text-3xl font-light tabular-nums">{data.total}</dd>
					</div>
					{#if categories.length > 0}
						<div>
							<dt class="spec text-stone-400!">{t('Líneas', 'Lines')}</dt>
							<dd class="mt-1 font-display text-3xl font-light tabular-nums">
								{categories.length}
							</dd>
						</div>
					{/if}
				</dl>
			{/if}
		</div>

		<div class="relative mx-auto w-full max-w-xs sm:max-w-sm lg:max-w-md" aria-hidden="true">
			<div class="absolute inset-x-6 top-1/4 bottom-6 rounded-full bg-ice-400/25 blur-3xl"></div>
			<!-- Vial y atomizador nasal (VectorCraft: design/artwork/v3); el destello recorre el vidrio. -->
			<div class="glass-sheen animate-float" style="--sheen-mask: url('/brand/vial-cutout.webp')">
				<img
					src="/brand/vial-cutout.webp"
					alt=""
					width="1000"
					height="1000"
					class="relative w-full drop-shadow-[0_40px_40px_rgb(0_0_0/0.45)]"
					fetchpriority="high"
				/>
			</div>
		</div>
	</div>
</section>

<!-- Beneficios -->
<section
	aria-label={t('Beneficios de comprar en línea', 'Benefits of shopping online')}
	class="border-y border-stone-200 bg-white"
>
	<ul
		class="mx-auto grid max-w-7xl grid-cols-1 divide-y divide-stone-200 px-4 sm:grid-cols-2 sm:divide-y-0 sm:px-6 lg:grid-cols-4 lg:divide-x"
	>
		{#each benefits as item (item.title)}
			<li class="flex gap-4 py-6 lg:px-6 lg:first:pl-0">
				<Icon name={item.icon} class="mt-0.5 size-5 text-stone-900" strokeWidth={1.5} />
				<div>
					<p class="font-medium text-stone-950">{item.title}</p>
					<p class="mt-0.5 text-sm text-stone-500">{item.text}</p>
				</div>
			</li>
		{/each}
	</ul>
</section>

<div class="mx-auto flex max-w-7xl flex-col gap-24 px-4 pt-20 sm:px-6">
	{#if categories.length > 0}
		<section aria-labelledby="home-categories">
			<div class="mb-8 flex items-end justify-between gap-4">
				<div>
					<p class="eyebrow">Explore</p>
					<h2 id="home-categories" class="mt-2 text-3xl sm:text-4xl">
						{t('Comprar por categoría', 'Shop by category')}
					</h2>
				</div>
				<a href={resolve('categorias')} class="link hidden text-sm sm:inline"
					>{t('Ver todas', 'View all')}</a
				>
			</div>
			<ul class="grid grid-cols-2 gap-3 sm:gap-4 {categoryCols}">
				{#each categories as category, i (category.id)}
					<li>
						<a
							href="{catalogPath}?categoria={category.slug}"
							class="group relative flex h-full min-h-36 flex-col justify-between overflow-hidden rounded-2xl p-5 transition-colors duration-300 sm:min-h-48 sm:p-7 {i ===
							0
								? 'bg-stone-900 text-white hover:bg-stone-800'
								: 'bg-sunken text-stone-950 hover:bg-stone-200/70'}"
						>
							{#if category.imageFileId}
								<img
									src="/media/{category.imageFileId}"
									alt=""
									loading="lazy"
									class="absolute right-4 bottom-4 hidden size-20 object-contain opacity-90 transition-transform duration-500 ease-out-soft group-hover:scale-105 sm:block sm:size-28 {i ===
									0
										? ''
										: 'mix-blend-multiply'}"
								/>
							{/if}
							<span
								class="relative font-display text-xl font-medium tracking-tight sm:text-2xl {i === 0
									? 'text-white'
									: ''}">{category.name}</span
							>
							<span
								class="relative mt-6 flex items-center gap-2 text-sm {i === 0
									? 'text-stone-300'
									: 'text-stone-500'}"
							>
								{category.productCount}
								{category.productCount === 1
									? t('producto', 'product')
									: t('productos', 'products')}
								<Icon
									name="arrowRight"
									class="size-4 transition-transform duration-300 group-hover:translate-x-1"
								/>
							</span>
						</a>
					</li>
				{/each}
			</ul>
		</section>
	{/if}

	<section aria-labelledby="home-latest">
		<div class="mb-8 flex items-end justify-between gap-4">
			<div>
				<p class="eyebrow">{t('Recién llegados', 'Just arrived')}</p>
				<h2 id="home-latest" class="mt-2 text-3xl sm:text-4xl">{t('Novedades', "What's new")}</h2>
			</div>
			<a href="{catalogPath}?orden=newest" class="link text-sm">{t('Ver todo', 'View all')}</a>
		</div>
		{#if data.latest.length === 0}
			<p class="rounded-2xl bg-sunken px-6 py-16 text-center text-stone-600">
				{t('El catálogo estará disponible próximamente.', 'The catalog will be available soon.')}
			</p>
		{:else}
			<ul class="grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 lg:grid-cols-4">
				{#each data.latest as product, i (product.id)}
					<li><ProductCard {product} eager={i < 4} /></li>
				{/each}
			</ul>
		{/if}
	</section>

	<!-- Herramienta: acceso a la calculadora de reconstitución. -->
	<section
		aria-labelledby="home-calculator"
		class="grid items-center gap-10 rounded-panel bg-sunken p-8 sm:p-12 lg:grid-cols-[1.3fr_1fr] lg:p-16"
	>
		<div class="flex flex-col gap-6">
			<div>
				<p class="eyebrow">{t('Herramientas de laboratorio', 'Lab tools')}</p>
				<h2 id="home-calculator" class="mt-2 text-3xl sm:text-4xl">
					{t('Calculadora de reconstitución', 'Reconstitution calculator')}
				</h2>
			</div>
			<p class="max-w-xl text-stone-600">
				{t(
					'Elija el péptido, la cantidad del vial y el solvente: la calculadora muestra la concentración y dibuja la jeringa con el volumen exacto a extraer para cada alícuota.',
					'Choose the peptide, vial amount and solvent: the calculator shows the concentration and draws the syringe with the exact volume to draw for each aliquot.'
				)}
			</p>
			<ol class="flex flex-wrap items-center gap-2 text-sm font-medium text-stone-700">
				{#each [t('mg del vial', 'Vial mg'), t('mL de solvente', 'Solvent mL'), t('Volumen a extraer', 'Volume to draw')] as stepLabel, i (stepLabel)}
					<li class="flex items-center gap-2">
						{#if i > 0}<Icon name="chevronRight" class="size-4 text-stone-400" />{/if}
						<span class="rounded-full border border-stone-300 bg-white px-4 py-2">{stepLabel}</span>
					</li>
				{/each}
			</ol>
			<a href={resolve('herramientas/reconstitucion')} class="btn btn-primary self-start">
				{t('Abrir la calculadora', 'Open the calculator')}
				<Icon name="arrowRight" class="size-4" />
			</a>
		</div>
		<a
			href={resolve('herramientas/reconstitucion')}
			class="group mx-auto flex items-center gap-6 rounded-3xl bg-white p-6 shadow-card transition-shadow duration-200 hover:shadow-raised"
			aria-label={t('Abrir la calculadora de reconstitución', 'Open the reconstitution calculator')}
		>
			<SyringeGauge size={0.3} volumeMl={0.1} svgClass="h-64" />
			<dl class="flex flex-col gap-4 text-sm">
				<div>
					<dt class="text-stone-500">{t('Ejemplo', 'Example')}</dt>
					<dd class="font-medium text-stone-900">5 mg + 2 mL</dd>
				</div>
				<div>
					<dt class="text-stone-500">{t('Concentración', 'Concentration')}</dt>
					<dd class="font-display text-2xl text-stone-950 tabular-nums">2.5 mg/mL</dd>
				</div>
				<div>
					<dt class="text-stone-500">250 µg</dt>
					<dd class="font-display text-2xl text-accent-800 tabular-nums">0.1 mL</dd>
				</div>
			</dl>
		</a>
	</section>

	<!-- Calidad: acceso a la verificación de lotes y sus certificados de análisis. -->
	<section
		aria-labelledby="home-verify"
		class="grid items-center gap-10 rounded-panel border border-stone-200 bg-white p-8 sm:p-12 lg:grid-cols-[1.3fr_1fr] lg:p-16"
	>
		<div class="flex flex-col gap-6">
			<div>
				<p class="eyebrow">{t('Calidad y transparencia', 'Quality and transparency')}</p>
				<h2 id="home-verify" class="mt-2 text-3xl sm:text-4xl">
					{t('Verifique su lote', 'Verify your lot')}
				</h2>
			</div>
			<p class="max-w-xl text-stone-600">
				{t(
					'Escriba el número de lote impreso en la etiqueta del vial: le mostramos si es auténtico, sus fechas de fabricación y vencimiento, y su certificado de análisis con la pureza medida.',
					'Enter the lot number printed on the vial label: we show whether it is authentic, its manufacturing and expiration dates, and its certificate of analysis with the measured purity.'
				)}
			</p>
			<form
				method="get"
				action={resolve('verificar-lote')}
				class="flex max-w-xl flex-col gap-3 sm:flex-row"
			>
				<label for="home-lot" class="sr-only">{t('Número de lote', 'Lot number')}</label>
				<input
					id="home-lot"
					name="lote"
					required
					maxlength="50"
					pattern="[A-Za-z0-9./_\-]+"
					autocomplete="off"
					autocapitalize="characters"
					spellcheck="false"
					placeholder={t('Número de lote, p. ej. AO-2412-01', 'Lot number, e.g. AO-2412-01')}
					class="flex-1 rounded-full border-stone-300 px-5 py-3 font-mono text-sm uppercase shadow-sm placeholder:font-sans placeholder:normal-case focus:border-brand-600 focus:ring-brand-600"
				/>
				<button type="submit" class="btn btn-primary">
					<Icon name="search" class="size-4" />
					{t('Verificar lote', 'Verify lot')}
				</button>
			</form>
		</div>
		<div class="flex flex-col gap-3">
			<p class="text-sm font-medium text-stone-500">{t('Lo que verá', 'What you will see')}</p>
			<ul class="flex flex-col gap-3 text-sm">
				<li
					class="flex items-start gap-3 rounded-2xl bg-emerald-50 px-4 py-3 text-emerald-900 ring-1 ring-emerald-200 ring-inset"
				>
					<Icon name="checkCircle" class="mt-0.5 size-4.5 shrink-0" />
					<span
						><b class="font-semibold">{t('Auténtico y vigente', 'Authentic and current')}</b> · {t(
							'distribuido por nuestra tienda',
							'distributed by our store'
						)}</span
					>
				</li>
				<li
					class="flex items-start gap-3 rounded-2xl bg-amber-50 px-4 py-3 text-amber-900 ring-1 ring-amber-200 ring-inset"
				>
					<Icon name="clock" class="mt-0.5 size-4.5 shrink-0" />
					<span
						><b class="font-semibold">{t('Vencido', 'Expired')}</b> · {t(
							'superó su fecha de vencimiento',
							'past its expiration date'
						)}</span
					>
				</li>
				<li
					class="flex items-start gap-3 rounded-2xl bg-red-50 px-4 py-3 text-red-900 ring-1 ring-red-200 ring-inset"
				>
					<Icon name="alertCircle" class="mt-0.5 size-4.5 shrink-0" />
					<span
						><b class="font-semibold">{t('Retirado', 'Recalled')}</b> · {t(
							'no lo utilice',
							'do not use it'
						)}</span
					>
				</li>
				<li class="flex items-start gap-3 rounded-2xl bg-sunken px-4 py-3 text-stone-700">
					<Icon name="package" class="mt-0.5 size-4.5 shrink-0" />
					<span
						><b class="font-semibold">{t('Certificado de análisis', 'Certificate of analysis')}</b>
						· {t('PDF con laboratorio y pureza', 'PDF with laboratory and purity')}</span
					>
				</li>
			</ul>
		</div>
	</section>

	<!-- Banda editorial: viales y atomizadores nasales (VectorCraft) y lo que ofrece la tienda. -->
	<section
		aria-labelledby="home-story"
		class="grid overflow-hidden rounded-panel bg-night text-white lg:grid-cols-2"
	>
		<img
			src="/brand/vials-trio.webp"
			alt={t(
				'Tres viales de péptidos liofilizados y dos atomizadores nasales sobre fondo azul tinta',
				'Three vials of lyophilized peptides and two nasal sprays on an ink-blue background'
			)}
			loading="lazy"
			width="2400"
			height="1500"
			class="aspect-[16/10] size-full self-center mask-radial-from-55% mask-radial-to-80% object-contain"
		/>
		<div class="flex flex-col justify-center gap-8 p-8 sm:p-12 lg:p-16">
			<div>
				<p class="spec text-ice-200!">{t('Cómo trabajamos', 'How we work')}</p>
				<h2 id="home-story" class="mt-3 text-3xl text-white sm:text-4xl">
					{t('Claridad en cada vial.', 'Clarity in every vial.')}
				</h2>
			</div>
			<ul class="flex flex-col gap-5 text-stone-300">
				<li class="flex gap-4">
					<span class="spec mt-1 text-accent-300!">01</span>
					<p>
						{t(
							'Cada ficha muestra presentación, concentración y disponibilidad actualizada.',
							'Every product sheet shows presentation, strength and up-to-date availability.'
						)}
					</p>
				</li>
				<li class="flex gap-4">
					<span class="spec mt-1 text-accent-300!">02</span>
					<p>
						{t(
							'El precio se confirma antes de pagar, sin cargos sorpresa.',
							'The price is confirmed before you pay, with no surprise fees.'
						)}
					</p>
				</li>
				<li class="flex gap-4">
					<span class="spec mt-1 text-accent-300!">03</span>
					<p>
						{t(
							'Entrega a domicilio con número de guía para seguir su pedido.',
							'Home delivery with a tracking number to follow your order.'
						)}
					</p>
				</li>
			</ul>
			<a href={catalogPath} class="btn btn-light self-start">
				{t('Explorar el catálogo', 'Explore the catalog')}
				<Icon name="arrowRight" class="size-4" />
			</a>
		</div>
	</section>

	{#if data.offers.length > 0}
		<section
			id="ofertas"
			aria-labelledby="home-offers"
			class="-mx-4 scroll-mt-32 bg-white px-4 py-16 sm:-mx-6 sm:rounded-3xl sm:px-10 sm:py-14"
		>
			<div class="mb-8 flex items-end justify-between gap-4">
				<div>
					<p class="eyebrow flex items-center gap-2 text-accent-700!">
						<Icon name="tag" class="size-3.5" />
						{t('Por tiempo limitado', 'Limited time')}
					</p>
					<h2 id="home-offers" class="mt-2 text-3xl sm:text-4xl">{t('Ofertas', 'Offers')}</h2>
				</div>
			</div>
			<ul class="grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 lg:grid-cols-4">
				{#each data.offers as product (product.id)}
					<li><ProductCard {product} /></li>
				{/each}
			</ul>
		</section>
	{/if}
</div>
