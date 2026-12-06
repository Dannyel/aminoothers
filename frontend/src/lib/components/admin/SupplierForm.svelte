<script lang="ts">
	import { t } from '#lib/i18n.ts';
	import { enhance } from '$app/forms';
	import type { Supplier } from '#lib/api/types.ts';
	import Button from '#lib/components/ui/Button.svelte';
	import TextField from '#lib/components/ui/TextField.svelte';

	let {
		supplier,
		action,
		submitLabel,
		disabled = false
	}: {
		supplier?: Partial<Supplier>;
		action: string;
		submitLabel: string;
		disabled?: boolean;
	} = $props();
</script>

<form
	method="post"
	{action}
	class="card grid gap-4 p-6 sm:grid-cols-2"
	use:enhance={() =>
		async ({ update }) =>
			update({ reset: false })}
>
	<fieldset class="contents" {disabled}>
		<div class="sm:col-span-2">
			<TextField
				label={t('Nombre o razón social', 'Name or company name')}
				name="name"
				required
				maxlength={200}
				value={supplier?.name ?? ''}
			/>
		</div>
		<TextField label="NIT" name="taxId" value={supplier?.taxId ?? ''} />
		<TextField
			label={t('Contacto', 'Contact')}
			name="contactName"
			maxlength={150}
			value={supplier?.contactName ?? ''}
		/>
		<TextField
			label={t('Teléfono', 'Phone')}
			name="phone"
			type="tel"
			value={supplier?.phone ?? ''}
		/>
		<TextField
			label={t('Correo', 'Email')}
			name="email"
			type="email"
			value={supplier?.email ?? ''}
		/>
		<div class="sm:col-span-2">
			<TextField
				label={t('Dirección', 'Address')}
				name="address"
				maxlength={300}
				value={supplier?.address ?? ''}
			/>
		</div>
		<div class="sm:col-span-2">
			<TextField
				label={t('Notas', 'Notes')}
				name="notes"
				maxlength={1000}
				value={supplier?.notes ?? ''}
			/>
		</div>
		{#if supplier?.id}
			<label class="flex items-center gap-2 text-sm text-stone-700">
				<input
					type="checkbox"
					name="isActive"
					checked={supplier.isActive}
					class="rounded border-stone-300 text-brand-700 focus:ring-brand-600"
				/>
				{t('Activo', 'Active')}
			</label>
		{/if}
	</fieldset>
	{#if !disabled}<div class="sm:col-span-2"><Button type="submit">{submitLabel}</Button></div>{/if}
</form>
