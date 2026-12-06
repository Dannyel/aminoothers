<script lang="ts">
	import { t } from '#lib/i18n.ts';
	import { enhance } from '$app/forms';
	import type { Lot } from '#lib/api/types.ts';
	import Button from '#lib/components/ui/Button.svelte';
	import { LOT_STATUS_LABELS, REASON_LABELS } from '#lib/utils/labels.ts';

	/** Formularios de ajuste, baja y estado de un lote (acciones de lot-actions.ts). */
	let { lot, canAdjust, canQuarantine }: { lot: Lot; canAdjust: boolean; canQuarantine: boolean } =
		$props();

	const field =
		'rounded-lg border-stone-300 text-sm shadow-sm focus:border-brand-600 focus:ring-brand-600';
	const adjustReasons = ['COUNT_CORRECTION', 'ENTRY_ERROR', 'FOUND', 'LOSS', 'OTHER'];
	const outflowReasons = ['EXPIRED', 'DAMAGED', 'RECALL', 'RETURN_TO_SUPPLIER', 'OTHER'];
	const statuses = Object.entries(LOT_STATUS_LABELS).filter(([value]) => value !== lot.status);
	const free = $derived(lot.qtyOnHand - lot.qtyReserved);
</script>

<details class="text-sm">
	<summary class="cursor-pointer text-brand-700 hover:underline">{t('Acciones', 'Actions')}</summary
	>
	<div class="mt-3 grid gap-4 md:grid-cols-3">
		{#if canAdjust}
			<form method="post" action="?/adjust" class="flex flex-col gap-2" use:enhance>
				<p class="font-medium text-stone-800">{t('Ajuste', 'Adjustment')}</p>
				<input type="hidden" name="lotId" value={lot.id} />
				<select name="direction" class={field} aria-label={t('Tipo de ajuste', 'Adjustment type')}>
					<option value="IN">{t('Entrada (+)', 'In (+)')}</option>
					<option value="OUT">{t('Salida (−)', 'Out (−)')}</option>
				</select>
				<input
					name="quantity"
					type="number"
					min="1"
					required
					placeholder={t('Cantidad', 'Quantity')}
					class={field}
					aria-label={t('Cantidad', 'Quantity')}
				/>
				<select name="reasonCode" class={field} aria-label={t('Motivo', 'Reason')}>
					{#each adjustReasons as reason (reason)}<option value={reason}
							>{REASON_LABELS[reason]}</option
						>{/each}
				</select>
				<input
					name="notes"
					required
					maxlength={500}
					placeholder={t('Explicación (obligatoria)', 'Explanation (required)')}
					class={field}
					aria-label={t('Explicación', 'Explanation')}
				/>
				<input
					name="correctsMovementNumber"
					type="number"
					min="1"
					placeholder={t(
						'N.º de movimiento que corrige (opcional)',
						'No. of the movement it corrects (optional)'
					)}
					class={field}
					aria-label={t('Movimiento que corrige', 'Movement it corrects')}
				/>
				<Button type="submit" variant="secondary"
					>{t('Registrar ajuste', 'Record adjustment')}</Button
				>
			</form>

			{#if free > 0}
				<form method="post" action="?/outflow" class="flex flex-col gap-2" use:enhance>
					<p class="font-medium text-stone-800">
						{t('Baja', 'Write-off')} ({t('máx.', 'max.')}
						{free})
					</p>
					<input type="hidden" name="lotId" value={lot.id} />
					<input
						name="quantity"
						type="number"
						min="1"
						max={free}
						required
						placeholder={t('Cantidad', 'Quantity')}
						class={field}
						aria-label={t('Cantidad', 'Quantity')}
					/>
					<select name="reasonCode" class={field} aria-label={t('Motivo', 'Reason')}>
						{#each outflowReasons as reason (reason)}<option value={reason}
								>{REASON_LABELS[reason]}</option
							>{/each}
					</select>
					<input
						name="notes"
						maxlength={500}
						placeholder={t('Observaciones', 'Remarks')}
						class={field}
						aria-label={t('Observaciones', 'Remarks')}
					/>
					<Button type="submit" variant="danger">{t('Registrar baja', 'Record write-off')}</Button>
				</form>
			{/if}
		{/if}

		{#if canQuarantine}
			<form method="post" action="?/status" class="flex flex-col gap-2" use:enhance>
				<p class="font-medium text-stone-800">{t('Estado', 'Status')}</p>
				<input type="hidden" name="lotId" value={lot.id} />
				<select name="status" class={field} aria-label={t('Nuevo estado', 'New status')}>
					{#each statuses as [value, label] (value)}<option {value}>{label}</option>{/each}
				</select>
				<input
					name="reason"
					maxlength={300}
					placeholder={t(
						'Motivo (obligatorio salvo al liberar)',
						'Reason (required except when releasing)'
					)}
					class={field}
					aria-label={t('Motivo', 'Reason')}
				/>
				<Button type="submit" variant="secondary">{t('Cambiar estado', 'Change status')}</Button>
			</form>
		{/if}
	</div>
</details>
