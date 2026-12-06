<script lang="ts">
	import { t } from '#lib/i18n.ts';
	import { resolve } from '$app/paths';
	import { enhance } from '$app/forms';
	import PageHeading from '#lib/components/PageHeading.svelte';
	import Alert from '#lib/components/ui/Alert.svelte';
	import Badge from '#lib/components/ui/Badge.svelte';
	import Button from '#lib/components/ui/Button.svelte';
	import ConfirmButton from '#lib/components/ui/ConfirmButton.svelte';
	import EmptyState from '#lib/components/ui/EmptyState.svelte';
	import type { PageProps } from './$types';

	let { data, form }: PageProps = $props();
	const MAX_ADDRESSES = 10;
</script>

<PageHeading title={t('Direcciones de entrega', 'Delivery addresses')}>
	{#snippet actions()}
		{#if data.addresses.length < MAX_ADDRESSES}
			<a
				href={resolve('cuenta/direcciones/nueva')}
				class="rounded-lg bg-brand-700 px-4 py-2 text-sm font-medium text-white hover:bg-brand-800"
				>{t('Agregar dirección', 'Add address')}</a
			>
		{/if}
	{/snippet}
</PageHeading>

<div class="flex flex-col gap-4">
	<Alert variant="success" messages={form && 'success' in form ? form.success : undefined} />
	<Alert variant="error" messages={form && 'messages' in form ? form.messages : undefined} />

	{#if data.addresses.length === 0}
		<EmptyState
			title={t('Aún no tiene direcciones registradas', "You don't have any saved addresses yet")}
		>
			{t(
				'Agregue una dirección para recibir sus pedidos.',
				'Add an address to receive your orders.'
			)}
		</EmptyState>
	{:else}
		<ul class="grid gap-4 sm:grid-cols-2">
			{#each data.addresses as address (address.id)}
				<li class="card flex flex-col gap-3 p-4">
					<div class="flex items-center justify-between gap-2">
						<p class="font-medium text-stone-900">{address.label}</p>
						{#if address.isDefault}<Badge tone="info">{t('Predeterminada', 'Default')}</Badge>{/if}
					</div>
					<address class="text-sm text-stone-600 not-italic">
						{address.recipientName} · {address.phone}<br />
						{address.addressLine1}{address.addressLine2 ? `, ${address.addressLine2}` : ''}<br />
						{address.zone ? `${t('Zona', 'Zone')} ${address.zone}, ` : ''}{address.municipality}, {address.department}
						{#if address.reference}<br /><span class="text-stone-500">{address.reference}</span
							>{/if}
					</address>
					<div class="mt-auto flex flex-wrap gap-2">
						<a
							href={resolve(`cuenta/direcciones/${address.id}`)}
							class="rounded-lg border border-stone-300 px-3 py-1.5 text-sm hover:bg-stone-50"
							>{t('Editar', 'Edit')}</a
						>
						{#if !address.isDefault}
							<form method="post" action="?/setDefault" use:enhance>
								<input type="hidden" name="id" value={address.id} />
								<Button type="submit" variant="ghost"
									>{t('Usar como predeterminada', 'Set as default')}</Button
								>
							</form>
						{/if}
						<form method="post" action="?/remove" use:enhance>
							<input type="hidden" name="id" value={address.id} />
							<ConfirmButton
								message={t(
									`¿Eliminar la dirección «${address.label}»?`,
									`Delete the address “${address.label}”?`
								)}
								confirmLabel={t('Eliminar', 'Delete')}
							>
								{t('Eliminar', 'Delete')}
							</ConfirmButton>
						</form>
					</div>
				</li>
			{/each}
		</ul>
	{/if}
</div>
