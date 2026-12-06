<script lang="ts">
	import { t } from '#lib/i18n.ts';
	import { enhance } from '$app/forms';
	import PageHeading from '#lib/components/PageHeading.svelte';
	import Alert from '#lib/components/ui/Alert.svelte';
	import Badge from '#lib/components/ui/Badge.svelte';
	import Button from '#lib/components/ui/Button.svelte';
	import { can } from '#lib/utils/labels.ts';
	import type { PageProps } from './$types';

	let { data, form }: PageProps = $props();
	const canManage = $derived(can(data.staff, 'billing.manage'));
	const percent = (rate: string) => String(Number((Number(rate) * 100).toFixed(2)));
	const field =
		'rounded-lg border-stone-300 text-sm shadow-sm focus:border-brand-600 focus:ring-brand-600';
	const keep =
		() =>
		async ({ update }: { update: (o: { reset: boolean }) => Promise<void> }) =>
			update({ reset: false });
</script>

<PageHeading
	title={t('Impuestos', 'Taxes')}
	description={t(
		'Los precios incluyen IVA (D1). Cada pedido guarda la tasa aplicada: un cambio solo afecta las ventas siguientes.',
		'Prices include VAT (D1). Each order stores the rate applied: a change only affects later sales.'
	)}
/>

<div class="flex max-w-4xl flex-col gap-4">
	<Alert variant="success" messages={form && 'success' in form ? form.success : undefined} />
	<Alert variant="error" messages={form && 'messages' in form ? form.messages : undefined} />

	{#each data.rates as rate (rate.id)}
		<form
			method="post"
			action="?/update"
			class="card grid gap-3 p-4 text-sm sm:grid-cols-6 sm:items-end"
			use:enhance={keep}
		>
			<input type="hidden" name="id" value={rate.id} />
			<div class="sm:col-span-1">
				<p class="font-mono text-xs text-stone-500">{rate.code}</p>
				<div class="flex gap-1">
					{#if rate.isDefault}<Badge tone="info">{t('Predeterminada', 'Default')}</Badge>{/if}
					{#if !rate.isActive}<Badge>{t('Inactiva', 'Inactive')}</Badge>{/if}
				</div>
				<p class="text-xs text-stone-500">{rate.productCount} {t('producto(s)', 'product(s)')}</p>
			</div>
			<label class="flex flex-col gap-1 sm:col-span-2">
				<span class="font-medium text-stone-700">{t('Nombre', 'Name')}</span>
				<input
					name="name"
					required
					maxlength={100}
					value={rate.name}
					disabled={!canManage}
					class={field}
				/>
			</label>
			<label class="flex flex-col gap-1">
				<span class="font-medium text-stone-700">{t('Tasa (%)', 'Rate (%)')}</span>
				<input
					name="ratePercent"
					required
					pattern={'\\d{1,2}(\\.\\d{1,2})?'}
					value={percent(rate.rate)}
					disabled={!canManage}
					class={field}
				/>
			</label>
			<div class="flex flex-col gap-1">
				<label class="flex items-center gap-2"
					><input
						type="checkbox"
						name="isActive"
						checked={rate.isActive}
						disabled={!canManage}
						class="rounded border-stone-300 text-brand-700"
					/>
					{t('Activa', 'Active')}</label
				>
				<label class="flex items-center gap-2"
					><input
						type="checkbox"
						name="isDefault"
						checked={rate.isDefault}
						disabled={!canManage || rate.isDefault}
						class="rounded border-stone-300 text-brand-700"
					/>
					{t('Predeterminada', 'Default')}</label
				>
			</div>
			{#if canManage}<Button type="submit" variant="secondary">{t('Guardar', 'Save')}</Button>{/if}
		</form>
	{/each}

	{#if canManage}
		<form
			method="post"
			action="?/create"
			class="card grid gap-3 p-4 text-sm sm:grid-cols-5 sm:items-end"
			use:enhance
		>
			<h2 class="font-semibold text-stone-900 sm:col-span-5">{t('Nueva tasa', 'New rate')}</h2>
			<label class="flex flex-col gap-1">
				<span class="font-medium text-stone-700">{t('Código', 'Code')}</span>
				<input name="code" required pattern={'[A-Za-z0-9_]{2,20}'} class={field} />
			</label>
			<label class="flex flex-col gap-1 sm:col-span-2">
				<span class="font-medium text-stone-700">{t('Nombre', 'Name')}</span>
				<input name="name" required maxlength={100} class={field} />
			</label>
			<label class="flex flex-col gap-1">
				<span class="font-medium text-stone-700">{t('Tasa (%)', 'Rate (%)')}</span>
				<input name="ratePercent" required pattern={'\\d{1,2}(\\.\\d{1,2})?'} class={field} />
			</label>
			<label class="flex items-center gap-2"
				><input type="checkbox" name="isDefault" class="rounded border-stone-300 text-brand-700" />
				{t('Predeterminada', 'Default')}</label
			>
			<div class="sm:col-span-5">
				<Button type="submit">{t('Agregar tasa', 'Add rate')}</Button>
			</div>
		</form>
	{/if}
</div>
