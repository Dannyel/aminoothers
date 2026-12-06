<script lang="ts">
	import { t } from '#lib/i18n.ts';
	import { enhance } from '$app/forms';
	import { resolve } from '$app/paths';
	import PageHeading from '#lib/components/PageHeading.svelte';
	import Alert from '#lib/components/ui/Alert.svelte';
	import Badge from '#lib/components/ui/Badge.svelte';
	import Button from '#lib/components/ui/Button.svelte';
	import {
		can,
		formatDateTime,
		formatOrderNumber,
		NOTIFICATION_STATUS_LABELS,
		NOTIFICATION_STATUS_TONES,
		NOTIFICATION_TYPE_LABELS
	} from '#lib/utils/labels.ts';
	import type { PageProps } from './$types';

	let { data, form }: PageProps = $props();
	const n = $derived(data.notification);
</script>

<PageHeading title={n.previewSubject} description={NOTIFICATION_TYPE_LABELS[n.type]}>
	{#snippet actions()}
		<a
			href={resolve('admin/notificaciones')}
			class="rounded-lg px-3 py-2 text-sm text-stone-700 hover:bg-stone-200"
			>{t('Volver', 'Back')}</a
		>
	{/snippet}
</PageHeading>

<div class="flex max-w-3xl flex-col gap-4">
	<Alert variant="success" messages={form && 'success' in form ? form.success : undefined} />
	<Alert variant="error" messages={form && 'messages' in form ? form.messages : undefined} />

	<dl class="card grid gap-3 p-5 text-sm sm:grid-cols-2">
		<div>
			<dt class="text-stone-500">{t('Destinatario', 'Recipient')}</dt>
			<dd class="break-all">{n.recipient}</dd>
		</div>
		<div>
			<dt class="text-stone-500">{t('Estado', 'Status')}</dt>
			<dd>
				<Badge tone={NOTIFICATION_STATUS_TONES[n.status]}
					>{NOTIFICATION_STATUS_LABELS[n.status]}</Badge
				>
				<span class="text-stone-500">· {n.attempts} {t('intento(s)', 'attempt(s)')}</span>
			</dd>
		</div>
		<div>
			<dt class="text-stone-500">{t('Encolado', 'Queued')}</dt>
			<dd>{formatDateTime(n.createdAt)}</dd>
		</div>
		<div>
			<dt class="text-stone-500">
				{n.sentAt ? t('Enviado', 'Sent') : t('Próximo intento', 'Next attempt')}
			</dt>
			<dd>{formatDateTime(n.sentAt ?? n.nextAttemptAt)}</dd>
		</div>
		{#if n.orderId && n.orderNumber && can(data.staff, 'orders.read')}
			<div>
				<dt class="text-stone-500">{t('Pedido', 'Order')}</dt>
				<dd>
					<a href={resolve(`admin/pedidos/${n.orderId}`)} class="text-brand-800 hover:underline"
						>{formatOrderNumber('PED', n.orderNumber)}</a
					>
				</dd>
			</div>
		{/if}
		{#if n.lastError}
			<div class="sm:col-span-2">
				<dt class="text-stone-500">{t('Último error', 'Last error')}</dt>
				<dd class="font-mono text-xs break-all text-red-800">{n.lastError}</dd>
			</div>
		{/if}
	</dl>

	{#if n.status === 'FAILED'}
		<form method="post" action="?/retry" use:enhance>
			<Button type="submit">{t('Reintentar envío', 'Retry sending')}</Button>
		</form>
	{/if}

	<section class="card p-5">
		<h2 class="mb-2 text-sm font-medium text-stone-700">
			{t('Contenido (texto)', 'Content (text)')}
		</h2>
		<pre class="text-sm whitespace-pre-wrap text-stone-800">{n.previewText}</pre>
	</section>
</div>
