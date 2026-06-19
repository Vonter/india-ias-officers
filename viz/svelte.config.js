import adapter from '@sveltejs/adapter-static';
import { vitePreprocess } from '@sveltejs/vite-plugin-svelte';

/** @type {import('@sveltejs/kit').Config} */
const config = {
	preprocess: vitePreprocess(),
	compilerOptions: {
		runes: true
	},
	kit: {
		adapter: adapter({
			// Keep prerendered index.html (with SEO tags) separate from the SPA shell.
			// Cloudflare Pages serves 404.html for unmatched routes; no _redirects needed.
			fallback: '404.html'
		})
	}
};

export default config;
