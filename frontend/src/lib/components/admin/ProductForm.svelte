<script lang="ts">
	import { t } from '#lib/i18n.ts';
	import { untrack } from 'svelte';
	import { enhance } from '$app/forms';
	import type { CatalogOption, ProductDetail, SaleCondition } from '#lib/api/types.ts';
	import type { ProductFormOptions } from '#lib/server/products.ts';
	import Alert from '#lib/components/ui/Alert.svelte';
	import Button from '#lib/components/ui/Button.svelte';
	import SelectField from '#lib/components/ui/SelectField.svelte';
	import TextField from '#lib/components/ui/TextField.svelte';
	import { SALE_CONDITION_LABELS } from '#lib/utils/labels.ts';

	let {
		options,
		product,
		messages,
		action,
		submitLabel,
		disabled = false
	}: {
		options: ProductFormOptions;
		product?: ProductDetail;
		messages?: string[];
		action?: string;
		submitLabel: string;
		disabled?: boolean;
	} = $props();

	const isNew = $derived(!product);
	// Valores iniciales editables: el formulario los cambia sin tocar la prop.
	let categoryId = $state(untrack(() => product?.category.id ?? ''));
	let saleCondition = $state<SaleCondition>(untrack(() => product?.saleCondition ?? 'OTC'));
	let submitting = $state(false);

	const subcategories = $derived(
		options.categories.find((c) => c.id === categoryId)?.subcategories.filter((s) => s.isActive) ??
			[]
	);
	const toOptions = (items: CatalogOption[]) => items.map((i) => ({ value: i.id, label: i.name }));
	const selectedIngredients = $derived(new Set(product?.activeIngredients.map((a) => a.id)));
	const selectedTags = $derived(new Set(product?.tags.map((t) => t.id)));
	const defaultTax = $derived(
		product?.taxRate.id ?? options.taxRates.find((r) => r.isDefault)?.id ?? ''
	);
	const saleConditionOptions = Object.entries(SALE_CONDITION_LABELS).map(([value, label]) => ({
		value,
		label
	}));
	const selectClass =
		'rounded-lg border-stone-300 text-sm shadow-sm focus:border-brand-600 focus:ring-brand-600';
</script>

<form
	method="post"
	{action}
	class="flex flex-col gap-6"
	use:enhance={() => {
		submitting = true;
		return async ({ update }) => {
			await update({ reset: false });
			submitting = false;
		};
	}}
