<script lang="ts">
	import { t } from '#lib/i18n.ts';
	import { resolve } from '$app/paths';
	import PageHeading from '#lib/components/PageHeading.svelte';
	import Badge from '#lib/components/ui/Badge.svelte';
	import EmptyState from '#lib/components/ui/EmptyState.svelte';
	import Pagination from '#lib/components/ui/Pagination.svelte';
	import type { ReturnStatus } from '#lib/api/types.ts';
	import {
		formatDateTime,
		formatMoney,
		formatOrderNumber,
		RETURN_STATUS_LABELS,
		RETURN_STATUS_TONES
	} from '#lib/utils/labels.ts';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
</script>

<PageHeading
	title={t('Devoluciones', 'Returns')}
	description={t(
		'Las unidades devueltas solo vuelven al inventario tras la inspección del responsable técnico.',
		'Returned units only go back into inventory after inspection by the technical lead.'
	)}
/>

<form method="get" class="mb-4 flex items-end gap-2">
	<label class="flex flex-col gap-1 text-sm">
		<span class="font-medium text-stone-700">{t('Estado', 'Status')}</span>
		<select
			name="status"
			value={data.status}
			onchange={(e) => e.currentTarget.form?.requestSubmit()}
			class="rounded-lg border-stone-300 text-sm shadow-sm focus:border-brand-600 focus:ring-brand-600"
		>
			<option value="">{t('Todos', 'All')}</option>
			{#each data.statuses as s (s)}<option value={s}
					>{RETURN_STATUS_LABELS[s as ReturnStatus]}</option
				>{/each}
		</select>
	</label>
	<noscript
		><button class="rounded-lg border border-stone-300 px-3 py-2 text-sm"
			>{t('Filtrar', 'Filter')}</button
		></noscript
	>
</form>

{#if data.returns.items.length === 0}
	<EmptyState title={t('No hay devoluciones', 'No returns')} />
{:else}
	<div class="card overflow-x-auto">
		<table class="min-w-full divide-y divide-stone-200 text-sm">
			<thead
				class="bg-stone-50 text-left text-xs font-medium tracking-wide text-stone-500 uppercase"
			>
				<tr>
					<th class="px-4 py-3">{t('Devolución', 'Return')}</th>
					<th class="px-4 py-3">{t('Pedido', 'Order')}</th>
					<th class="px-4 py-3">{t('Motivo', 'Reason')}</th>
					<th class="px-4 py-3">{t('Estado', 'Status')}</th>
					<th class="px-4 py-3 text-right">{t('Importe', 'Amount')}</th>
				</tr>
			</thead>
			<tbody class="divide-y divide-stone-100">
				{#each data.returns.items as r (r.id)}
					<tr>
						<td class="px-4 py-3">
							<a
								href={resolve(`admin/devoluciones/${r.id}`)}
								class="font-medium text-brand-800 hover:underline">DEV-{r.number}</a
							>
							<p class="text-xs text-stone-500">{formatDateTime(r.createdAt)}</p>
						</td>
						<td class="px-4 py-3">
							{formatOrderNumber('PED', r.orderNumber)}
							<p class="text-xs text-stone-500">{r.customerName}</p>
						</td>
						<td class="px-4 py-3">{r.reason}</td>
						<td class="px-4 py-3"
							><Badge tone={RETURN_STATUS_TONES[r.status]}>{RETURN_STATUS_LABELS[r.status]}</Badge
							></td
						>
						<td class="px-4 py-3 text-right">{formatMoney(r.amount)}</td>
					</tr>
				{/each}
			</tbody>
		</table>
	</div>
	<div class="mt-4">
		<Pagination
			basePath={resolve('admin/devoluciones')}
			page={data.returns.page}
			pageSize={data.returns.pageSize}
			total={data.returns.total}
		/>
	</div>
{/if}
