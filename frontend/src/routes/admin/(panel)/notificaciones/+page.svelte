<script lang="ts">
	import { t } from '#lib/i18n.ts';
	import { resolve } from '$app/paths';
	import PageHeading from '#lib/components/PageHeading.svelte';
	import Badge from '#lib/components/ui/Badge.svelte';
	import EmptyState from '#lib/components/ui/EmptyState.svelte';
	import Pagination from '#lib/components/ui/Pagination.svelte';
	import {
		formatDateTime,
		formatOrderNumber,
		NOTIFICATION_STATUS_LABELS,
		NOTIFICATION_STATUS_TONES,
		NOTIFICATION_TYPE_LABELS
	} from '#lib/utils/labels.ts';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
	const field =
		'rounded-lg border-stone-300 text-sm shadow-sm focus:border-brand-600 focus:ring-brand-600';
</script>

<PageHeading
	title={t('Correos enviados', 'Sent emails')}
	description={t(
		'Bandeja de salida: cada aviso se guarda junto con la operación que lo origina y se envía en segundo plano, con hasta 5 intentos.',
		'Outbox: each notice is saved together with the operation that triggers it and sent in the background, with up to 5 attempts.'
	)}
/>

<form method="get" class="mb-4 grid gap-3 sm:grid-cols-4 sm:items-end" role="search">
	<label class="flex flex-col gap-1 text-sm">
		<span class="font-medium text-stone-700"
			>{t('Destinatario o asunto', 'Recipient or subject')}</span
		>
		<input type="search" name="search" value={data.filters.search} maxlength={100} class={field} />
	</label>
	<label class="flex flex-col gap-1 text-sm">
		<span class="font-medium text-stone-700">{t('Estado', 'Status')}</span>
		<select name="status" value={data.filters.status} class={field}>
			<option value="">{t('Todos', 'All')}</option>
			{#each Object.entries(NOTIFICATION_STATUS_LABELS) as [value, label] (value)}
				<option {value}>{label}</option>
			{/each}
		</select>
	</label>
	<label class="flex flex-col gap-1 text-sm">
		<span class="font-medium text-stone-700">{t('Tipo', 'Type')}</span>
		<select name="type" value={data.filters.type} class={field}>
			<option value="">{t('Todos', 'All')}</option>
			{#each Object.entries(NOTIFICATION_TYPE_LABELS) as [value, label] (value)}
				<option {value}>{label}</option>
			{/each}
		</select>
	</label>
	<div>
		<button
			class="rounded-lg border border-stone-300 bg-white px-4 py-2 text-sm font-medium hover:bg-stone-50"
			>{t('Filtrar', 'Filter')}</button
		>
	</div>
</form>

{#if data.notifications.items.length === 0}
	<EmptyState title={t('No hay correos que coincidan', 'No matching emails')} />
{:else}
	<div class="card overflow-x-auto">
		<table class="min-w-full divide-y divide-stone-200 text-sm">
			<thead
				class="bg-stone-50 text-left text-xs font-medium tracking-wide text-stone-500 uppercase"
			>
				<tr>
					<th class="px-4 py-3">{t('Correo', 'Email')}</th>
					<th class="px-4 py-3">{t('Destinatario', 'Recipient')}</th>
					<th class="px-4 py-3">{t('Estado', 'Status')}</th>
					<th class="px-4 py-3">{t('Fecha', 'Date')}</th>
				</tr>
			</thead>
			<tbody class="divide-y divide-stone-100">
				{#each data.notifications.items as n (n.id)}
					<tr>
						<td class="px-4 py-3">
							<a
								href={resolve(`admin/notificaciones/${n.id}`)}
								class="font-medium text-brand-800 hover:underline"
								>{n.subject ?? NOTIFICATION_TYPE_LABELS[n.type]}</a
							>
							<p class="text-xs text-stone-500">
								{NOTIFICATION_TYPE_LABELS[n.type]}{n.orderNumber
									? ` · ${formatOrderNumber('PED', n.orderNumber)}`
									: ''}
							</p>
						</td>
						<td class="px-4 py-3 break-all">{n.recipient}</td>
						<td class="px-4 py-3">
							<Badge tone={NOTIFICATION_STATUS_TONES[n.status]}
								>{NOTIFICATION_STATUS_LABELS[n.status]}</Badge
							>
							{#if n.status !== 'SENT' && n.attempts > 0}
								<p class="text-xs text-stone-500">{n.attempts} {t('intento(s)', 'attempt(s)')}</p>
							{/if}
						</td>
						<td class="px-4 py-3 text-xs text-stone-600">
							{formatDateTime(n.sentAt ?? n.createdAt)}
						</td>
					</tr>
				{/each}
			</tbody>
		</table>
	</div>
	<div class="mt-4">
		<Pagination
			basePath={resolve('admin/notificaciones')}
			page={data.notifications.page}
			pageSize={data.notifications.pageSize}
			total={data.notifications.total}
		/>
	</div>
{/if}
