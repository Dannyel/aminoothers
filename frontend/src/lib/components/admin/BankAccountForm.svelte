<script lang="ts">
	import { t } from '#lib/i18n.ts';
	import { enhance } from '$app/forms';
	import type { BankAccount } from '#lib/api/types.ts';
	import Button from '#lib/components/ui/Button.svelte';
	import TextField from '#lib/components/ui/TextField.svelte';

	let {
		account,
		action,
		submitLabel
	}: { account?: Partial<BankAccount>; action: string; submitLabel: string } = $props();
</script>

<form
	method="post"
	{action}
	class="card grid gap-4 p-6 sm:grid-cols-2"
	use:enhance={() =>
		async ({ update }) =>
			update({ reset: !account?.id })}
>
	<TextField
		label={t('Banco', 'Bank')}
		name="bankName"
		required
		maxlength={100}
		value={account?.bankName ?? ''}
	/>
	<TextField
		label={t('Número de cuenta', 'Account number')}
		name="accountNumber"
		required
		maxlength={50}
		pattern={'[0-9-]{4,50}'}
		value={account?.accountNumber ?? ''}
	/>
	<TextField
		label={t('Tipo de cuenta', 'Account type')}
		name="accountType"
		required
		maxlength={30}
		hint={t('Monetaria, ahorro…', 'Checking, savings…')}
		value={account?.accountType ?? ''}
	/>
	<TextField
		label={t('Titular', 'Account holder')}
		name="accountHolder"
		required
		maxlength={150}
		value={account?.accountHolder ?? ''}
	/>
	<div class="sm:col-span-2">
		<TextField
			label={t('Instrucciones para el cliente', 'Instructions for the customer')}
			name="instructions"
			maxlength={500}
			value={account?.instructions ?? ''}
		/>
	</div>
	<TextField
		label={t('Orden', 'Sort order')}
		name="sortOrder"
		type="number"
		min={0}
		max={1000}
		value={account?.sortOrder ?? 0}
	/>
	<label class="flex items-end gap-2 text-sm text-stone-700">
		<input
			type="checkbox"
			name="isActive"
			checked={account?.isActive ?? true}
			class="rounded border-stone-300 text-brand-700 focus:ring-brand-600"
		/>
		{t('Visible para los clientes', 'Visible to customers')}
	</label>
	<div class="sm:col-span-2"><Button type="submit">{submitLabel}</Button></div>
</form>
