<script lang="ts">
	import { t } from '#lib/i18n.ts';
	import { enhance } from '$app/forms';
	import { resolve } from '$app/paths';
	import LotStatusBadges from '#lib/components/admin/LotStatusBadges.svelte';
	import PageHeading from '#lib/components/PageHeading.svelte';
	import Alert from '#lib/components/ui/Alert.svelte';
	import Badge from '#lib/components/ui/Badge.svelte';
	import Button from '#lib/components/ui/Button.svelte';
	import ConfirmButton from '#lib/components/ui/ConfirmButton.svelte';
	import TextField from '#lib/components/ui/TextField.svelte';
	import { can, formatDate, formatDateTime } from '#lib/utils/labels.ts';
	import type { PageProps } from './$types';

	let { data, form }: PageProps = $props();
	const lot = $derived(data.lot);
	const certificate = $derived(data.certificate);
	const canManage = $derived(can(data.staff, 'inventory.certificates'));
	const values = $derived(
		form && 'values' in form
			? (form.values as {
					laboratory?: string;
					purityPercent?: string | null;
					analyzedAt?: string;
					section?: string;
				})
			: undefined
	);
	const backPath = $derived(resolve(`admin/inventario/${lot.product.id}`));
	const pdfPath = $derived(
		resolve(`admin/inventario/${lot.product.id}/lotes/${lot.id}/certificado/pdf`)
	);
	const storePdfPath = (id: string) => resolve(`certificados/${id}`);
	let saving = $state(false);
	const submit = () => {
		saving = true;
		return async ({ update }: { update: () => Promise<void> }) => {
			await update();
			saving = false;
		};
	};
	const size = (bytes: number) => `${(bytes / 1024 / 1024).toFixed(2)} MB`;
</script>

<PageHeading
	title="{t('Certificado de análisis', 'Certificate of analysis')} · {t(
		'Lote',
		'Lot'
	)} {lot.lotNumber}"
	description="{lot.product.name} ({lot.product.sku})"
