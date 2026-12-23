<script lang="ts">
	import { intlLocale, t } from '#lib/i18n.ts';
	import { enhance } from '$app/forms';
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import AvailabilityBadge from '#lib/components/store/AvailabilityBadge.svelte';
	import Price from '#lib/components/store/Price.svelte';
	import Alert from '#lib/components/ui/Alert.svelte';
	import Button from '#lib/components/ui/Button.svelte';
	import Icon from '#lib/components/ui/Icon.svelte';
	import QuantityStepper from '#lib/components/ui/QuantityStepper.svelte';
	import Tabs from '#lib/components/ui/Tabs.svelte';
	import {
		formatDate,
		formatDateTime,
		formatMoney,
		SALE_CONDITION_LABELS
	} from '#lib/utils/labels.ts';
	import type { PageProps } from './$types';

	let { data, form }: PageProps = $props();
	const isCustomer = $derived(data.user?.type === 'CUSTOMER');
	const loginForAlert = $derived(
		`${resolve('login')}?redirectTo=${encodeURIComponent(page.url.pathname)}`
	);
	let alertSubmitting = $state(false);
	const product = $derived(data.product);
	let selected = $state(0);
	const image = $derived(product.images[selected] ?? product.images[0]);
	let submitting = $state(false);
	let quantity = $state(1);
	const catalogPath = resolve('productos');
	const calculatorPath = resolve('herramientas/reconstitucion');
	const verifyPath = resolve('verificar-lote');
	const certificatePath = (id: string) => resolve(`certificados/${id}`);
	const latestCertificate = $derived(data.certificates[0] ?? null);
	const purity = (value: string) =>
		`${new Intl.NumberFormat(intlLocale(), { maximumFractionDigits: 2 }).format(Number(value))} %`;

	const facts = $derived(
		[
			[t('Marca', 'Brand'), product.brand?.name ?? null],
			[t('Presentación', 'Presentation'), product.presentation],
			[t('Concentración', 'Strength'), product.concentration],
			[t('Ingrediente activo', 'Active ingredient'), product.activeIngredients.join(', ') || null],
			[t('Fabricante', 'Manufacturer'), product.manufacturer],
			[t('Registro sanitario', 'Health registration'), product.sanitaryRegistration],
			[t('Condición de venta', 'Sale condition'), SALE_CONDITION_LABELS[product.saleCondition]],
			[t('Categoría', 'Category'), product.subcategory?.name ?? product.category.name]
		].filter((f): f is [string, string] => Boolean(f[1]))
	);

	/** Galería: las flechas cambian de imagen cuando el foco está en las miniaturas. */
	function onThumbKey(event: KeyboardEvent) {
		const count = product.images.length;
		if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return;
		event.preventDefault();
		selected = (selected + (event.key === 'ArrowRight' ? 1 : -1) + count) % count;
		const list = event.currentTarget as HTMLElement;
		list.querySelectorAll('button')[selected]?.focus();
	}
</script>

<!-- Las migas se arman sobre catalogPath, resuelto con resolve(). -->
<!-- eslint-disable svelte/no-navigation-without-resolve -->

