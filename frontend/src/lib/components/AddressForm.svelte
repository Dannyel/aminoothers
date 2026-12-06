<script lang="ts">
	import { t } from '#lib/i18n.ts';
	import { resolve } from '$app/paths';
	import { enhance } from '$app/forms';
	import type { Address, AddressInput } from '#lib/api/types.ts';
	import Alert from '#lib/components/ui/Alert.svelte';
	import Button from '#lib/components/ui/Button.svelte';
	import SelectField from '#lib/components/ui/SelectField.svelte';
	import TextField from '#lib/components/ui/TextField.svelte';

	let {
		departments,
		address,
		messages,
		submitLabel,
		showDefault = false
	}: {
		departments: readonly string[];
		address?: Partial<Address | AddressInput>;
		messages?: string[];
		submitLabel: string;
		showDefault?: boolean;
	} = $props();

	let submitting = $state(false);
	const departmentOptions = $derived(departments.map((d) => ({ value: d, label: d })));
</script>

<form
	method="post"
	class="card flex flex-col gap-4 p-6"
	use:enhance={() => {
		submitting = true;
		return async ({ update }) => {
			await update({ reset: false });
			submitting = false;
		};
	}}
>
	<Alert variant="error" {messages} />
	<div class="grid gap-4 sm:grid-cols-2">
		<TextField
			label={t('Nombre de la dirección', 'Address name')}
			name="label"
			required
			maxlength={50}
			placeholder={t('Casa, Trabajo…', 'Home, Work…')}
			value={address?.label ?? ''}
		/>
		<TextField
			label={t('Quién recibe', 'Recipient')}
			name="recipientName"
			required
			maxlength={150}
			autocomplete="name"
			value={address?.recipientName ?? ''}
		/>
		<TextField
			label={t('Teléfono de contacto', 'Contact phone')}
			name="phone"
			type="tel"
			required
			autocomplete="tel"
			value={address?.phone ?? ''}
		/>
		<SelectField
			label={t('Departamento', 'Department')}
			name="department"
			required
			placeholder={t('Seleccione…', 'Select…')}
			options={departmentOptions}
			value={address?.department ?? ''}
		/>
		<TextField
			label={t('Municipio', 'Municipality')}
			name="municipality"
			required
			maxlength={100}
			value={address?.municipality ?? ''}
		/>
		<TextField label={t('Zona', 'Zone')} name="zone" maxlength={20} value={address?.zone ?? ''} />
	</div>
	<TextField
		label={t('Dirección', 'Address')}
		name="addressLine1"
		required
		maxlength={200}
		autocomplete="address-line1"
		placeholder={t('Calle, avenida, número de casa', 'Street, avenue, house number')}
		value={address?.addressLine1 ?? ''}
	/>
	<TextField
		label={t('Complemento', 'Address line 2')}
		name="addressLine2"
		maxlength={200}
		autocomplete="address-line2"
		placeholder={t('Colonia, edificio, apartamento', 'Neighborhood, building, apartment')}
		value={address?.addressLine2 ?? ''}
	/>
	<TextField
		label={t('Referencias para el mensajero', 'Directions for the courier')}
		name="reference"
		maxlength={300}
		value={address?.reference ?? ''}
	/>
	{#if showDefault}
		<label class="flex items-center gap-2 text-sm text-stone-700">
			<input
				type="checkbox"
				name="isDefault"
				class="rounded border-stone-300 text-brand-700 focus:ring-brand-600"
			/>
			{t('Usar como dirección predeterminada', 'Use as default address')}
		</label>
	{/if}
	<div class="flex gap-2">
		<Button type="submit" loading={submitting}>{submitLabel}</Button>
		<a
			href={resolve('cuenta/direcciones')}
			class="rounded-lg px-4 py-2 text-sm text-stone-700 hover:bg-stone-100"
			>{t('Cancelar', 'Cancel')}</a
		>
	</div>
</form>
