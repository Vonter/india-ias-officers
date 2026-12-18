<script lang="ts">
	import { base } from '$app/paths';
	import SEO from '$lib/components/SEO.svelte';
	import { officerPath } from '$lib/routes';
	import type { PageData } from './$types';

	let { data }: { data: PageData } = $props();

	const SITE_URL = 'https://india-ias-officers.pages.dev';
	const numberFmt = new Intl.NumberFormat('en-IN');

	const canonical = $derived(`${SITE_URL}/directory/${data.page}`);
	const hasPrev = $derived(data.page > 1);
	const hasNext = $derived(data.page < data.totalPages);

	const jsonLd = $derived({
		'@context': 'https://schema.org',
		'@type': 'BreadcrumbList',
		itemListElement: [
			{ '@type': 'ListItem', position: 1, name: 'IAS Directory', item: SITE_URL },
			{
				'@type': 'ListItem',
				position: 2,
				name: `Full directory — page ${data.page}`,
				item: canonical
			}
		]
	});
</script>

<SEO
	title="Full directory (page {data.page} of {data.totalPages}) — IAS Directory"
	description="Browse the complete A–Z list of {numberFmt.format(
		data.total
	)} Indian Administrative Service (IAS) officers. Page {data.page} of {data.totalPages}."
	url={canonical}
	{jsonLd}
/>

<div class="mx-auto max-w-6xl px-5 py-8">
	<header class="border-b border-ink pb-6">
		<h1 class="font-display text-3xl font-semibold text-ink sm:text-4xl">Full directory</h1>
		<p class="mt-2 text-sm text-muted">
			All {numberFmt.format(data.total)} officers, A–Z · page {data.page} of {data.totalPages}
		</p>
	</header>

	<ul class="mt-6 grid gap-x-8 gap-y-1 sm:grid-cols-2 lg:grid-cols-3">
		{#each data.officers as officer (officer.id)}
			<li>
				<a
					href="{base}{officerPath(officer.id)}"
					class="block truncate py-1.5 text-ink transition-colors hover:text-accent"
				>
					{officer.name}
				</a>
			</li>
		{/each}
	</ul>

	<nav class="mt-8 flex items-center justify-between gap-2 border-t border-line pt-6" aria-label="Directory pagination">
		{#if hasPrev}
			<a class="btn-ghost" href="{base}/directory/{data.page - 1}">← Previous</a>
		{:else}
			<span></span>
		{/if}
		<span class="text-sm text-muted">Page {data.page} of {data.totalPages}</span>
		{#if hasNext}
			<a class="btn-ghost" href="{base}/directory/{data.page + 1}">Next →</a>
		{:else}
			<span></span>
		{/if}
	</nav>
</div>