<svelte:head>
	<title>{product.name} · {data.info.tradeName}</title>
	{#if product.shortDescription}<meta name="description" content={product.shortDescription} />{/if}
</svelte:head>

{#snippet descriptionTab()}
	{#if product.description}
		<p class="max-w-prose whitespace-pre-line text-stone-700">{product.description}</p>
	{:else if product.shortDescription}
		<p class="max-w-prose text-stone-700">{product.shortDescription}</p>
	{:else}
		<p class="text-stone-500">
			{t(
				'Este producto aún no tiene una descripción.',
				'This product does not have a description yet.'
			)}
		</p>
	{/if}
{/snippet}

{#snippet detailsTab()}
	<dl class="grid max-w-xl grid-cols-[minmax(8rem,auto)_1fr] text-sm">
		{#each facts as [label, value] (label)}
			<dt class="border-b border-stone-200 py-3 pr-6 text-stone-500">{label}</dt>
			<dd class="border-b border-stone-200 py-3 text-stone-950">{value}</dd>
		{/each}
	</dl>
{/snippet}

{#snippet certificatesTab()}
	<div class="flex max-w-3xl flex-col gap-5 text-stone-700">
		{#if data.certificates.length === 0}
			<p>
				{t(
					'Aún no hay certificados de análisis publicados para los lotes vigentes de este producto.',
					'There are no published certificates of analysis for the current lots of this product yet.'
				)}
			</p>
		{:else}
			<ul class="flex flex-col divide-y divide-stone-200 rounded-2xl border border-stone-200">
				{#each data.certificates as certificate (certificate.id)}
					<li class="flex flex-wrap items-center justify-between gap-4 px-5 py-4">
						<div class="flex flex-col gap-0.5">
							<p class="font-medium text-stone-950">
								{t('Lote', 'Lot')} <span class="font-mono">{certificate.lotNumber}</span>
								{#if certificate.purityPercent}
									· {t('Pureza', 'Purity')} {purity(certificate.purityPercent)}
								{/if}
							</p>
							<p class="text-sm text-stone-500">
								{certificate.laboratory} · {t('Analizado el', 'Analyzed on')}
								{formatDate(certificate.analyzedAt)}
								{#if certificate.expirationDate}
									· {t('Vence', 'Expires')} {formatDate(certificate.expirationDate)}
								{/if}
							</p>
						</div>
						<a
							href={certificatePath(certificate.id)}
							target="_blank"
							rel="noopener"
							class="btn btn-secondary text-sm"
						>
							<Icon name="checkCircle" class="size-4" />
							{t('Ver certificado (PDF)', 'View certificate (PDF)')}
						</a>
					</li>
				{/each}
			</ul>
		{/if}
		<p class="text-sm text-stone-500">
			{t(
				'¿Tiene un vial? Verifique su número de lote para ver su estado y certificado:',
				'Have a vial? Check its lot number to see its status and certificate:'
			)}
			<a href={verifyPath} class="link">{t('Verificar lote', 'Verify lot')}</a>
		</p>
	</div>
{/snippet}

{#snippet careTab()}
	<div class="flex max-w-prose flex-col gap-3 text-stone-700">
		<p>
			{t(
				'Producto destinado a investigación de laboratorio. Consérvelo según la ficha (los liofilizados, refrigerados y protegidos de la luz) y manipúlelo con el equipo adecuado.',
				'For laboratory research use only. Store it as stated on the data sheet (lyophilized products refrigerated and protected from light) and handle it with the appropriate equipment.'
			)}
		</p>
		<p class="text-sm text-stone-500">{data.info.regulatoryNotice}</p>
	</div>
{/snippet}

<div class="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10">
	<nav class="mb-8 text-sm text-stone-500" aria-label={t('Ruta', 'Breadcrumb')}>
		<ol class="flex flex-wrap items-center gap-1.5">
			<li><a href={catalogPath} class="hover:text-stone-950">{t('Productos', 'Products')}</a></li>
			<li aria-hidden="true">/</li>
			<li>
				<a href="{catalogPath}?categoria={product.category.slug}" class="hover:text-stone-950"
					>{product.category.name}</a
				>
			</li>
			{#if product.subcategory}
				<li aria-hidden="true">/</li>
				<li>
					<a
						href="{catalogPath}?categoria={product.category.slug}&subcategoria={product.subcategory
							.slug}"
						class="hover:text-stone-950">{product.subcategory.name}</a
					>
				</li>
			{/if}
		</ol>
	</nav>

	<div class="grid gap-10 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] lg:gap-16">
		<!-- Galería -->
		<div class="flex flex-col-reverse gap-3 sm:flex-row sm:gap-4">
			{#if product.images.length > 1}
				<div
					class="flex gap-2.5 overflow-x-auto sm:flex-col sm:overflow-visible"
					aria-label={t('Imágenes del producto', 'Product images')}
					role="toolbar"
					tabindex="-1"
					aria-orientation="vertical"
					onkeydown={onThumbKey}
				>
					{#each product.images as img, i (img.fileId)}
						<div>
							<button
								type="button"
								onclick={() => (selected = i)}
								aria-label={t(
									`Ver imagen ${i + 1} de ${product.images.length}`,
									`View image ${i + 1} of ${product.images.length}`
								)}
								aria-pressed={i === selected}
								tabindex={i === selected ? 0 : -1}
								class="block size-18 overflow-hidden rounded-xl bg-sunken ring-offset-2 ring-offset-canvas transition duration-200 sm:size-20 {i ===
								selected
									? 'ring-2 ring-stone-900'
									: 'opacity-70 hover:opacity-100'}"
							>
								<img
									src="/media/{img.fileId}"
									alt=""
									class="size-full object-contain p-2 mix-blend-multiply"
								/>
							</button>
						</div>
					{/each}
				</div>
			{/if}
			<div
				class="relative flex aspect-square flex-1 items-center justify-center overflow-hidden rounded-3xl bg-sunken"
			>
				{#if image}
					{#key image.fileId}
						<img
							src="/media/{image.fileId}"
							alt={image.altText ?? product.name}
							class="size-full animate-fade-up object-contain p-10 mix-blend-multiply sm:p-16"
							fetchpriority="high"
						/>
					{/key}
				{:else}
					<span class="flex flex-col items-center gap-2 text-stone-400">
						<Icon name="image" class="size-10" strokeWidth={1.25} />
						<span class="text-sm">{t('Sin imagen', 'No image')}</span>
					</span>
				{/if}
				{#if product.promotion}
					<span
						class="absolute top-5 left-5 rounded-full bg-accent-700 px-3 py-1 text-xs font-semibold tracking-wide text-white uppercase"
						>{t('Oferta', 'Sale')}</span
					>
				{/if}
			</div>
		</div>

		<!-- Información y compra -->
		<div class="lg:sticky lg:top-36 lg:self-start">
			{#if product.brand}
				<a
					href="{catalogPath}?marca={product.brand.slug}"
					class="eyebrow transition-colors duration-200 hover:text-stone-950"
					>{product.brand.name}</a
				>
			{/if}
			<h1 class="mt-3 text-3xl leading-tight sm:text-4xl">{product.name}</h1>
			{#if product.presentation || product.concentration}
				<p class="mt-2 text-stone-500">
					{[product.presentation, product.concentration].filter(Boolean).join(' · ')}
				</p>
			{/if}

			<div class="mt-6 flex flex-col gap-2">
				<Price price={product.price} promotion={product.promotion} size="lg" />
				<p class="text-xs text-stone-500">{t('IVA incluido', 'VAT included')}</p>
			</div>
			{#if product.promotion}
				<p class="mt-3 flex items-start gap-2 text-sm text-accent-800">
					<Icon name="tag" class="mt-0.5 size-4" />
					<span
						>{product.promotion.name}: {t('ahorre', 'save')}
						{formatMoney(product.promotion.discount)} · {t('válido hasta el', 'valid until')}
						{formatDateTime(product.promotion.endsAt)}</span
					>
				</p>
			{/if}

			{#if product.shortDescription}
				<p class="mt-6 text-stone-700">{product.shortDescription}</p>
			{/if}

			<div class="mt-8 border-t border-stone-200 pt-8">
				<div class="mb-5"><AvailabilityBadge availability={product.availability} /></div>

				{#if data.flash}
					<div class="mb-5">
						<Alert variant={data.flash.type} messages={data.flash.message} />
					</div>
				{/if}

				{#if product.availability === 'PHARMACY_ONLY'}
					<Alert
						variant="info"
						messages={t(
							'Este producto no está disponible para compra en línea. Comuníquese con la tienda para más información.',
							'This product is not available for online purchase. Contact the store for more information.'
						)}
					/>
				{:else if product.maxQuantity > 0}
					<form
						method="post"
						action="{resolve('carrito')}?/add"
						class="flex flex-wrap items-center gap-3"
						use:enhance={() => {
							submitting = true;
							return async ({ update }) => {
								await update();
								submitting = false;
							};
						}}
					>
						<input type="hidden" name="productId" value={product.id} />
						<input type="hidden" name="redirectTo" value={page.url.pathname} />
						<QuantityStepper name="quantity" max={product.maxQuantity} bind:value={quantity} />
						<Button type="submit" size="lg" class="flex-1" loading={submitting}>
							<Icon name="bag" class="size-4.5" />
							{t('Agregar al carrito', 'Add to cart')}
						</Button>
					</form>
					{#if product.availability === 'LOW_STOCK'}
						<p class="mt-3 text-sm text-accent-800">
							{t(
								'Quedan pocas unidades: puede agregar hasta',
								'Only a few left: you can add up to'
							)}
							{product.maxQuantity}.
						</p>
					{/if}
				{:else if product.availability === 'OUT_OF_STOCK'}
					<div class="flex flex-col gap-4 rounded-2xl bg-sunken px-5 py-5 text-sm text-stone-700">
						<p>
							{t('Producto agotado por el momento.', 'Out of stock for now.')}
							{#if data.restockAlertActive}
								{t(
									'Le avisaremos por correo cuando vuelva a haber existencias.',
									"We'll email you when it's back in stock."
								)}
							{:else}
								{t(
									'¿Quiere que le avisemos por correo cuando vuelva a haber existencias?',
									'Want us to email you when it is back in stock?'
								)}
							{/if}
						</p>
						{#if form && 'restock' in form}
							<Alert variant="success" messages={form.restock} />
						{:else if form && 'messages' in form}
							<Alert variant="error" messages={form.messages} />
						{/if}
						{#if !isCustomer}
							<a href={loginForAlert} class="btn btn-primary self-start">
								<Icon name="mail" class="size-4" />
								{t('Inicie sesión para recibir el aviso', 'Sign in to get notified')}
							</a>
						{:else}
							<form
								method="post"
								action={data.restockAlertActive ? '?/cancelRestockAlert' : '?/restockAlert'}
								class="self-start"
								use:enhance={() => {
									alertSubmitting = true;
									return async ({ update }) => {
										await update({ reset: false });
										alertSubmitting = false;
									};
								}}
							>
								{#if data.restockAlertActive}
									<Button type="submit" variant="secondary" loading={alertSubmitting}>
										{t('Cancelar el aviso', 'Cancel the alert')}
									</Button>
								{:else}
									<Button type="submit" loading={alertSubmitting}>
										<Icon name="mail" class="size-4" />
										{t('Avísenme cuando haya existencias', 'Notify me when in stock')}
									</Button>
								{/if}
							</form>
						{/if}
					</div>
				{:else}
					<p class="rounded-2xl bg-sunken px-5 py-4 text-sm text-stone-700">
						{t(
							'Este producto no está disponible para la venta en línea.',
							'This product is not available for sale online.'
						)}
					</p>
				{/if}

				<ul class="mt-8 flex flex-col gap-3 text-sm text-stone-600">
					<li class="flex items-center gap-3">
						<Icon name="truck" class="size-4.5 text-stone-900" strokeWidth={1.5} />
						{t('Entrega a domicilio con número de guía', 'Home delivery with tracking number')}
					</li>
					<li class="flex items-center gap-3">
						<Icon name="banknote" class="size-4.5 text-stone-900" strokeWidth={1.5} />
						{t(
							'Pague por transferencia o en efectivo al recibir',
							'Pay by bank transfer or cash on delivery'
						)}
					</li>
					{#if latestCertificate}
						<li class="flex items-center gap-3">
							<Icon name="checkCircle" class="size-4.5 text-stone-900" strokeWidth={1.5} />
							<a
								href={certificatePath(latestCertificate.id)}
								target="_blank"
								rel="noopener"
								class="underline-offset-4 hover:text-stone-950 hover:underline"
							>
								{t('Certificado de análisis', 'Certificate of analysis')}
								{#if latestCertificate.purityPercent}
									· {t('pureza', 'purity')} {purity(latestCertificate.purityPercent)}
								{/if}
							</a>
						</li>
					{/if}
					<li class="flex items-center gap-3">
						<Icon name="sliders" class="size-4.5 text-stone-900" strokeWidth={1.5} />
						<!-- El enlace se arma sobre calculatorPath, resuelto con resolve(). -->
						<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -->
						<a
							href="{calculatorPath}?producto={encodeURIComponent(product.slug)}"
							class="underline-offset-4 hover:text-stone-950 hover:underline"
							>{t('Calculadora de reconstitución', 'Reconstitution calculator')}</a
						>
					</li>
				</ul>
			</div>
		</div>
	</div>

	<section
		class="mt-20 max-w-4xl"
		aria-label={t('Información del producto', 'Product information')}
	>
		<Tabs
			id="product-info"
			tabs={[
				{ key: 'descripcion', label: t('Descripción', 'Description'), content: descriptionTab },
				{ key: 'detalles', label: t('Detalles', 'Details'), content: detailsTab },
				{
					key: 'certificados',
					label: t('Certificados de análisis', 'Certificates of analysis'),
					content: certificatesTab
				},
				{ key: 'uso', label: t('Uso y conservación', 'Use and storage'), content: careTab }
			]}
		/>
	</section>
</div>
