<script lang="ts">
	import { t } from '#lib/i18n.ts';
	import { resolve } from '$app/paths';
	import BankAccountForm from '#lib/components/admin/BankAccountForm.svelte';
	import PageHeading from '#lib/components/PageHeading.svelte';
	import Alert from '#lib/components/ui/Alert.svelte';
	import Badge from '#lib/components/ui/Badge.svelte';
	import EmptyState from '#lib/components/ui/EmptyState.svelte';
	import type { PageProps } from './$types';

	let { data, form }: PageProps = $props();
</script>

<PageHeading
	title={t('Cuentas bancarias', 'Bank accounts')}
	description={t(
		'Cuentas que ve el cliente para pagar por transferencia.',
		'Accounts the customer sees to pay by bank transfer.'
	)}
/>

<div class="flex flex-col gap-6">
	{#if data.rows.length === 0}
		<EmptyState title={t('Aún no hay cuentas bancarias', 'No bank accounts yet')}>
			{t(
				'Sin cuentas activas los clientes no pueden pagar por transferencia.',
				'Without active accounts, customers cannot pay by bank transfer.'
			)}
		</EmptyState>
	{:else}
		<div class="card overflow-x-auto">
			<table class="min-w-full divide-y divide-stone-200 text-sm">
				<thead
					class="bg-stone-50 text-left text-xs font-medium tracking-wide text-stone-500 uppercase"
				>
					<tr>
						<th class="px-4 py-3">{t('Banco', 'Bank')}</th>
						<th class="px-4 py-3">{t('Cuenta', 'Account')}</th>
						<th class="px-4 py-3">{t('Titular', 'Account holder')}</th>
						<th class="px-4 py-3">{t('Estado', 'Status')}</th>
					</tr>
				</thead>
				<tbody class="divide-y divide-stone-100">
					{#each data.rows as a (a.id)}
						<tr>
							<td class="px-4 py-3">
								<a
									href={resolve(`admin/cuentas-bancarias/${a.id}`)}
									class="text-brand-800 hover:underline">{a.bankName}</a
								>
							</td>
							<td class="px-4 py-3">{a.accountType} {a.accountNumber}</td>
							<td class="px-4 py-3">{a.accountHolder}</td>
							<td class="px-4 py-3">
								<Badge tone={a.isActive ? 'success' : 'neutral'}
									>{a.isActive ? t('Activa', 'Active') : t('Inactiva', 'Inactive')}</Badge
								>
							</td>
						</tr>
					{/each}
				</tbody>
			</table>
		</div>
	{/if}
	<section class="flex flex-col gap-3">
		<h2 class="font-semibold text-stone-900">{t('Nueva cuenta', 'New account')}</h2>
		<Alert variant="success" messages={form && 'success' in form ? form.success : undefined} />
		<Alert variant="error" messages={form && 'messages' in form ? form.messages : undefined} />
		<BankAccountForm action="?/create" submitLabel={t('Agregar', 'Add')} />
	</section>
</div>
