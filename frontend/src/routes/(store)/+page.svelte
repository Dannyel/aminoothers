<script lang="ts">
	import { resolve } from '$app/paths';
	import ProductCard from '#lib/components/store/ProductCard.svelte';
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

	const benefits: ReadonlyArray<{ icon: IconName; title: string; text: string }> = [
		{
			icon: 'truck',
			title: 'Entrega a domicilio',
			text: 'Le compartimos la guía para que siga su pedido.'
		},
		{
			icon: 'banknote',
			title: 'Pago contra entrega',
			text: 'Pague en efectivo cuando reciba su pedido.'
		},
		{
			icon: 'refresh',
			title: 'Transferencia bancaria',
			text: 'Reservamos sus productos mientras paga.'
		},
		{
			icon: 'lock',
			title: 'Compra protegida',
			text: 'Precios confirmados antes de pagar y datos cifrados.'
		}
	];
</script>

<!-- Los enlaces a categorías se arman sobre catalogPath, resuelto con resolve(). -->
<!-- eslint-disable svelte/no-navigation-without-resolve -->

<svelte:head>
	<title>{data.info.tradeName} · Péptidos de investigación</title>
	<meta
		name="description"
		content="Péptidos de investigación en {data.info
			.tradeName}. Entrega a domicilio y pago por transferencia o en efectivo al recibir."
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
				Péptidos de investigación, <span class="text-ice-200/80">con precisión de laboratorio.</span
				>
			</h1>
			<p class="mt-6 max-w-md text-base text-stone-300 sm:text-lg">
				Un catálogo enfocado en péptidos. Fichas claras, entrega a domicilio y pago por
				transferencia o en efectivo al recibir.
			</p>
			<div class="mt-9 flex flex-wrap gap-3">
				<a href={catalogPath} class="btn btn-light min-h-12 px-7"
					>Ver catálogo <Icon name="arrowRight" class="size-4" /></a
				>
				{#if data.offers.length > 0}
					<a href="#ofertas" class="btn btn-ghost-light min-h-12 px-7">Ver ofertas</a>
				{:else}
					<a href={resolve('categorias')} class="btn btn-ghost-light min-h-12 px-7">Categorías</a>
				{/if}
			</div>
			{#if data.total > 0}
				<dl class="mt-12 flex gap-10 border-t border-white/15 pt-6">
					<div>
						<dt class="spec text-stone-400!">Productos</dt>
						<dd class="mt-1 font-display text-3xl font-light tabular-nums">{data.total}</dd>
					</div>
					{#if categories.length > 0}
						<div>
							<dt class="spec text-stone-400!">Líneas</dt>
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
			<img
				src="/brand/vial-cutout.webp"
				alt=""
				width="1000"
				height="1000"
				class="relative w-full animate-float drop-shadow-[0_40px_40px_rgb(0_0_0/0.45)]"
				fetchpriority="high"
			/>
		</div>
	</div>
</section>

<!-- Beneficios -->
<section aria-label="Beneficios de comprar en línea" class="border-y border-stone-200 bg-white">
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
					<h2 id="home-categories" class="mt-2 text-3xl sm:text-4xl">Comprar por categoría</h2>
				</div>
				<a href={resolve('categorias')} class="link hidden text-sm sm:inline">Ver todas</a>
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
								{category.productCount === 1 ? 'producto' : 'productos'}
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
				<p class="eyebrow">Recién llegados</p>
				<h2 id="home-latest" class="mt-2 text-3xl sm:text-4xl">Novedades</h2>
			</div>
			<a href="{catalogPath}?orden=newest" class="link text-sm">Ver todo</a>
		</div>
		{#if data.latest.length === 0}
			<p class="rounded-2xl bg-sunken px-6 py-16 text-center text-stone-600">
				El catálogo estará disponible próximamente.
			</p>
		{:else}
			<ul class="grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 lg:grid-cols-4">
				{#each data.latest as product, i (product.id)}
					<li><ProductCard {product} eager={i < 4} /></li>
				{/each}
			</ul>
		{/if}
	</section>

	<!-- Banda editorial: ilustración de viales (VectorCraft) y lo que ofrece la tienda. -->
	<section
		aria-labelledby="home-story"
		class="grid overflow-hidden rounded-panel bg-night text-white lg:grid-cols-2"
	>
		<img
			src="/brand/vials-trio.webp"
			alt="Tres viales de péptidos liofilizados sobre fondo azul tinta"
			loading="lazy"
			width="2400"
			height="1500"
			class="aspect-[16/10] size-full self-center mask-radial-from-55% mask-radial-to-80% object-contain"
		/>
		<div class="flex flex-col justify-center gap-8 p-8 sm:p-12 lg:p-16">
			<div>
				<p class="spec text-ice-200!">Cómo trabajamos</p>
				<h2 id="home-story" class="mt-3 text-3xl text-white sm:text-4xl">Claridad en cada vial.</h2>
			</div>
			<ul class="flex flex-col gap-5 text-stone-300">
				<li class="flex gap-4">
					<span class="spec mt-1 text-accent-300!">01</span>
					<p>Cada ficha muestra presentación, concentración y disponibilidad actualizada.</p>
				</li>
				<li class="flex gap-4">
					<span class="spec mt-1 text-accent-300!">02</span>
					<p>El precio se confirma antes de pagar, sin cargos sorpresa.</p>
				</li>
				<li class="flex gap-4">
					<span class="spec mt-1 text-accent-300!">03</span>
					<p>Entrega a domicilio con número de guía para seguir su pedido.</p>
				</li>
			</ul>
			<a href={catalogPath} class="btn btn-light self-start">
				Explorar el catálogo <Icon name="arrowRight" class="size-4" />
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
						<Icon name="tag" class="size-3.5" /> Por tiempo limitado
					</p>
					<h2 id="home-offers" class="mt-2 text-3xl sm:text-4xl">Ofertas</h2>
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
