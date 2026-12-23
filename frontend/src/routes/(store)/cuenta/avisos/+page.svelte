<script lang="ts">
	import { t } from '#lib/i18n.ts';
	import { enhance } from '$app/forms';
	import { resolve } from '$app/paths';
	import PageHeading from '#lib/components/PageHeading.svelte';
	import Alert from '#lib/components/ui/Alert.svelte';
	import Button from '#lib/components/ui/Button.svelte';
	import EmptyState from '#lib/components/ui/EmptyState.svelte';
	import Icon from '#lib/components/ui/Icon.svelte';
	import { formatDate } from '#lib/utils/labels.ts';
	import type { PageProps } from './$types';

	let { data, form }: PageProps = $props();
	const productPath = (slug: string) => resolve(`productos/${slug}`);
	const imagePath = (fileId: string) => resolve(`media/${fileId}`);
</script>

<PageHeading
	title={t('Avisos de existencias', 'Back-in-stock alerts')}
	description={t(
		'Le escribiremos una sola vez cuando cada producto vuelva a estar disponible.',
		"We'll email you once when each product is available again."
	)}
/>

<div class="flex flex-col gap-4">
	<Alert variant="success" messages={form && 'success' in form ? form.success : undefined} />
	<Alert variant="error" messages={form && 'messages' in form ? form.messages : undefined} />

	{#if data.alerts.length === 0}
		<EmptyState title={t('No tiene avisos pendientes', 'You have no pending alerts')} icon="mail">
			{t(
				'En la ficha de un producto agotado, pulse «Avísenme cuando haya existencias».',
				'On the page of an out-of-stock product, press “Notify me when in stock”.'
			)}
		</EmptyState>
	{:else}
		<ul class="flex flex-col gap-3">
			{#each data.alerts as alert (alert.id)}
				<li class="card flex items-center gap-4 p-4">
					<div class="size-14 shrink-0 overflow-hidden rounded-xl bg-sunken">
						{#if alert.product.primaryImageFileId}
							<img
								src={imagePath(alert.product.primaryImageFileId)}
								alt=""
								class="size-full object-contain"
								loading="lazy"
							/>
						{:else}
							<Icon name="package" class="m-4 size-6 text-stone-400" />
						{/if}
					</div>
					<div class="min-w-0 flex-1">
						<a
							href={productPath(alert.product.slug)}
							class="font-medium text-stone-900 underline-offset-4 hover:underline"
							>{alert.product.name}</a
						>
						<p class="text-sm text-stone-500">
							{t('Pedido el', 'Requested on')}
							{formatDate(alert.createdAt.slice(0, 10))}
						</p>
					</div>
					<form method="post" action="?/cancel" use:enhance>
						<input type="hidden" name="slug" value={alert.product.slug} />
						<Button type="submit" variant="secondary">{t('Cancelar', 'Cancel')}</Button>
					</form>
				</li>
			{/each}
		</ul>
	{/if}
</div>
