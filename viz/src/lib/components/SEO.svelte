<!-- SEO.svelte -->
<script lang="ts">
	interface Props {
		title?: string;
		description?: string;
		keywords?: string;
		author?: string;
		image?: string;
		url?: string;
		type?: string;
		siteName?: string;
		jsonLd?: unknown;
	}

	let {
		title = 'IAS Directory - Officials from the Indian Administrative Service',
		description = 'Find and view profiles of officials from the Indian Administrative Service (IAS). See biodata, cadre, batch, career postings, training and awards, sourced from the DoPT SUPREMO directory.',
		keywords = 'ias,ias officers,indian administrative service,civil services,dopt,supremo,officer directory,cadre,batch,bureaucrats,india government officers,ias list,ias officer profiles,upsc',
		author = 'Vivek Matthew',
		image = 'https://india-ias-officers.pages.dev/sharecard.jpg',
		url = 'https://india-ias-officers.pages.dev',
		type = 'website',
		siteName = 'IAS Directory',
		jsonLd = undefined
	}: Props = $props();

	// `<` is escaped so the serialised JSON can never break out of the script tag.
	const jsonLdText = $derived(jsonLd ? JSON.stringify(jsonLd).replace(/</g, '\\u003c') : '');
</script>

<svelte:head>
	<!-- Basic Meta Tags -->
	<title>{title}</title>
	<meta name="description" content={description} />
	<meta name="keywords" content={keywords} />
	<meta name="author" content={author} />
	<meta name="robots" content="index, follow" />

	<!-- Canonical URL -->
	<link rel="canonical" href={url} />

	<!-- Open Graph Tags -->
	<meta property="og:title" content={title} />
	<meta property="og:site_name" content={siteName} />
	<meta property="og:description" content={description} />
	<meta property="og:image" content={image} />
	<meta property="og:url" content={url} />
	<meta property="og:type" content={type} />

	<!-- Twitter Card Tags -->
	<meta name="twitter:card" content="summary_large_image" />
	<meta name="twitter:title" content={title} />
	<meta name="twitter:description" content={description} />
	<meta name="twitter:image" content={image} />

	<!-- Additional Meta Tags -->
	<meta name="language" content="English" />
	<meta name="revisit-after" content="7 days" />
	<meta name="distribution" content="global" />
	<meta name="mobile-web-app-capable" content="yes" />

	<!-- Structured Data (JSON-LD) -->
	{#if jsonLdText}
		{@html `<script type="application/ld+json">${jsonLdText}<\/script>`}
	{/if}
</svelte:head>
