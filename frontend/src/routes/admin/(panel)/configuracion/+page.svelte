<script lang="ts">
	import { t } from '#lib/i18n.ts';
	import { enhance } from '$app/forms';
	import PageHeading from '#lib/components/PageHeading.svelte';
	import Alert from '#lib/components/ui/Alert.svelte';
	import Button from '#lib/components/ui/Button.svelte';
	import TextField from '#lib/components/ui/TextField.svelte';
	import type { PageProps } from './$types';

	let { data, form }: PageProps = $props();
	const s = $derived(data.settings);
	const keep =
		() =>
		async ({ update }: { update: (o: { reset: boolean }) => Promise<void> }) =>
			update({ reset: false });
	const box = 'grid gap-4 card p-6 sm:grid-cols-2';
</script>

<PageHeading
	title={t('Configuración de la tienda', 'Store settings')}
	description={t(
		'Datos que muestra la tienda y parámetros de los pedidos.',
		'Details shown by the store and order parameters.'
	)}
/>

<div class="flex max-w-4xl flex-col gap-6">
	<Alert variant="success" messages={form && 'success' in form ? form.success : undefined} />
	<Alert variant="error" messages={form && 'messages' in form ? form.messages : undefined} />

	<section class="card flex flex-col gap-3 p-6">
		<h2 class="font-semibold text-stone-900">{t('Logotipo', 'Logo')}</h2>
		{#if s.logoFileId}
			<img
				src="/media/{s.logoFileId}"
				alt={t('Logotipo actual', 'Current logo')}
				class="h-16 w-auto self-start"
			/>
		{:else}
			<p class="text-sm text-stone-500">
				{t(
					'Sin logotipo: la tienda muestra el nombre comercial.',
					'No logo: the store shows the trade name.'
				)}
			</p>
		{/if}
		<div class="flex flex-wrap items-end gap-3">
			<form
				method="post"
				action="?/logo"
				enctype="multipart/form-data"
				class="flex items-end gap-3"
				use:enhance
			>
				<input
					type="file"
					name="file"
					accept="image/jpeg,image/png,image/webp"
					required
					class="text-sm"
				/>
				<Button type="submit" variant="secondary">{t('Subir', 'Upload')}</Button>
			</form>
			{#if s.logoFileId}
				<form method="post" action="?/removeLogo" use:enhance>
					<Button type="submit" variant="ghost">{t('Quitar logotipo', 'Remove logo')}</Button>
				</form>
			{/if}
		</div>
	</section>

	<form method="post" action="?/update" class="flex flex-col gap-6" use:enhance={keep}>
		<section class={box}>
			<h2 class="font-semibold text-stone-900 sm:col-span-2">
				{t('Datos de la tienda', 'Store details')}
			</h2>
			<TextField
				label={t('Nombre comercial', 'Trade name')}
				name="tradeName"
				required
				maxlength={150}
				value={s.tradeName}
			/>
			<TextField
				label={t('Razón social', 'Company name')}
				name="legalName"
				maxlength={200}
				value={s.legalName ?? ''}
			/>
			<TextField label="NIT" name="taxId" maxlength={20} value={s.taxId ?? ''} />
			<TextField
				label={t('Dirección fiscal', 'Tax address')}
				name="fiscalAddress"
				maxlength={300}
				value={s.fiscalAddress ?? ''}
			/>
			<TextField
				label={t('Teléfono', 'Phone')}
				name="phone"
				type="tel"
				maxlength={30}
				value={s.phone ?? ''}
			/>
			<TextField
				label={t('WhatsApp', 'WhatsApp')}
				name="whatsapp"
				type="tel"
				maxlength={30}
				value={s.whatsapp ?? ''}
			/>
			<TextField
				label={t('Correo de contacto', 'Contact email')}
				name="email"
				type="email"
				maxlength={254}
				value={s.email ?? ''}
			/>
			<TextField
				label={t('Horario de atención', 'Business hours')}
				name="businessHours"
				maxlength={300}
				value={s.businessHours ?? ''}
			/>
		</section>

		<section class={box}>
			<h2 class="font-semibold text-stone-900 sm:col-span-2">
				{t('Información regulatoria', 'Regulatory information')}
			</h2>
			<p class="text-sm text-stone-600 sm:col-span-2">
				{t(
					'El texto exacto debe validarlo el responsable técnico con las disposiciones vigentes.',
					'The exact wording must be validated by the technical lead against current regulations.'
				)}
			</p>
			<TextField
				label={t('Licencia sanitaria del establecimiento', 'Establishment health license')}
				name="sanitaryLicense"
				maxlength={100}
				value={s.sanitaryLicense ?? ''}
			/>
			<TextField
				label={t('Responsable técnico', 'Technical lead')}
				name="regentName"
				maxlength={150}
				value={s.regentName ?? ''}
			/>
			<label class="flex flex-col gap-1 text-sm sm:col-span-2">
				<span class="font-medium text-stone-700"
					>{t('Leyenda en toda la tienda', 'Notice across the store')}
					<span class="text-red-600" aria-hidden="true">*</span></span
				>
				<textarea
					name="regulatoryNotice"
					required
					rows="3"
					maxlength={2000}
					class="rounded-lg border-stone-300 text-sm shadow-sm focus:border-brand-600 focus:ring-brand-600"
					>{s.regulatoryNotice}</textarea
				>
			</label>
		</section>

		<section class={box}>
			<h2 class="font-semibold text-stone-900 sm:col-span-2">{t('Pedidos', 'Orders')}</h2>
			<TextField
				label={t(
					'Plazo para pagar por transferencia (horas)',
					'Time to pay by bank transfer (hours)'
				)}
				name="transferReservationHours"
				type="number"
				min={1}
				max={168}
				required
				hint={t(
					'Al vencer, el pedido se cancela y se liberan los productos.',
					'When it expires, the order is cancelled and the items are released.'
				)}
				value={s.transferReservationHours}
			/>
			<TextField
				label={t(
					'Plazo para confirmar contra entrega (horas)',
					'Time to confirm cash on delivery (hours)'
				)}
				name="codReservationHours"
				type="number"
				min={1}
				max={168}
				required
				value={s.codReservationHours}
			/>
			<TextField
				label={t(
					'Máximo de unidades por producto en un pedido',
					'Maximum units per product in an order'
				)}
				name="maxUnitsPerProduct"
				type="number"
				min={1}
				max={100}
				required
				value={s.maxUnitsPerProduct}
			/>
			<TextField
				label={t(
					'Plazo para registrar devoluciones (días desde la entrega)',
					'Time to record returns (days after delivery)'
				)}
				name="returnWindowDays"
				type="number"
				min={0}
				max={90}
				required
				value={s.returnWindowDays}
			/>
		</section>

		<section class="card flex flex-col gap-4 p-5">
			<h2 class="text-base font-semibold">{t('Notificaciones', 'Notifications')}</h2>
			<TextField
				label={t('Correo de alertas del personal', 'Staff alerts email')}
				name="staffAlertEmail"
				type="email"
				maxlength={254}
				value={s.staffAlertEmail ?? ''}
				hint={t(
					'Recibe los comprobantes de transferencia por verificar y el resumen diario de alertas de inventario. Déjelo vacío para no enviarlos.',
					'Receives transfer receipts to verify and the daily inventory alert summary. Leave it empty to not send them.'
				)}
			/>
		</section>

		<div><Button type="submit">{t('Guardar configuración', 'Save settings')}</Button></div>
	</form>
</div>