>
	{#snippet actions()}
		<a href={backPath} class="rounded-lg px-3 py-2 text-sm text-stone-700 hover:bg-stone-200"
			>{t('← Volver al inventario', '← Back to inventory')}</a
		>
	{/snippet}
</PageHeading>

<div class="flex max-w-3xl flex-col gap-5">
	<Alert variant="success" messages={form && 'success' in form ? form.success : undefined} />
	<Alert variant="error" messages={form && 'messages' in form ? form.messages : undefined} />

	<section class="card flex flex-wrap items-center gap-x-6 gap-y-2 p-4 text-sm text-stone-600">
		<span><LotStatusBadges {lot} /></span>
		<span>{t('Fabricación', 'Manufactured')}: {formatDate(lot.manufacturingDate)}</span>
		<span>{t('Vence', 'Expires')}: {formatDate(lot.expirationDate)}</span>
	</section>

	{#if certificate}
		<section class="card flex flex-col gap-4 p-5">
			<div class="flex flex-wrap items-start justify-between gap-3">
				<div>
					<h2 class="font-medium text-stone-900">{certificate.laboratory}</h2>
					<p class="text-sm text-stone-600">
						{t('Analizado el', 'Analyzed on')}
						{formatDate(certificate.analyzedAt)}
						{#if certificate.purityPercent}· {t('Pureza', 'Purity')}
							{certificate.purityPercent} %{/if}
					</p>
					<p class="text-xs text-stone-500">
						{certificate.fileName} · {size(certificate.fileSizeBytes)}
					</p>
				</div>
				{#if certificate.isPublished}
					<Badge tone="success"
						>{t('Publicado', 'Published')} · {formatDateTime(certificate.publishedAt)}</Badge
					>
				{:else}
					<Badge tone="warning">{t('Sin publicar', 'Not published')}</Badge>
				{/if}
			</div>

			<div class="flex flex-wrap items-center gap-2">
				<a
					href={pdfPath}
					class="rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm hover:bg-stone-50"
					>{t('Descargar PDF', 'Download PDF')}</a
				>
				{#if certificate.isPublished}
					<a
						href={storePdfPath(certificate.id)}
						target="_blank"
						rel="noopener"
						class="rounded-lg px-3 py-2 text-sm text-brand-700 hover:underline"
						>{t('Ver como cliente', 'View as customer')}</a
					>
				{/if}
				{#if canManage}
					<form method="post" action="?/publish" use:enhance class="ml-auto flex gap-2">
						{#if certificate.isPublished}
							<Button type="submit" variant="secondary" name="publish" value="false">
								{t('Retirar de la tienda', 'Remove from store')}
							</Button>
						{:else}
							<Button type="submit" name="publish" value="true">
								{t('Publicar en la tienda', 'Publish in store')}
							</Button>
						{/if}
					</form>
				{/if}
			</div>

			{#if !certificate.isPublished}
				<p class="text-xs text-stone-500">
					{t(
						'Revise el PDF y los datos antes de publicarlo. Los clientes lo verán en la ficha del producto y al verificar el lote.',
						'Review the PDF and details before publishing. Customers will see it on the product page and when verifying the lot.'
					)}
				</p>
			{/if}
		</section>

		{#if canManage}
			<details class="card p-5" open={values?.section === 'update'}>
				<summary class="cursor-pointer text-sm font-medium text-stone-800">
					{t('Editar datos', 'Edit details')}
				</summary>
				<form
					method="post"
					action="?/update"
					class="mt-4 grid gap-4 sm:grid-cols-3"
					use:enhance={submit}
				>
					<div class="sm:col-span-3">
						<TextField
							label={t('Laboratorio', 'Laboratory')}
							name="laboratory"
							required
							maxlength={150}
							value={values?.laboratory ?? certificate.laboratory}
						/>
					</div>
					<TextField
						label={t('Pureza (%)', 'Purity (%)')}
						name="purityPercent"
						inputmode="decimal"
						hint={t('Opcional', 'Optional')}
						value={values?.purityPercent ?? certificate.purityPercent ?? ''}
					/>
					<TextField
						label={t('Fecha de análisis', 'Analysis date')}
						name="analyzedAt"
						type="date"
						required
						value={values?.analyzedAt ?? certificate.analyzedAt}
					/>
					<div class="flex items-end">
						<Button type="submit" loading={saving}>{t('Guardar', 'Save')}</Button>
					</div>
				</form>
			</details>
		{/if}
	{:else}
		<section class="card p-5 text-sm text-stone-600">
			{t(
				'Este lote todavía no tiene certificado de análisis.',
				'This lot does not have a certificate of analysis yet.'
			)}
		</section>
	{/if}

	{#if canManage}
		<section class="card p-5">
			<h2 class="font-medium text-stone-900">
				{certificate
					? t('Reemplazar el PDF', 'Replace the PDF')
					: t('Subir certificado', 'Upload certificate')}
			</h2>
			{#if certificate}
				<p class="mt-1 text-xs text-stone-500">
					{t(
						'Al reemplazarlo, el certificado queda sin publicar hasta que lo revise de nuevo.',
						'When replaced, the certificate is unpublished until you review it again.'
					)}
				</p>
			{/if}
			<form
				method="post"
				action="?/upload"
				enctype="multipart/form-data"
				class="mt-4 grid gap-4 sm:grid-cols-3"
				use:enhance={submit}
			>
				<div class="flex flex-col gap-1.5 sm:col-span-3">
					<label for="coa-file" class="text-sm font-semibold text-stone-700">
						{t('Archivo PDF (máx. 5 MB)', 'PDF file (max. 5 MB)')}
						<span class="text-red-600" aria-hidden="true">*</span>
					</label>
					<input
						id="coa-file"
						type="file"
						name="file"
						accept="application/pdf"
						required
						class="text-sm"
					/>
				</div>
				<div class="sm:col-span-3">
					<TextField
						label={t('Laboratorio', 'Laboratory')}
						name="laboratory"
						required
						maxlength={150}
						value={values?.laboratory ?? certificate?.laboratory ?? ''}
					/>
				</div>
				<TextField
					label={t('Pureza (%)', 'Purity (%)')}
					name="purityPercent"
					inputmode="decimal"
					placeholder="99.2"
					hint={t('Opcional', 'Optional')}
					value={values?.purityPercent ?? certificate?.purityPercent ?? ''}
				/>
				<TextField
					label={t('Fecha de análisis', 'Analysis date')}
					name="analyzedAt"
					type="date"
					required
					value={values?.analyzedAt ?? certificate?.analyzedAt ?? ''}
				/>
				<div class="flex items-end">
					<Button type="submit" loading={saving}>
						{certificate ? t('Reemplazar', 'Replace') : t('Subir', 'Upload')}
					</Button>
				</div>
			</form>
		</section>

		{#if certificate}
			<form method="post" action="?/remove" use:enhance class="self-start">
				<ConfirmButton
					message={t(
						'¿Eliminar el certificado de este lote? Se borra el PDF y deja de mostrarse en la tienda.',
						'Delete this lot certificate? The PDF is removed and it stops showing in the store.'
					)}
					confirmLabel={t('Eliminar', 'Delete')}
				>
					{t('Eliminar certificado', 'Delete certificate')}
				</ConfirmButton>
			</form>
		{/if}
	{/if}
</div>
