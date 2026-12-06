<script lang="ts">
	import { t } from '#lib/i18n.ts';
	import { resolve } from '$app/paths';
	import ListFilters from '#lib/components/admin/ListFilters.svelte';
	import PageHeading from '#lib/components/PageHeading.svelte';
	import Badge from '#lib/components/ui/Badge.svelte';
	import EmptyState from '#lib/components/ui/EmptyState.svelte';
	import Pagination from '#lib/components/ui/Pagination.svelte';
	import { can, formatDateTime, USER_STATUS_LABELS, USER_STATUS_TONES } from '#lib/utils/labels.ts';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
</script>

<PageHeading
	title={t('Usuarios', 'Users')}
	description={t(
		'Personal con acceso al panel administrativo.',
		'Staff with access to the admin panel.'
	)}
>
	{#snippet actions()}
		{#if can(data.staff, 'users.manage')}
			<a
				href={resolve('admin/usuarios/nuevo')}
				class="rounded-lg bg-brand-700 px-4 py-2 text-sm font-medium text-white hover:bg-brand-800"
				>{t('Nuevo usuario', 'New user')}</a
			>
		{/if}
	{/snippet}
</PageHeading>

<ListFilters search={data.search} status={data.status} />

{#if data.result.items.length === 0}
	<EmptyState
		title={t('No hay usuarios que coincidan con la búsqueda', 'No users match your search')}
	/>
{:else}
	<div class="card overflow-x-auto">
		<table class="min-w-full divide-y divide-stone-200 text-sm">
			<thead
				class="bg-stone-50 text-left text-xs font-medium tracking-wide text-stone-500 uppercase"
			>
				<tr>
					<th class="px-4 py-3">{t('Nombre', 'Name')}</th>
					<th class="px-4 py-3">{t('Roles', 'Roles')}</th>
					<th class="px-4 py-3">{t('Estado', 'Status')}</th>
					<th class="px-4 py-3">{t('Último acceso', 'Last access')}</th>
				</tr>
			</thead>
			<tbody class="divide-y divide-stone-100">
				{#each data.result.items as user (user.id)}
					<tr class="hover:bg-stone-50">
						<td class="px-4 py-3">
							<a
								href={resolve(`admin/usuarios/${user.id}`)}
								class="font-medium text-brand-800 hover:underline"
							>
								{user.firstName}
								{user.lastName}
							</a>
							<p class="text-stone-500">{user.email}</p>
						</td>
						<td class="px-4 py-3 text-stone-700">
							{user.roles.map((r) => r.name).join(', ') || '—'}
						</td>
						<td class="px-4 py-3">
							<Badge tone={USER_STATUS_TONES[user.status]}>{USER_STATUS_LABELS[user.status]}</Badge>
							{#if user.lockedUntil}<Badge tone="warning"
									>{t('Bloqueo temporal', 'Temporary lock')}</Badge
								>{/if}
						</td>
						<td class="px-4 py-3 text-stone-600">{formatDateTime(user.lastLoginAt)}</td>
					</tr>
				{/each}
			</tbody>
		</table>
	</div>
	<div class="mt-4">
		<Pagination
			basePath={resolve('admin/usuarios')}
			page={data.result.page}
			pageSize={data.result.pageSize}
			total={data.result.total}
		/>
	</div>
{/if}
