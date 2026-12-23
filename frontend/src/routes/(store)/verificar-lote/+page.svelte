<script lang="ts">
	import { intlLocale, t } from '#lib/i18n.ts';
	import { resolve } from '$app/paths';
	import type { PublicLotStatus, VerifiedLot } from '#lib/api/types.ts';
	import Alert from '#lib/components/ui/Alert.svelte';
	import Button from '#lib/components/ui/Button.svelte';
	import Icon, { type IconName } from '#lib/components/ui/Icon.svelte';
	import { formatDate } from '#lib/utils/labels.ts';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	const STATUS: Record<
		PublicLotStatus,
		{ label: () => string; text: () => string; icon: IconName; tone: string }
	> = {
		VALID: {
			label: () => t('Lote auténtico y vigente', 'Authentic, current lot'),
			text: () =>
				t(
					'Este lote fue distribuido por nuestra tienda y está dentro de su vida útil.',
					'This lot was distributed by our store and is within its shelf life.'
				),
			icon: 'checkCircle',
			tone: 'bg-emerald-50 text-emerald-900 ring-emerald-200'
		},
		EXPIRED: {
			label: () => t('Lote auténtico, vencido', 'Authentic lot, expired'),
			text: () =>
				t(
					'Este lote fue distribuido por nuestra tienda, pero ya superó su fecha de vencimiento.',
					'This lot was distributed by our store, but it is past its expiration date.'
				),
			icon: 'clock',
			tone: 'bg-amber-50 text-amber-900 ring-amber-200'
		},
		RECALLED: {
			label: () => t('Lote retirado', 'Recalled lot'),
			text: () =>
				t(
					'Este lote fue retirado. No lo utilice y comuníquese con la tienda.',
					'This lot has been recalled. Do not use it and contact the store.'
				),
			icon: 'alertCircle',
			tone: 'bg-red-50 text-red-900 ring-red-200'
		}
	};

	const productPath = (slug: string) => resolve(`productos/${slug}`);
	const certificatePath = (id: string) => resolve(`certificados/${id}`);
	const purity = (value: string) =>
		`${new Intl.NumberFormat(intlLocale(), { maximumFractionDigits: 2 }).format(Number(value))} %`;
	const facts = (lot: VerifiedLot) =>
		[
			[t('Fabricación', 'Manufactured'), lot.manufacturingDate],
			[t('Vencimiento', 'Expires'), lot.expirationDate]
		].filter((fact): fact is [string, string] => fact[1] !== null);
</script>

<svelte:head>
	<title>{t('Verificar lote', 'Verify lot')} · {data.info.tradeName}</title>
	<meta
		name="description"
		content={t(
			'Verifique el número de lote de su vial: autenticidad, fechas y certificado de análisis.',
			'Check the lot number on your vial: authenticity, dates and certificate of analysis.'
		)}
	/>
</svelte:head>

