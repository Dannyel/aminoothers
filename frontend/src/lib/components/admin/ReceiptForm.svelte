<script lang="ts">
	import { t } from '#lib/i18n.ts';
	import { untrack } from 'svelte';
	import { enhance } from '$app/forms';
	import type { PurchaseOrderDetail } from '#lib/api/types.ts';
	import Button from '#lib/components/ui/Button.svelte';
	import TextField from '#lib/components/ui/TextField.svelte';

	/** Una fila por lote recibido; una línea de la orden puede llegar en varios lotes. */
	let { order }: { order: PurchaseOrderDetail } = $props();

	type Row = { key: number; itemId: string };
	let nextKey = 0;
	const pendingItems = $derived(order.items.filter((i) => i.quantityPending > 0));
	let rows = $state<Row[]>(
		untrack(() =>
			order.items
				.filter((i) => i.quantityPending > 0)
				.map((i) => ({ key: nextKey++, itemId: i.id }))
		)
	);
	let submitting = $state(false);
	const itemFor = (id: string) => order.items.find((i) => i.id === id)!;
	const field =
		'w-full rounded-lg border-stone-300 text-sm shadow-sm focus:border-brand-600 focus:ring-brand-600';

	function addLot(itemId: string, after: number) {
		const index = rows.findIndex((r) => r.key === after);
		rows.splice(index + 1, 0, { key: nextKey++, itemId });
	}
</script>

<form
	method="post"
	action="?/receive"
	class="flex flex-col gap-4"
	use:enhance={() => {
		submitting = true;
		return async ({ update }) => {
			await update();
			submitting = false;
		};
	}}
>
	<div class="grid gap-4 sm:grid-cols-2">
		<TextField
			label={t('Factura del proveedor', 'Supplier invoice')}
			name="supplierInvoiceNumber"
			maxlength={50}
		/>
		<TextField label={t('Notas', 'Notes')} name="notes" maxlength={1000} />
	</div>
	<div class="overflow-x-auto">
		<table class="min-w-full text-sm">
			<thead class="text-left text-xs font-medium tracking-wide text-stone-500 uppercase">
				<tr>
					<th class="py-2 pr-3">{t('Producto', 'Product')}</th>
					<th class="py-2 pr-3">{t('Lote', 'Lot')}</th>
					<th class="py-2 pr-3">{t('Vencimiento', 'Expiry')}</th>
					<th class="py-2 pr-3">{t('Cantidad', 'Quantity')}</th>
					<th class="py-2 pr-3">{t('Costo unit. ($)', 'Unit cost ($)')}</th>
					<th class="py-2 pr-3">{t('Estado', 'Status')}</th>
					<th></th>
				</tr>
			</thead>
			<tbody>
				{#each rows as row (row.key)}
					{@const item = itemFor(row.itemId)}
					<tr class="align-top">
						<td class="py-2 pr-3">
							<input type="hidden" name="purchaseOrderItemId" value={row.itemId} />
							<p class="font-medium text-stone-800">{item.product.name}</p>
							<p class="text-xs text-stone-500">
								{t('Pendiente', 'Pending')}: {item.quantityPending}
							</p>
						</td>
						<td class="py-2 pr-3"
							><input
								name="lotNumber"
								maxlength={50}
								class={field}
								aria-label={t('Número de lote', 'Lot number')}
							/></td
						>
						<td class="py-2 pr-3"
							><input
								name="expirationDate"
								type="date"
								class={field}
								aria-label={t('Vencimiento', 'Expiry')}
							/></td
						>
						<td class="py-2 pr-3">
							<input
								name="quantity"
								type="number"
								min="0"
								max={item.quantityPending}
								class="{field} w-24"
								aria-label={t('Cantidad recibida', 'Quantity received')}
							/>
						</td>
						<td class="py-2 pr-3">
							<input
								name="unitCost"
								inputmode="decimal"
								value={item.unitCost}
								class="{field} w-28"
								aria-label={t('Costo unitario', 'Unit cost')}
							/>
						</td>
						<td class="py-2 pr-3">
							<select
								name="initialStatus"
								class={field}
								aria-label={t('Estado inicial', 'Initial status')}
							>
								<option value="AVAILABLE">{t('Disponible', 'Available')}</option>
								<option value="QUARANTINE">{t('Cuarentena', 'Quarantine')}</option>
							</select>
						</td>
						<td class="py-2">
							<button
								type="button"
								class="text-xs whitespace-nowrap text-brand-700 hover:underline"
								onclick={() => addLot(row.itemId, row.key)}
								>{t('+ otro lote', '+ another lot')}</button
							>
						</td>
					</tr>
				{/each}
			</tbody>
		</table>
	</div>
	<p class="text-xs text-stone-500">
		{t(
			'Deje la cantidad vacía en las líneas que no llegaron. El vencimiento es obligatorio para productos con principio activo. Toda la recepción se registra o, si hay un error, no se registra nada.',
			"Leave the quantity empty on lines that didn't arrive. Expiry is required for products with an active ingredient. The whole receipt is recorded, or if there is an error, nothing is recorded."
		)}
	</p>
	{#if pendingItems.length > 0}
		<div>
			<Button type="submit" loading={submitting}
				>{t('Registrar recepción', 'Record receipt')}</Button
			>
		</div>
	{/if}
</form>
