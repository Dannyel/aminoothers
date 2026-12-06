<script lang="ts">
	import { t } from '#lib/i18n.ts';
	import { resolve } from '$app/paths';
	import AdminAuthCard from '#lib/components/admin/AdminAuthCard.svelte';
	import MfaEnrollment from '#lib/components/MfaEnrollment.svelte';
	import type { PageProps } from './$types';

	let { data, form }: PageProps = $props();
</script>

<AdminAuthCard title={t('Configure el doble factor', 'Set up two-factor authentication')}>
	<p class="mb-4 text-sm text-stone-600">
		{t(
			'El acceso al panel exige una app autenticadora además de la contraseña.',
			'Access to the dashboard requires an authenticator app in addition to the password.'
		)}
	</p>
	<MfaEnrollment enrollment={data.enrollment} {form} loginHref={resolve('admin/login')} />
</AdminAuthCard>
