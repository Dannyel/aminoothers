<script lang="ts">
	import { t } from '#lib/i18n.ts';
	import { resolve } from '$app/paths';
	import PageHeading from '#lib/components/PageHeading.svelte';
	import Badge from '#lib/components/ui/Badge.svelte';
	import EmptyState from '#lib/components/ui/EmptyState.svelte';
	import Pagination from '#lib/components/ui/Pagination.svelte';
	import {
		formatDateTime,
		formatMoney,
		formatOrderNumber,
		ORDER_STATUS_LABELS,
		ORDER_STATUS_TONES
	} from '#lib/utils/labels.ts';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
</script>

<svelte:head>
	<title>{t('Mis pedidos', 'My orders')} · {data.info.tradeName}</title>
</svelte:head>

<PageHeading title={t('Mis pedidos', 'My orders')} />

{#if data.orders.items.length === 0}
	<EmptyState title={t('Aún no tiene pedidos', "You don't have any orders yet")}>
		<a href={resolve('productos')} class="text-brand-800 hover:underline"
			>{t('Ver el catálogo', 'Browse the catalog')}</a
		>
	</EmptyState>
{:else}
	<ul class="flex flex-col gap-3">
		{#each data.orders.items as order (order.id)}
			<li>
				<a
					href={resolve(`cuenta/pedidos/${order.id}`)}
					class="card flex flex-wrap items-center justify-between gap-3 p-4 hover:border-brand-600"
				>
					<span>
						<span class="font-medium text-stone-900">{formatOrderNumber('PED', order.number)}</span>
						<span class="block text-sm text-stone-500"
							>{formatDateTime(order.placedAt)} · {order.itemCount}
							{t('unidad(es)', order.itemCount === 1 ? 'item' : 'items')}</span
						>
					</span>
					<span class="flex items-center gap-3">
						<Badge tone={ORDER_STATUS_TONES[order.status]}
							>{ORDER_STATUS_LABELS[order.status]}</Badge
						>
						<span class="font-semibold">{formatMoney(order.total)}</span>
					</span>
				</a>
			</li>
		{/each}
	</ul>
	<div class="mt-4">
		<Pagination
			basePath={resolve('cuenta/pedidos')}
			page={data.orders.page}
			pageSize={data.orders.pageSize}
			total={data.orders.total}
		/>
	</div>
{/if}
