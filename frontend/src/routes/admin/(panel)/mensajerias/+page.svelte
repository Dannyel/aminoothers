<script lang="ts">
	import { t } from '#lib/i18n.ts';
	import { resolve } from '$app/paths';
	import CourierForm from '#lib/components/admin/CourierForm.svelte';
	import PageHeading from '#lib/components/PageHeading.svelte';
	import Alert from '#lib/components/ui/Alert.svelte';
	import Badge from '#lib/components/ui/Badge.svelte';
	import EmptyState from '#lib/components/ui/EmptyState.svelte';
	import type { PageProps } from './$types';

	let { data, form }: PageProps = $props();
</script>

<PageHeading
	title={t('Mensajerías', 'Couriers')}
	description={t(
		'Empresas que entregan los pedidos. El seguimiento se registra manualmente.',
		'Companies that deliver orders. Tracking is recorded manually.'
	)}
/>

<div class="flex flex-col gap-6">
	{#if data.rows.length === 0}
		<EmptyState title={t('Aún no hay mensajerías', 'No couriers yet')}>
			{t(
				'Registre al menos una mensajería para poder despachar pedidos.',
				'Add at least one courier to be able to dispatch orders.'
			)}
		</EmptyState>
	{:else}
		<div class="card overflow-x-auto">
			<table class="min-w-full divide-y divide-stone-200 text-sm">
				<thead
					class="bg-stone-50 text-left text-xs font-medium tracking-wide text-stone-500 uppercase"
				>
					<tr>
						<th class="px-4 py-3">{t('Nombre', 'Name')}</th>
						<th class="px-4 py-3">{t('Teléfono', 'Phone')}</th>
						<th class="px-4 py-3">{t('Rastreo en línea', 'Online tracking')}</th>
						<th class="px-4 py-3">{t('Estado', 'Status')}</th>
					</tr>
				</thead>
				<tbody class="divide-y divide-stone-100">
					{#each data.rows as c (c.id)}
						<tr>
							<td class="px-4 py-3">
								<a
									href={resolve(`admin/mensajerias/${c.id}`)}
									class="text-brand-800 hover:underline">{c.name}</a
								>
							</td>
							<td class="px-4 py-3">{c.phone ?? '—'}</td>
							<td class="px-4 py-3">{c.trackingUrlTemplate ? t('Sí', 'Yes') : t('No', 'No')}</td>
							<td class="px-4 py-3">
								<Badge tone={c.isActive ? 'success' : 'neutral'}
									>{c.isActive ? t('Activa', 'Active') : t('Inactiva', 'Inactive')}</Badge
								>
							</td>
						</tr>
					{/each}
				</tbody>
			</table>
		</div>
	{/if}
	<section class="flex flex-col gap-3">
		<h2 class="font-semibold text-stone-900">{t('Nueva mensajería', 'New courier')}</h2>
		<Alert variant="success" messages={form && 'success' in form ? form.success : undefined} />
		<Alert variant="error" messages={form && 'messages' in form ? form.messages : undefined} />
		<CourierForm action="?/create" submitLabel={t('Agregar', 'Add')} />
	</section>
</div>
