<script lang="ts">
	import { t } from '#lib/i18n.ts';
	import { resolve } from '$app/paths';
	import ShippingMethodForm from '#lib/components/admin/ShippingMethodForm.svelte';
	import PageHeading from '#lib/components/PageHeading.svelte';
	import Alert from '#lib/components/ui/Alert.svelte';
	import Badge from '#lib/components/ui/Badge.svelte';
	import EmptyState from '#lib/components/ui/EmptyState.svelte';
	import { deliveryEstimate, formatMoney } from '#lib/utils/labels.ts';
	import type { PageProps } from './$types';

	let { data, form }: PageProps = $props();
</script>

<PageHeading
	title={t('Métodos de envío', 'Shipping methods')}
	description={t(
		'Tarifa fija por método (IVA incluido). Las mensajerías y guías se gestionan con los pedidos.',
		'Flat rate per method (VAT included). Couriers and tracking numbers are managed with the orders.'
	)}
/>

<div class="flex flex-col gap-6">
	{#if data.methods.length === 0}
		<EmptyState title={t('Aún no hay métodos de envío', 'No shipping methods yet')}>
			{t(
				'Sin métodos de envío activos los clientes no pueden finalizar compras.',
				'Without active shipping methods, customers cannot check out.'
			)}
		</EmptyState>
	{:else}
		<div class="card overflow-x-auto">
			<table class="min-w-full divide-y divide-stone-200 text-sm">
				<thead
					class="bg-stone-50 text-left text-xs font-medium tracking-wide text-stone-500 uppercase"
				>
					<tr>
						<th class="px-4 py-3">{t('Método', 'Method')}</th>
						<th class="px-4 py-3 text-right">{t('Costo', 'Cost')}</th>
						<th class="px-4 py-3">{t('Entrega', 'Delivery')}</th>
						<th class="px-4 py-3">{t('Contra entrega', 'Cash on delivery')}</th>
						<th class="px-4 py-3">{t('Estado', 'Status')}</th>
					</tr>
				</thead>
				<tbody class="divide-y divide-stone-100">
					{#each data.methods as m (m.id)}
						<tr>
							<td class="px-4 py-3">
								<a
									href={resolve(`admin/metodos-envio/${m.id}`)}
									class="text-brand-800 hover:underline">{m.name}</a
								>
								{#if m.coverageNote}<p class="text-stone-500">{m.coverageNote}</p>{/if}
							</td>
							<td class="px-4 py-3 text-right">{formatMoney(m.cost)}</td>
							<td class="px-4 py-3"
								>{deliveryEstimate(m.estimatedDaysMin, m.estimatedDaysMax) ?? '—'}</td
							>
							<td class="px-4 py-3">{m.allowsCashOnDelivery ? t('Sí', 'Yes') : t('No', 'No')}</td>
							<td class="px-4 py-3">
								<Badge tone={m.isActive ? 'success' : 'neutral'}
									>{m.isActive ? t('Activo', 'Active') : t('Inactivo', 'Inactive')}</Badge
								>
							</td>
						</tr>
					{/each}
				</tbody>
			</table>
		</div>
	{/if}

	<section class="flex flex-col gap-3">
		<h2 class="font-semibold text-stone-900">
			{t('Nuevo método de envío', 'New shipping method')}
		</h2>
		<Alert variant="success" messages={form && 'success' in form ? form.success : undefined} />
		<Alert variant="error" messages={form && 'messages' in form ? form.messages : undefined} />
		<ShippingMethodForm
			couriers={data.couriers}
			action="?/create"
			submitLabel={t('Agregar', 'Add')}
		/>
	</section>
</div>
