import { FACETS } from '$lib/facets';
import { officerPath } from '$lib/routes';
import { directoryPageCount, loadOfficerRefs } from '$lib/server/officers';

export const prerender = true;

const SITE_URL = 'https://india-ias-officers.pages.dev';

function url(path: string): string {
	return `\t<url><loc>${SITE_URL}${path}</loc></url>`;
}

export async function GET() {
	const officers = await loadOfficerRefs();
	const pages = directoryPageCount(officers.length);

	const entries = [
		url('/'),
		...FACETS.map((f) => url(`/explore/${f.id}`)),
		...Array.from({ length: pages }, (_, i) => url(`/directory/${i + 1}`)),
		...officers.map((o) => url(officerPath(o.id)))
	];

	const body = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${entries.join('\n')}
</urlset>
`;

	return new Response(body, {
		headers: {
			'Content-Type': 'application/xml',
			'Cache-Control': 'public, max-age=3600'
		}
	});
}
