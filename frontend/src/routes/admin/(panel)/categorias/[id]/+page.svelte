<script lang="ts">
	import { t } from '#lib/i18n.ts';
	import { enhance } from '$app/forms';
	import { resolve } from '$app/paths';
	import PageHeading from '#lib/components/PageHeading.svelte';
	import Alert from '#lib/components/ui/Alert.svelte';
	import Badge from '#lib/components/ui/Badge.svelte';
	import Button from '#lib/components/ui/Button.svelte';
	import ConfirmButton from '#lib/components/ui/ConfirmButton.svelte';
	import TextField from '#lib/components/ui/TextField.svelte';
	import { can } from '#lib/utils/labels.ts';
	import type { PageProps } from './$types';

	let { data, form }: PageProps = $props();
	const category = $derived(data.category);
	const canManage = $derived(can(data.staff, 'catalog.manage'));
	const keep =
		() =>
		async ({ update }: { update: (o?: { reset?: boolean }) => Promise<void> }) =>
			update({ reset: false });
</script>

<PageHeading
	title={category.name}
	description="{category.productCount} {t('producto(s)', 'product(s)')}"
>
	{#snippet actions()}
		<a
			href={resolve('admin/categorias')}
			class="rounded-lg px-3 py-2 text-sm text-stone-700 hover:bg-stone-200"
			>{t('← Volver', '← Back')}</a
		>
	{/snippet}
</PageHeading>

<div class="flex max-w-3xl flex-col gap-6">
	<Alert variant="success" messages={form && 'success' in form ? form.success : undefined} />
	<Alert variant="error" messages={form && 'messages' in form ? form.messages : undefined} />

	<form
		method="post"
		action="?/update"
		class="card grid gap-4 p-6 sm:grid-cols-2"
		use:enhance={keep}
	>
		<TextField
			label={t('Nombre', 'Name')}
			name="name"
			required
			maxlength={100}
			value={category.name}
			disabled={!canManage}
		/>
		<TextField
			label={t('Orden', 'Sort order')}
			name="sortOrder"
			type="number"
			min={0}
			max={10000}
			value={String(category.sortOrder)}
			disabled={!canManage}
		/>
		<div class="sm:col-span-2">
			<TextField
				label={t('Descripción', 'Description')}
				name="description"
				maxlength={500}
				value={category.description ?? ''}
				disabled={!canManage}
			/>
		</div>
		<label class="flex items-center gap-2 text-sm text-stone-700">
			<input
				type="checkbox"
				name="isActive"
				checked={category.isActive}
				disabled={!canManage}
				class="rounded border-stone-300 text-brand-700 focus:ring-brand-600"
			/>
			{t('Activa', 'Active')}
		</label>
		{#if canManage}<div class="sm:col-span-2">
				<Button type="submit">{t('Guardar', 'Save')}</Button>
			</div>{/if}
	</form>

	<section class="card flex flex-col gap-4 p-6">
		<h2 class="font-medium text-stone-900">{t('Imagen', 'Image')}</h2>
		{#if category.imageFileId}
			<img
				src={resolve(`media/${category.imageFileId}`)}
				alt={category.name}
				class="h-32 w-32 rounded-lg border border-stone-200 object-cover"
			/>
		{:else}
			<p class="text-sm text-stone-500">{t('Sin imagen.', 'No image.')}</p>
		{/if}
		{#if canManage}
			<form
				method="post"
				action="?/image"
				enctype="multipart/form-data"
				class="flex flex-wrap items-center gap-3"
				use:enhance
			>
				<input
					type="file"
					name="file"
					accept="image/jpeg,image/png,image/webp"
					required
					class="text-sm"
				/>
				<Button type="submit" variant="secondary">{t('Subir', 'Upload')}</Button>
			</form>
			{#if category.imageFileId}
				<form method="post" action="?/removeImage" use:enhance>
					<Button type="submit" variant="ghost">{t('Quitar imagen', 'Remove image')}</Button>
				</form>
			{/if}
		{/if}
	</section>

	<section class="card flex flex-col gap-4 p-6">
		<h2 class="font-medium text-stone-900">{t('Subcategorías', 'Subcategories')}</h2>
		{#if canManage}
			<form method="post" action="?/createSub" class="flex flex-wrap items-end gap-3" use:enhance>
				<div class="min-w-60 flex-1">
					<TextField
						label={t('Nueva subcategoría', 'New subcategory')}
						name="name"
						required
						maxlength={100}
					/>
				</div>
				<Button type="submit">{t('Agregar', 'Add')}</Button>
			</form>
		{/if}
		{#if category.subcategories.length === 0}
			<p class="text-sm text-stone-500">{t('Sin subcategorías.', 'No subcategories.')}</p>
		{:else}
			<ul class="divide-y divide-stone-100">
				{#each category.subcategories as sub (sub.id)}
					<li class="flex flex-wrap items-center gap-3 py-2">
						<span class="flex-1 text-sm text-stone-800">
							{sub.name}
							{#if !sub.isActive}<Badge>{t('Inactiva', 'Inactive')}</Badge>{/if}
							<span class="text-xs text-stone-500"
								>· {sub.productCount} {t('producto(s)', 'product(s)')}</span
							>
						</span>
						{#if canManage}
							<form method="post" action="?/updateSub" use:enhance>
								<input type="hidden" name="id" value={sub.id} />
								<input type="hidden" name="isActive" value={String(!sub.isActive)} />
								<Button type="submit" variant="ghost"
									>{sub.isActive ? t('Desactivar', 'Deactivate') : t('Activar', 'Activate')}</Button
								>
							</form>
							{#if sub.productCount === 0}
								<form method="post" action="?/removeSub" use:enhance>
									<input type="hidden" name="id" value={sub.id} />
									<ConfirmButton
										message={t(
											`¿Eliminar la subcategoría «${sub.name}»?`,
											`Delete the subcategory “${sub.name}”?`
										)}
										confirmLabel={t('Eliminar', 'Delete')}
									>
										{t('Eliminar', 'Delete')}
									</ConfirmButton>
								</form>
							{/if}
						{/if}
					</li>
				{/each}
			</ul>
		{/if}
	</section>

	{#if canManage && category.productCount === 0}
		<form method="post" action="?/remove" use:enhance>
			<ConfirmButton
				message={t(
					`¿Eliminar la categoría «${category.name}» y sus subcategorías?`,
					`Delete the category “${category.name}” and its subcategories?`
				)}
				confirmLabel={t('Eliminar', 'Delete')}
			>
				{t('Eliminar categoría', 'Delete category')}
			</ConfirmButton>
		</form>
	{/if}
</div>
