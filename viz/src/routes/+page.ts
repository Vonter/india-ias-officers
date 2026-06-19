// The landing page is prerendered (with SSR) so its SEO tags are baked into the
// static HTML that crawlers and social scrapers receive. Officer data is still
// loaded on the client; only the markup and <svelte:head> are rendered at build.
export const ssr = true;
export const prerender = true;
