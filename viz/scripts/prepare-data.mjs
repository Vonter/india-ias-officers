#!/usr/bin/env node
/**
 * Builds the browser-facing data artifacts from the published dataset in ../data.
 *
 *   Inputs  ../data/combined.parquet            one nested document per officer
 *           ../data/partial/experience.parquet  flat postings table
 *   Outputs static/data/officers.parquet        flat directory table
 *           static/data/experience.parquet      flat postings table
 *           static/data/education.parquet       flat (identity_no, qualification)
 *           static/data/officers/chunk-NN.parquet
 *                                               nested documents, sharded by id
 *
 * The app's types (src/lib/types.ts) use snake_case field names keyed on
 * identity_no, so the dataset's published names (ID, Name, ...) are mapped here.
 *
 * The detail page needs the full nested record for a single officer, so the
 * nested documents are sharded into CHUNK_COUNT Parquet files by a stable hash
 * of identity_no. A visitor loads only the one chunk holding the officer they
 * opened instead of the whole table.
 *
 * Education is the only other consumer of the nested table (the directory's
 * education filter and facet), so it is republished as a small flat table and
 * the nested monolith never has to reach the browser.
 *
 * CHUNK_COUNT and shardOf must stay in sync with src/lib/data.ts.
 */
import { copyFile, mkdir, writeFile, rm, readdir } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { asyncBufferFromFile, parquetReadObjects } from 'hyparquet';
import { parquetWriteBuffer } from 'hyparquet-writer';

const CHUNK_COUNT = 64;

function shardOf(id) {
	let h = 0x811c9dc5;
	for (let i = 0; i < id.length; i++) {
		h ^= id.charCodeAt(i);
		h = Math.imul(h, 0x01000193);
	}
	return (h >>> 0) % CHUNK_COUNT;
}

const here = dirname(fileURLToPath(import.meta.url));
const ROOT = join(here, '..');
const DATASET_DIR = join(ROOT, '..', 'data');
const COMBINED = join(DATASET_DIR, 'combined.parquet');
const EXPERIENCE = join(DATASET_DIR, 'partial', 'experience.parquet');
const DATA_DIR = join(ROOT, 'static', 'data');
const OFFICERS_DIR = join(DATA_DIR, 'officers');

const OFFICER_COLUMNS = [
	'identity_no',
	'name',
	'service',
	'cadre',
	'allotment_year',
	'date_of_birth',
	'gender',
	'place_of_domicile',
	'mother_tongue',
	'languages_known',
	'source_of_recruitment',
	'retirement_reason',
	'on_central_deputation',
	'deputation_start_date',
	'deputation_expiry_date',
	'deputation_tenure_type',
	'date_of_joining'
];

/** A dataset document reshaped to src/lib/types.ts NestedOfficer. */
function nestedOfficer(doc) {
	return {
		identity_no: doc.ID,
		name: doc.Name,
		service: doc.Service,
		cadre: doc.Cadre,
		allotment_year: doc.Allotment_Year,
		date_of_birth: doc.Date_of_Birth,
		gender: doc.Gender,
		place_of_domicile: doc.Place_of_Domicile,
		mother_tongue: doc.Mother_Tongue,
		source_of_recruitment: doc.Source_of_Recruitment,
		date_of_joining: doc.Date_of_Joining,
		retirement_reason: doc.Retirement_Reason,
		languages_known: doc.Languages_Known ?? [],
		central_deputation: doc.central_deputation,
		education: doc.education ?? [],
		experience: doc.experience ?? [],
		training: doc.training,
		awards_publications: doc.awards_publications ?? []
	};
}

/** A nested officer flattened to src/lib/types.ts Officer (minus the computed flag). */
function directoryRow(o) {
	return {
		identity_no: o.identity_no,
		name: o.name,
		service: o.service,
		cadre: o.cadre,
		allotment_year: o.allotment_year,
		date_of_birth: o.date_of_birth,
		gender: o.gender,
		place_of_domicile: o.place_of_domicile,
		mother_tongue: o.mother_tongue,
		languages_known: o.languages_known.join(' '),
		source_of_recruitment: o.source_of_recruitment,
		retirement_reason: o.retirement_reason,
		on_central_deputation: o.central_deputation.on_deputation,
		deputation_start_date: o.central_deputation.start_date,
		deputation_expiry_date: o.central_deputation.expiry_date,
		deputation_tenure_type: o.central_deputation.tenure_type,
		date_of_joining: o.date_of_joining
	};
}

function writeParquet(path, rows, columns) {
	const columnData = columns.map((name) => ({ name, data: rows.map((r) => r[name]) }));
	return writeFile(path, Buffer.from(parquetWriteBuffer({ columnData, compressed: true })));
}

async function main() {
	const docs = (await parquetReadObjects({ file: await asyncBufferFromFile(COMBINED) })).map(
		nestedOfficer
	);
	console.log(`Read ${docs.length} officers from ${COMBINED}`);

	await mkdir(DATA_DIR, { recursive: true });

	await writeParquet(join(DATA_DIR, 'officers.parquet'), docs.map(directoryRow), OFFICER_COLUMNS);
	console.log(`  officers.parquet: ${docs.length} rows`);

	await copyFile(EXPERIENCE, join(DATA_DIR, 'experience.parquet'));
	console.log('  experience.parquet: copied from the dataset');

	const education = [];
	for (const o of docs)
		for (const e of o.education)
			education.push({
				identity_no: o.identity_no,
				qualification_university_institute: e.qualification_university_institute ?? ''
			});
	await writeParquet(join(DATA_DIR, 'education.parquet'), education, [
		'identity_no',
		'qualification_university_institute'
	]);
	console.log(`  education.parquet: ${education.length} rows`);

	const buckets = Array.from({ length: CHUNK_COUNT }, () => []);
	for (const o of docs) buckets[shardOf(o.identity_no)].push(o);

	await mkdir(OFFICERS_DIR, { recursive: true });
	for (const name of await readdir(OFFICERS_DIR).catch(() => []))
		if (name.endsWith('.parquet')) await rm(join(OFFICERS_DIR, name));

	const columns = Object.keys(docs[0]);
	const width = String(CHUNK_COUNT - 1).length;
	for (let i = 0; i < CHUNK_COUNT; i++) {
		const nn = String(i).padStart(width, '0');
		await writeParquet(join(OFFICERS_DIR, `chunk-${nn}.parquet`), buckets[i], columns);
	}
	const counts = buckets.map((b) => b.length);
	console.log(
		`  officers/chunk-*.parquet: ${CHUNK_COUNT} chunks, ` +
			`${Math.min(...counts)}-${Math.max(...counts)} officers each`
	);
}

main().catch((err) => {
	console.error(err);
	process.exit(1);
});
