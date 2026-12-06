<script lang="ts">
	import { t } from '#lib/i18n.ts';
	import AdminAuthCard from '#lib/components/admin/AdminAuthCard.svelte';
	import LoginForm from '#lib/components/LoginForm.svelte';
	import type { PageProps } from './$types';

	let { form }: PageProps = $props();
</script>

<AdminAuthCard title={t('Iniciar sesión', 'Sign in')}>
	<LoginForm {form} />
</AdminAuthCard>
