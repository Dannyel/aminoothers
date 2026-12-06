<script lang="ts">
	import { t } from '#lib/i18n.ts';
	import { USER_STATUS_LABELS } from '#lib/utils/labels.ts';

	/** Búsqueda y filtro de estado por GET: la URL refleja los filtros y se puede compartir. */
	let {
		search,
		status,
		placeholder = t('Buscar por nombre o correo', 'Search by name or email')
	}: { search: string; status: string; placeholder?: string } = $props();
</script>

<form method="get" class="mb-4 flex flex-wrap items-end gap-3" role="search">
	<label class="flex min-w-60 flex-1 flex-col gap-1 text-sm">
		<span class="font-medium text-stone-700">{t('Buscar', 'Search')}</span>
		<input
			type="search"
			name="search"
			value={search}
			{placeholder}
			maxlength={100}
			class="rounded-lg border-stone-300 text-sm shadow-sm focus:border-brand-600 focus:ring-brand-600"
		/>
	</label>
	<label class="flex flex-col gap-1 text-sm">
		<span class="font-medium text-stone-700">{t('Estado', 'Status')}</span>
		<select
			name="status"
			value={status}
			class="rounded-lg border-stone-300 text-sm shadow-sm focus:border-brand-600 focus:ring-brand-600"
		>
			<option value="">{t('Todos', 'All')}</option>
			{#each Object.entries(USER_STATUS_LABELS) as [value, label] (value)}
				<option {value}>{label}</option>
			{/each}
		</select>
	</label>
	<button
		class="rounded-lg border border-stone-300 bg-white px-4 py-2 text-sm font-medium hover:bg-stone-50"
		>{t('Filtrar', 'Filter')}</button
	>
</form>
