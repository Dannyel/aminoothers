<script lang="ts">
	import { t } from '#lib/i18n.ts';
	import { enhance } from '$app/forms';
	import { resolve } from '$app/paths';
	import ProductForm from '#lib/components/admin/ProductForm.svelte';
	import PageHeading from '#lib/components/PageHeading.svelte';
	import Alert from '#lib/components/ui/Alert.svelte';
	import Badge from '#lib/components/ui/Badge.svelte';
	import Button from '#lib/components/ui/Button.svelte';
	import ConfirmButton from '#lib/components/ui/ConfirmButton.svelte';
	import { can, formatDateTime, formatMoney, SALE_CONDITION_LABELS } from '#lib/utils/labels.ts';
	import type { PageProps } from './$types';

	let { data, form }: PageProps = $props();
	const product = $derived(data.product);
	const canManage = $derived(can(data.staff, 'products.manage'));
	const canApprove = $derived(can(data.staff, 'products.approve_online_sale'));

	/** Orden resultante de mover una imagen una posición. */
	function moved(index: number, delta: number): string {
		const ids = product.images.map((i) => i.id);
		const target = index + delta;
		[ids[index], ids[target]] = [ids[target], ids[index]];
		return ids.join(',');
	}
</script>

<PageHeading title={product.name} description="{product.sku} · {formatMoney(product.price)}">
	{#snippet actions()}
		<a
			href={resolve('admin/productos')}
			class="rounded-lg px-3 py-2 text-sm text-stone-700 hover:bg-stone-200"
			>{t('← Volver', '← Back')}</a
		>
	{/snippet}
</PageHeading>

<div class="grid gap-6 lg:grid-cols-[1fr_320px]">
	<div class="flex min-w-0 flex-col gap-4">
		{#if data.created}<Alert
				variant="success"
				messages={t('Producto creado.', 'Product created.')}
			/>{/if}
		<Alert variant="success" messages={form && 'success' in form ? form.success : undefined} />
		<Alert variant="error" messages={form && 'messages' in form ? form.messages : undefined} />

		<ProductForm
			options={data.options}
			{product}
			action="?/update"
			submitLabel={t('Guardar cambios', 'Save changes')}
			disabled={!canManage}
		/>

		{#if canManage}
			<form method="post" action="?/remove" use:enhance>
				<ConfirmButton
					message={t(
						`¿Dar de baja «${product.name}»? Dejará de mostrarse; los pedidos existentes conservan sus datos.`,
						`Deactivate “${product.name}”? It will no longer be shown; existing orders keep their data.`
					)}
					confirmLabel={t('Dar de baja', 'Deactivate')}
				>
					{t('Dar de baja el producto', 'Deactivate product')}
				</ConfirmButton>
			</form>
		{/if}
	</div>

	<aside class="flex flex-col gap-4">
		<section class="card flex flex-col gap-3 p-5">
			<h2 class="font-medium text-stone-900">{t('Venta en línea', 'Online sale')}</h2>
			<div class="flex flex-wrap gap-1">
				<Badge tone={product.onlineSale.enabled ? 'success' : 'neutral'}>
					{product.onlineSale.enabled
						? t('Habilitada', 'Enabled')
						: t('No habilitada', 'Not enabled')}
				</Badge>
				<Badge tone={product.saleCondition === 'OTC' ? 'info' : 'warning'}>
					{SALE_CONDITION_LABELS[product.saleCondition]}
				</Badge>
				{#if !product.isActive}<Badge>{t('Inactivo', 'Inactive')}</Badge>{/if}
			</div>
			{#if product.onlineSale.enabled}
				<p class="text-sm text-stone-600">
					{t('Aprobada por', 'Approved by')}
					{product.onlineSale.approvedBy?.name ?? '—'}
					{t('el', 'on')}
					{formatDateTime(product.onlineSale.approvedAt)}.
				</p>
			{/if}
			{#if canApprove}
				{#if product.onlineSale.enabled}
					<form method="post" action="?/onlineSale" use:enhance>
						<input type="hidden" name="enabled" value="false" />
						<Button type="submit" variant="secondary"
							>{t('Deshabilitar venta en línea', 'Disable online sale')}</Button
						>
					</form>
				{:else if product.saleCondition === 'OTC' && product.isActive}
					<form method="post" action="?/onlineSale" use:enhance>
						<input type="hidden" name="enabled" value="true" />
						<ConfirmButton
							variant="primary"
							message={t(
								'Confirme que verificó que la venta en línea de este producto es legal y cumple los requisitos aplicables (registro sanitario, condición de venta). Quedará registrado a su nombre.',
								'Confirm that you verified that selling this product online is legal and meets the applicable requirements (health registration, sale condition). It will be recorded under your name.'
							)}
							confirmLabel={t('Habilitar', 'Enable')}
						>
							{t('Habilitar venta en línea', 'Enable online sale')}
						</ConfirmButton>
					</form>
				{:else}
					<p class="text-sm text-stone-600">
						{t(
							'Solo los productos activos de venta libre pueden habilitarse en esta versión.',
							'Only active over-the-counter products can be enabled in this version.'
						)}
					</p>
				{/if}
			{/if}
		</section>

		<section class="card flex flex-col gap-3 p-5">
			<h2 class="font-medium text-stone-900">{t('Imágenes', 'Images')}</h2>
			{#if product.images.length === 0}
				<p class="text-sm text-stone-500">{t('Sin imágenes.', 'No images.')}</p>
			{:else}
				<ul class="flex flex-col gap-3">
					{#each product.images as image, index (image.id)}
						<li class="flex gap-3">
							<img
								src={resolve(`media/${image.fileId}`)}
								alt={image.altText ?? product.name}
								class="size-20 rounded border border-stone-200 object-cover"
							/>
							<div class="flex flex-col gap-1 text-sm">
								{#if image.isPrimary}<Badge tone="info">{t('Principal', 'Primary')}</Badge>{/if}
								{#if canManage}
									<div class="flex flex-wrap gap-1">
										{#if !image.isPrimary}
											<form method="post" action="?/setPrimary" use:enhance>
												<input type="hidden" name="imageId" value={image.id} />
												<button class="text-brand-700 hover:underline"
													>{t('Hacer principal', 'Make primary')}</button
												>
											</form>
										{/if}
										{#if index > 0}
											<form method="post" action="?/moveImage" use:enhance>
												<input type="hidden" name="order" value={moved(index, -1)} />
												<button
													class="text-stone-600 hover:underline"
													aria-label={t('Subir', 'Move up')}>↑</button
												>
											</form>
										{/if}
										{#if index < product.images.length - 1}
											<form method="post" action="?/moveImage" use:enhance>
												<input type="hidden" name="order" value={moved(index, 1)} />
												<button
													class="text-stone-600 hover:underline"
													aria-label={t('Bajar', 'Move down')}>↓</button
												>
											</form>
										{/if}
									</div>
									<form method="post" action="?/removeImage" use:enhance>
										<input type="hidden" name="imageId" value={image.id} />
										<ConfirmButton
											message={t('¿Eliminar esta imagen?', 'Delete this image?')}
											confirmLabel={t('Eliminar', 'Delete')}
											variant="secondary"
										>
											{t('Eliminar', 'Delete')}
										</ConfirmButton>
									</form>
								{/if}
							</div>
						</li>
					{/each}
				</ul>
			{/if}
			{#if canManage}
				<form
					method="post"
					action="?/addImage"
					enctype="multipart/form-data"
					class="flex flex-col gap-2 border-t border-stone-100 pt-3"
					use:enhance
				>
					<input
						type="file"
						name="file"
						accept="image/jpeg,image/png,image/webp"
						required
						class="text-sm"
					/>
					<input
						name="altText"
						maxlength={200}
						placeholder={t('Descripción de la imagen (opcional)', 'Image description (optional)')}
						class="rounded-lg border-stone-300 text-sm shadow-sm focus:border-brand-600 focus:ring-brand-600"
					/>
					<div>
						<Button type="submit" variant="secondary">{t('Subir imagen', 'Upload image')}</Button>
					</div>
					<p class="text-xs text-stone-500">
						{t('JPEG, PNG o WebP. Hasta 8 imágenes.', 'JPEG, PNG or WebP. Up to 8 images.')}
					</p>
				</form>
			{/if}
		</section>
	</aside>
</div>
