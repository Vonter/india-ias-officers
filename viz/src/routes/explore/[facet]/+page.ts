import { FACETS } from '$lib/facets';

// Each explore category is a fixed, known page, so we prerender all of them with
// SSR to emit per-facet SEO tags into static HTML. Facet values are still loaded
// on the client at runtime.
export const ssr = true;
export const prerender = true;

export const entries = () => FACETS.map((facet) => ({ facet: facet.id }));
