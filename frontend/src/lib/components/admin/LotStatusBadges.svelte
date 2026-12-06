<script lang="ts">
	import { t } from '#lib/i18n.ts';
	import type { Lot } from '#lib/api/types.ts';
	import Badge from '#lib/components/ui/Badge.svelte';
	import { LOT_STATUS_LABELS, LOT_STATUS_TONES } from '#lib/utils/labels.ts';

	let { lot }: { lot: Lot } = $props();
</script>

<span class="inline-flex flex-wrap gap-1">
	<Badge tone={LOT_STATUS_TONES[lot.status]}>{LOT_STATUS_LABELS[lot.status]}</Badge>
	{#if lot.isExpired}
		<Badge tone="danger">{t('Vencido', 'Expired')}</Badge>
	{:else if lot.belowShelfLife}
		<Badge tone="warning">{t('Sin vida útil para vender', 'Not enough shelf life to sell')}</Badge>
	{:else if lot.isNearExpiry}
		<Badge tone="warning">{t('Próximo a vencer', 'Expiring soon')}</Badge>
	{/if}
</span>
