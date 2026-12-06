<script lang="ts">
	import { t } from '#lib/i18n.ts';
	import { enhance } from '$app/forms';
	import type { Courier, ShippingMethod } from '#lib/api/types.ts';
	import Button from '#lib/components/ui/Button.svelte';
	import TextField from '#lib/components/ui/TextField.svelte';

	let {
		method,
		couriers,
		action,
		submitLabel
	}: {
		method?: Partial<ShippingMethod>;
		couriers: Courier[];
		action: string;
		submitLabel: string;
	} = $props();
</script>

<form
	method="post"
	{action}
	class="card grid gap-4 p-6 sm:grid-cols-2"
	use:enhance={() =>
		async ({ update }) =>
			update({ reset: !method?.id })}
>
	<TextField
		label={t('Nombre', 'Name')}
		name="name"
		required
		maxlength={100}
		value={method?.name ?? ''}
	/>
	<TextField
		label={t('Costo para el cliente (Q, IVA incluido)', 'Cost to customer (Q, VAT included)')}
		name="cost"
		required
		inputmode="decimal"
		pattern={'\\d{1,10}(\\.\\d{1,2})?'}
		hint={t('0 para envío gratis.', '0 for free shipping.')}
		value={method?.cost ?? ''}
	/>
	<div class="sm:col-span-2">
		<TextField
			label={t('Descripción', 'Description')}
			name="description"
			maxlength={300}
			value={method?.description ?? ''}
		/>
	</div>
	<TextField
		label={t('Entrega mínima (días hábiles)', 'Minimum delivery (business days)')}
		name="estimatedDaysMin"
		type="number"
		min={0}
		max={60}
		value={method?.estimatedDaysMin ?? ''}
	/>
	<TextField
		label={t('Entrega máxima (días hábiles)', 'Maximum delivery (business days)')}
		name="estimatedDaysMax"
		type="number"
		min={0}
		max={60}
		value={method?.estimatedDaysMax ?? ''}
	/>
	<div class="sm:col-span-2">
		<TextField
			label={t('Cobertura', 'Coverage')}
			name="coverageNote"
			maxlength={300}
			hint={t(
				'Por ejemplo: «Ciudad de Guatemala, Mixco y Villa Nueva».',
				'For example: “Guatemala City, Mixco and Villa Nueva”.'
			)}
			value={method?.coverageNote ?? ''}
		/>
	</div>
	<label class="flex flex-col gap-1 text-sm">
		<span class="font-medium text-stone-700">{t('Mensajería habitual', 'Usual courier')}</span>
		<select
			name="courierId"
			value={method?.courierId ?? ''}
			class="rounded-lg border-stone-300 text-sm shadow-sm focus:border-brand-600 focus:ring-brand-600"
		>
			<option value="">{t('Sin asignar', 'Unassigned')}</option>
			{#each couriers as c (c.id)}<option value={c.id}>{c.name}</option>{/each}
		</select>
	</label>
	<TextField
		label={t('Orden', 'Sort order')}
		name="sortOrder"
		type="number"
		min={0}
		max={1000}
		value={method?.sortOrder ?? 0}
	/>
	<div class="flex flex-col justify-end gap-2 text-sm text-stone-700">
		<label class="flex items-center gap-2">
			<input
				type="checkbox"
				name="allowsCashOnDelivery"
				checked={method?.allowsCashOnDelivery ?? true}
				class="rounded border-stone-300 text-brand-700 focus:ring-brand-600"
			/>
			{t('Admite pago contra entrega', 'Allows cash on delivery')}
		</label>
		<label class="flex items-center gap-2">
			<input
				type="checkbox"
				name="isActive"
				checked={method?.isActive ?? true}
				class="rounded border-stone-300 text-brand-700 focus:ring-brand-600"
			/>
			{t('Disponible en la tienda', 'Available in the store')}
		</label>
	</div>
	<div class="sm:col-span-2">
		<Button type="submit">{submitLabel}</Button>
	</div>
</form>
