<script lang="ts">
	import { t } from '#lib/i18n.ts';
	import { enhance } from '$app/forms';
	import type { Courier } from '#lib/api/types.ts';
	import Button from '#lib/components/ui/Button.svelte';
	import TextField from '#lib/components/ui/TextField.svelte';

	let {
		courier,
		action,
		submitLabel
	}: { courier?: Partial<Courier>; action: string; submitLabel: string } = $props();
</script>

<form
	method="post"
	{action}
	class="card grid gap-4 p-6 sm:grid-cols-2"
	use:enhance={() =>
		async ({ update }) =>
			update({ reset: !courier?.id })}
>
	<TextField
		label={t('Nombre', 'Name')}
		name="name"
		required
		maxlength={100}
		value={courier?.name ?? ''}
	/>
	<TextField
		label={t('Teléfono', 'Phone')}
		name="phone"
		type="tel"
		maxlength={30}
		value={courier?.phone ?? ''}
	/>
	<TextField
		label={t('Sitio web', 'Website')}
		name="website"
		type="url"
		maxlength={200}
		value={courier?.website ?? ''}
	/>
	<TextField
		label={t('URL de rastreo', 'Tracking URL')}
		name="trackingUrlTemplate"
		maxlength={300}
		hint={t(
			'Use {tracking} donde va el número de guía, p. ej. https://ejemplo.gt/rastreo?guia={tracking}',
			'Use {tracking} where the tracking number goes, e.g. https://example.gt/track?id={tracking}'
		)}
		value={courier?.trackingUrlTemplate ?? ''}
	/>
	<label class="flex items-center gap-2 text-sm text-stone-700">
		<input
			type="checkbox"
			name="isActive"
			checked={courier?.isActive ?? true}
			class="rounded border-stone-300 text-brand-700 focus:ring-brand-600"
		/>
		{t('Activa', 'Active')}
	</label>
	<div class="sm:col-span-2"><Button type="submit">{submitLabel}</Button></div>
</form>
