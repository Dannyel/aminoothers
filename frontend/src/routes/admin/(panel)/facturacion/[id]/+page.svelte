<script lang="ts">
	import { t } from '#lib/i18n.ts';
	import { enhance } from '$app/forms';
	import { resolve } from '$app/paths';
	import PageHeading from '#lib/components/PageHeading.svelte';
	import ReceiptDocument from '#lib/components/ReceiptDocument.svelte';
	import Alert from '#lib/components/ui/Alert.svelte';
	import Badge from '#lib/components/ui/Badge.svelte';
	import Button from '#lib/components/ui/Button.svelte';
	import ConfirmButton from '#lib/components/ui/ConfirmButton.svelte';
	import TextField from '#lib/components/ui/TextField.svelte';
	import {
		can,
		FEL_STATUS_LABELS,
		FEL_STATUS_TONES,
		formatOrderNumber
	} from '#lib/utils/labels.ts';
	import type { PageProps } from './$types';

	let { data, form }: PageProps = $props();
	const inv = $derived(data.invoice);
	const values = $derived(form && 'values' in form ? form.values : undefined);
	const canManage = $derived(can(data.staff, 'billing.manage'));
	const field =
		'rounded-lg border-stone-300 text-sm shadow-sm focus:border-brand-600 focus:ring-brand-600';
</script>

<PageHeading title="{t('Comprobante', 'Receipt')} {formatOrderNumber('CI', inv.number)}">
	{#snippet actions()}
		<a
			href={resolve(`admin/pedidos/${inv.orderId}`)}
			class="rounded-lg px-3 py-2 text-sm text-stone-700 hover:bg-stone-200 print:hidden"
			>{t('Ver pedido', 'View order')}</a
		>
		<Button type="button" variant="secondary" onclick={() => window.print()}
			>{t('Imprimir', 'Print')}</Button
		>
	{/snippet}
</PageHeading>

<div class="flex max-w-4xl flex-col gap-4">
	<Alert variant="success" messages={form && 'success' in form ? form.success : undefined} />
	<Alert variant="error" messages={form && 'messages' in form ? form.messages : undefined} />
	<div class="print:hidden">
		<Badge tone={FEL_STATUS_TONES[inv.fel.status]}>{FEL_STATUS_LABELS[inv.fel.status]}</Badge>
	</div>

	<ReceiptDocument invoice={inv} issuer={data.info.legalName ?? data.info.tradeName} />

	{#if canManage && inv.status === 'ISSUED'}
		<section class="card flex flex-col gap-3 p-5 text-sm print:hidden">
			<h2 class="font-semibold text-stone-900">
				{inv.fel.status === 'CERTIFIED'
					? t('Corregir datos de la FEL', 'Correct FEL details')
					: t('Registrar la FEL emitida', 'Record the issued FEL')}
			</h2>
			<p class="text-stone-600">
				{t(
					'Emita la factura electrónica en el portal de su certificador con los datos de este comprobante y registre aquí lo que le devuelve.',
					"Issue the electronic invoice on your certifier's portal with this receipt's details and record here what it returns."
				)}
			</p>
			<form method="post" action="?/fel" class="grid gap-3 sm:grid-cols-2" use:enhance>
				<TextField
					label={t('Número de autorización (UUID)', 'Authorization number (UUID)')}
					name="authorizationUuid"
					required
					value={values?.authorizationUuid ?? inv.fel.authorizationUuid ?? ''}
				/>
				<TextField
					label={t('Certificador', 'Certifier')}
					name="certifier"
					required
					maxlength={100}
					value={values?.certifier ?? inv.fel.certifier ?? ''}
				/>
				<TextField
					label={t('Serie', 'Series')}
					name="series"
					required
					maxlength={50}
					value={values?.series ?? inv.fel.series ?? ''}
				/>
				<TextField
					label={t('Número de DTE', 'DTE number')}
					name="number"
					required
					maxlength={50}
					pattern={'[0-9]{1,50}'}
					value={values?.number ?? inv.fel.number ?? ''}
				/>
				<TextField
					label={t(
						'Fecha de certificación (hora de Guatemala)',
						'Certification date (Guatemala time)'
					)}
					name="certifiedAt"
					type="datetime-local"
					required
				/>
				<div class="flex items-end">
					<Button type="submit">{t('Guardar datos FEL', 'Save FEL details')}</Button>
				</div>
			</form>
		</section>
		<section class="card flex flex-col gap-2 p-5 text-sm print:hidden">
			<h2 class="font-semibold text-stone-900">{t('Anular comprobante', 'Void receipt')}</h2>
			{#if inv.fel.status === 'CERTIFIED'}
				<p class="text-amber-800">
					{t(
						'La FEL registrada debe anularse también en el portal del certificador.',
						"The recorded FEL must also be voided on the certifier's portal."
					)}
				</p>
			{/if}
			<form method="post" action="?/void" class="flex flex-wrap items-end gap-2" use:enhance>
				<input
					name="reason"
					required
					maxlength={500}
					placeholder={t('Motivo de la anulación', 'Reason for voiding')}
					class="{field} flex-1"
				/>
				<ConfirmButton
					message="{t('¿Anular el comprobante', 'Void receipt')} {formatOrderNumber(
						'CI',
						inv.number
					)}?"
					confirmLabel={t('Anular', 'Void')}>{t('Anular', 'Void')}</ConfirmButton
				>
			</form>
		</section>
	{/if}
</div>