>
	<Alert variant="error" {messages} />
	<fieldset class="card grid gap-4 p-6 sm:grid-cols-2" {disabled}>
		<legend class="px-1 font-medium text-stone-900">{t('Identificación', 'Identification')}</legend>
		<TextField
			label="SKU"
			name="sku"
			required={isNew}
			readonly={!isNew}
			maxlength={50}
			value={product?.sku ?? ''}
			hint={isNew
				? t(
						'Letras, números, punto y guiones. No se puede cambiar después.',
						'Letters, numbers, dots and hyphens. Cannot be changed later.'
					)
				: undefined}
		/>
		<TextField
			label={t('Código de barras', 'Barcode')}
			name="barcode"
			maxlength={50}
			value={product?.barcode ?? ''}
		/>
		<div class="sm:col-span-2">
			<TextField
				label={t('Nombre comercial', 'Trade name')}
				name="name"
				required
				maxlength={200}
				value={product?.name ?? ''}
			/>
		</div>
		<div class="sm:col-span-2">
			<TextField
				label={t('Descripción corta', 'Short description')}
				name="shortDescription"
				maxlength={300}
				value={product?.shortDescription ?? ''}
			/>
		</div>
		<label class="flex flex-col gap-1 text-sm sm:col-span-2">
			<span class="font-medium text-stone-700">{t('Descripción completa', 'Full description')}</span
			>
			<textarea
				name="description"
				rows="5"
				maxlength={10000}
				class="rounded-lg border-stone-300 text-sm shadow-sm focus:border-brand-600 focus:ring-brand-600"
				>{product?.description ?? ''}</textarea
			>
		</label>
	</fieldset>

	<fieldset class="card grid gap-4 p-6 sm:grid-cols-2" {disabled}>
		<legend class="px-1 font-medium text-stone-900">{t('Clasificación', 'Classification')}</legend>
		<SelectField
			label={t('Categoría', 'Category')}
			name="categoryId"
			required
			placeholder={t('Seleccione…', 'Select…')}
			options={options.categories.map((c) => ({ value: c.id, label: c.name }))}
			bind:value={categoryId}
		/>
		<SelectField
			label={t('Subcategoría', 'Subcategory')}
			name="subcategoryId"
			placeholder={t('Sin subcategoría', 'No subcategory')}
			options={subcategories.map((s) => ({ value: s.id, label: s.name }))}
			value={product?.subcategory?.id ?? ''}
		/>
		<SelectField
			label={t('Marca', 'Brand')}
			name="brandId"
			placeholder={t('Sin marca', 'No brand')}
			options={toOptions(options.brands)}
			value={product?.brand?.id ?? ''}
		/>
		<SelectField
			label={t('Fabricante', 'Manufacturer')}
			name="manufacturerId"
			placeholder={t('Sin fabricante', 'No manufacturer')}
			options={toOptions(options.manufacturers)}
			value={product?.manufacturer?.id ?? ''}
		/>
		<SelectField
			label={t('Presentación', 'Presentation')}
			name="presentationId"
			placeholder={t('Sin presentación', 'No presentation')}
			options={toOptions(options.presentations)}
			value={product?.presentation?.id ?? ''}
		/>
		<SelectField
			label={t('Concentración', 'Strength')}
			name="concentrationId"
			placeholder={t('Sin concentración', 'No strength')}
			options={toOptions(options.concentrations)}
			value={product?.concentration?.id ?? ''}
		/>
		<label class="flex flex-col gap-1 text-sm">
			<span class="font-medium text-stone-700">{t('Principios activos', 'Active ingredients')}</span
			>
			<select name="activeIngredientIds" multiple size="5" class={selectClass}>
				{#each options.activeIngredients as item (item.id)}
					<option value={item.id} selected={selectedIngredients.has(item.id)}>{item.name}</option>
				{/each}
			</select>
			<span class="text-xs text-stone-500"
				>{t(
					'Ctrl/Cmd + clic para elegir varios. Vacío si no aplica.',
					'Ctrl/Cmd + click to select several. Leave empty if not applicable.'
				)}</span
			>
		</label>
		<label class="flex flex-col gap-1 text-sm">
			<span class="font-medium text-stone-700">{t('Etiquetas', 'Tags')}</span>
			<select name="tagIds" multiple size="5" class={selectClass}>
				{#each options.tags as item (item.id)}
					<option value={item.id} selected={selectedTags.has(item.id)}>{item.name}</option>
				{/each}
			</select>
		</label>
	</fieldset>

	<fieldset class="card grid gap-4 p-6 sm:grid-cols-2" {disabled}>
		<legend class="px-1 font-medium text-stone-900"
			>{t('Información sanitaria', 'Health information')}</legend
		>
		<SelectField
			label={t('Condición de venta', 'Sale condition')}
			name="saleCondition"
			required
			options={saleConditionOptions}
			bind:value={saleCondition}
		/>
		<div class="text-sm text-stone-600 sm:self-end">
			{#if saleCondition !== 'OTC'}
				{t(
					'No se vende en línea en esta versión; se muestra como «no disponible en línea».',
					'Not sold online in this version; shown as “not available online”.'
				)}
			{/if}
		</div>
		<TextField
			label={t('Registro sanitario', 'Health registration')}
			name="sanitaryRegistration"
			maxlength={100}
			value={product?.sanitaryRegistration ?? ''}
		/>
		<TextField
			label={t('Vencimiento del registro', 'Registration expiry')}
			name="sanitaryRegistrationExpiresAt"
			type="date"
			value={product?.sanitaryRegistrationExpiresAt ?? ''}
		/>
	</fieldset>

	<fieldset class="card grid gap-4 p-6 sm:grid-cols-3" {disabled}>
		<legend class="px-1 font-medium text-stone-900"
			>{t('Precio e inventario', 'Price and inventory')}</legend
		>
		<TextField
			label={t('Precio de venta (Q, IVA incluido)', 'Sale price (Q, VAT included)')}
			name="price"
			required
			inputmode="decimal"
			value={product?.price ?? ''}
		/>
		<SelectField
			label={t('Impuesto', 'Tax')}
			name="taxRateId"
			required
			options={options.taxRates.map((r) => ({ value: r.id, label: r.name }))}
			value={defaultTax}
		/>
		<TextField
			label={t('Alerta de existencias bajas', 'Low stock alert')}
			name="lowStockThreshold"
			type="number"
			min={0}
			value={String(product?.lowStockThreshold ?? 0)}
		/>
		<label class="flex items-center gap-2 text-sm text-stone-700">
			<input
				type="checkbox"
				name="isActive"
				checked={product?.isActive ?? true}
				class="rounded border-stone-300 text-brand-700 focus:ring-brand-600"
			/>
			{t('Producto activo', 'Active product')}
		</label>
	</fieldset>

	{#if !disabled}
		<div><Button type="submit" loading={submitting}>{submitLabel}</Button></div>
	{/if}
</form>
