<script lang="ts">
	import { t } from '#lib/i18n.ts';
	import { untrack } from 'svelte';
	import { SvelteSet } from 'svelte/reactivity';
	import { enhance } from '$app/forms';
	import type { ProductOption, Promotion } from '#lib/api/types.ts';
	import Button from '#lib/components/ui/Button.svelte';
	import TextField from '#lib/components/ui/TextField.svelte';

	let {
		promotion,
		products,
		action,
		submitLabel
	}: {
		promotion?: Promotion;
		products: ProductOption[];
		action: string;
		submitLabel: string;
	} = $props();

	/** ISO → valor de datetime-local en la hora de Guatemala. */
	const local = (iso: string | undefined) =>
		iso
			? new Intl.DateTimeFormat('sv-SE', {
					timeZone: 'America/Guatemala',
					dateStyle: 'short',
					timeStyle: 'short'
				})
					.format(new Date(iso))
					.replace(' ', 'T')
			: '';

	let filter = $state('');
	// Selección editable a partir de los productos guardados al abrir el formulario.
	const selected = new SvelteSet(untrack(() => promotion?.products.map((p) => p.id) ?? []));
	const visible = $derived(
		products.filter((p) => `${p.name} ${p.sku}`.toLowerCase().includes(filter.trim().toLowerCase()))
	);
	const toggle = (id: string, on: boolean) => {
		if (on) selected.add(id);
		else selected.delete(id);
	};
	const field =
		'rounded-lg border-stone-300 text-sm shadow-sm focus:border-brand-600 focus:ring-brand-600';
</script>

<form
	method="post"
	{action}
	class="card grid gap-4 p-6 sm:grid-cols-2"
	use:enhance={() =>
		async ({ update }) =>
			update({ reset: false })}
>
	<TextField
		label={t('Nombre', 'Name')}
		name="name"
		required
		maxlength={150}
		value={promotion?.name ?? ''}
	/>
	<TextField
		label={t('Descripción', 'Description')}
		name="description"
		maxlength={500}
		value={promotion?.description ?? ''}
	/>
	<label class="flex flex-col gap-1 text-sm">
		<span class="font-medium text-stone-700">{t('Tipo', 'Type')}</span>
		<select name="type" value={promotion?.type ?? 'PERCENTAGE'} class={field}>
			<option value="PERCENTAGE">{t('Porcentaje', 'Percentage')}</option>
			<option value="FIXED_AMOUNT"
				>{t('Monto fijo por unidad (Q)', 'Fixed amount per unit (Q)')}</option
			>
		</select>
	</label>
	<TextField
		label={t('Valor', 'Value')}
		name="value"
		required
		inputmode="decimal"
		pattern={'\\d{1,10}(\\.\\d{1,2})?'}
		hint={t(
			'Porcentaje (1 a 100) o quetzales por unidad, menor que el precio.',
			'Percentage (1 to 100) or quetzales per unit, less than the price.'
		)}
		value={promotion?.value ?? ''}
	/>
	<TextField
		label={t('Inicio (hora de Guatemala)', 'Start (Guatemala time)')}
		name="startsAt"
		type="datetime-local"
		required
		value={local(promotion?.startsAt)}
	/>
	<TextField
		label={t('Fin (hora de Guatemala)', 'End (Guatemala time)')}
		name="endsAt"
		type="datetime-local"
		required
		value={local(promotion?.endsAt)}
	/>
	<label class="flex items-center gap-2 text-sm text-stone-700 sm:col-span-2">
		<input
			type="checkbox"
			name="isActive"
			checked={promotion?.isActive ?? true}
			class="rounded border-stone-300 text-brand-700 focus:ring-brand-600"
		/>
		{t('Activa', 'Active')}
	</label>

	<fieldset class="flex flex-col gap-2 sm:col-span-2">
		<legend class="text-sm font-medium text-stone-700">
			{t('Productos participantes', 'Participating products')} ({selected.size})
		</legend>
		<input
			type="search"
			bind:value={filter}
			placeholder={t('Filtrar por nombre o SKU', 'Filter by name or SKU')}
			class={field}
		/>
		<div class="max-h-72 overflow-y-auto rounded-lg border border-stone-200 p-2">
			{#each products as p (p.id)}
				<label class="flex items-center gap-2 py-1 text-sm {visible.includes(p) ? '' : 'hidden'}">
					<input
						type="checkbox"
						name="productIds"
						value={p.id}
						checked={selected.has(p.id)}
						onchange={(e) => toggle(p.id, e.currentTarget.checked)}
						class="rounded border-stone-300 text-brand-700 focus:ring-brand-600"
					/>
					{p.name} <span class="text-stone-500">{p.sku}</span>
				</label>
			{/each}
		</div>
		<p class="text-xs text-stone-500">
			{t(
				'Si un producto tiene varias promociones vigentes se aplica solo la de mayor descuento.',
				'If a product has several active promotions, only the one with the largest discount applies.'
			)}
		</p>
	</fieldset>
	<div class="sm:col-span-2"><Button type="submit">{submitLabel}</Button></div>
</form>