<div class="mx-auto max-w-3xl px-4 py-10 sm:px-6 sm:py-14">
	<header class="mb-10">
		<p class="eyebrow">{t('Calidad y transparencia', 'Quality and transparency')}</p>
		<h1 class="mt-2 text-4xl sm:text-5xl">{t('Verificar lote', 'Verify lot')}</h1>
		<p class="mt-4 text-stone-600">
			{t(
				'Escriba el número de lote impreso en la etiqueta del vial para comprobar que es auténtico, ver sus fechas y su certificado de análisis.',
				'Enter the lot number printed on the vial label to confirm it is authentic and see its dates and certificate of analysis.'
			)}
		</p>
	</header>

	<form
		method="get"
		class="flex flex-col gap-3 rounded-panel bg-sunken p-6 sm:flex-row sm:items-end"
	>
		<label class="flex flex-1 flex-col gap-1.5 text-sm font-semibold text-stone-700">
			{t('Número de lote', 'Lot number')}
			<input
				name="lote"
				value={data.lot}
				required
				maxlength="50"
				pattern="[A-Za-z0-9./_\-]+"
				autocomplete="off"
				autocapitalize="characters"
				spellcheck="false"
				placeholder="AO-2412-01"
				class="rounded-full border-stone-300 px-4 font-mono text-sm uppercase shadow-sm focus:border-brand-600 focus:ring-brand-600"
			/>
		</label>
		<Button type="submit">
			<Icon name="search" class="size-4" />
			{t('Verificar', 'Verify')}
		</Button>
	</form>

	<section aria-live="polite" class="mt-8 flex flex-col gap-5">
		{#if data.error}
			<Alert variant="error" messages={data.error} />
		{:else if data.verification && data.verification.matches.length === 0}
			<div class="rounded-2xl border border-stone-200 bg-white p-6">
				<p class="font-medium text-stone-950">
					{t('No encontramos el lote', 'We could not find lot')}
					<span class="font-mono">{data.lot}</span>.
				</p>
				<p class="mt-2 text-sm text-stone-600">
					{t(
						'Revise que lo haya escrito tal como aparece en la etiqueta. Si el problema continúa, comuníquese con la tienda antes de usar el producto.',
						'Check that you typed it exactly as it appears on the label. If the problem persists, contact the store before using the product.'
					)}
				</p>
			</div>
		{:else if data.verification}
			{#each data.verification.matches as lot (`${lot.product.name}-${lot.lotNumber}`)}
				{@const status = STATUS[lot.status]}
				<article class="overflow-hidden rounded-2xl border border-stone-200 bg-white">
					<div class="flex items-start gap-3 px-6 py-4 ring-1 ring-inset {status.tone}">
						<Icon name={status.icon} class="mt-0.5 size-5 shrink-0" />
						<div>
							<p class="font-semibold">{status.label()}</p>
							<p class="text-sm">{status.text()}</p>
						</div>
					</div>
					<div class="flex flex-col gap-5 p-6">
						<div>
							<p class="text-sm text-stone-500">{t('Producto', 'Product')}</p>
							{#if lot.product.slug}
								<a
									href={productPath(lot.product.slug)}
									class="font-display text-2xl text-stone-950 underline-offset-4 hover:underline"
									>{lot.product.name}</a
								>
							{:else}
								<p class="font-display text-2xl text-stone-950">{lot.product.name}</p>
							{/if}
						</div>
						<dl class="grid grid-cols-2 gap-4 text-sm sm:grid-cols-3">
							<div>
								<dt class="text-stone-500">{t('Lote', 'Lot')}</dt>
								<dd class="font-mono font-medium text-stone-950">{lot.lotNumber}</dd>
							</div>
							{#each facts(lot) as [label, value] (label)}
								<div>
									<dt class="text-stone-500">{label}</dt>
									<dd class="font-medium text-stone-950">{formatDate(value)}</dd>
								</div>
							{/each}
						</dl>
						{#if lot.certificate}
							<div
								class="flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-sunken px-5 py-4"
							>
								<div class="text-sm">
									<p class="font-medium text-stone-950">
										{t('Certificado de análisis', 'Certificate of analysis')}
										{#if lot.certificate.purityPercent}
											· {t('Pureza', 'Purity')} {purity(lot.certificate.purityPercent)}
										{/if}
									</p>
									<p class="text-stone-500">
										{lot.certificate.laboratory} · {t('Analizado el', 'Analyzed on')}
										{formatDate(lot.certificate.analyzedAt)}
									</p>
								</div>
								<a
									href={certificatePath(lot.certificate.id)}
									target="_blank"
									rel="noopener"
									class="btn btn-secondary text-sm"
								>
									{t('Ver PDF', 'View PDF')}
								</a>
							</div>
						{:else}
							<p class="text-sm text-stone-500">
								{t(
									'Este lote aún no tiene un certificado de análisis publicado.',
									'This lot does not have a published certificate of analysis yet.'
								)}
							</p>
						{/if}
					</div>
				</article>
			{/each}
		{/if}
	</section>

	<p class="mt-10 text-xs text-stone-500">{data.info.regulatoryNotice}</p>
</div>
