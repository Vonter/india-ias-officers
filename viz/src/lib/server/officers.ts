import { resolve } from 'node:path';
import { asyncBufferFromFile, parquetReadObjects } from 'hyparquet';

// Build-time only ($lib/server is never bundled for the client). Reads the
// officer roster straight from the Parquet file so prerendered pages (the
// sitemap and the crawlable directory) can enumerate every officer URL without
// a running server.

export interface OfficerRef {
	id: string;
	name: string;
}

const PARQUET_PATH = resolve('static/data/officers.parquet');

let cache: Promise<OfficerRef[]> | null = null;

export function loadOfficerRefs(): Promise<OfficerRef[]> {
	if (!cache) {
		cache = (async () => {
			const file = await asyncBufferFromFile(PARQUET_PATH);
			const rows = await parquetReadObjects({
				file,
				columns: ['identity_no', 'name']
			});
			return (rows as { identity_no: string; name: string }[])
				.map((r) => ({ id: r.identity_no, name: r.name }))
				.filter((r) => r.id)
				.sort((a, b) => a.name.localeCompare(b.name));
		})();
	}
	return cache;
}

export const DIRECTORY_PAGE_SIZE = 1000;

export function directoryPageCount(total: number): number {
	return Math.max(1, Math.ceil(total / DIRECTORY_PAGE_SIZE));
}
