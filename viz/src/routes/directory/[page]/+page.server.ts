import { error } from '@sveltejs/kit';
import {
	DIRECTORY_PAGE_SIZE,
	directoryPageCount,
	loadOfficerRefs
} from '$lib/server/officers';
import type { EntryGenerator, PageServerLoad } from './$types';

export const prerender = true;
export const ssr = true;

export const entries: EntryGenerator = async () => {
	const officers = await loadOfficerRefs();
	const pages = directoryPageCount(officers.length);
	return Array.from({ length: pages }, (_, i) => ({ page: String(i + 1) }));
};

export const load: PageServerLoad = async ({ params }) => {
	const officers = await loadOfficerRefs();
	const totalPages = directoryPageCount(officers.length);
	const page = Number(params.page);

	if (!Number.isInteger(page) || page < 1 || page > totalPages) {
		throw error(404, 'Directory page not found');
	}

	const start = (page - 1) * DIRECTORY_PAGE_SIZE;
	return {
		page,
		totalPages,
		total: officers.length,
		officers: officers.slice(start, start + DIRECTORY_PAGE_SIZE)
	};
};
