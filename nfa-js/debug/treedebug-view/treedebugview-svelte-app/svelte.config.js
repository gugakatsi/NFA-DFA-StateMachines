import adapter from '@sveltejs/adapter-auto';
import logcat from "./src/lib/logger/Logcat.js";

/** @type {import('@sveltejs/kit').Config} */
const config = {
	kit: {
		// adapter-auto only supports some environments, see https://svelte.dev/docs/kit/adapter-auto for a list.
		// If your environment is not supported, or you settled on a specific environment, switch out the adapter.
		// See https://svelte.dev/docs/kit/adapters for more information about adapters.
		adapter: adapter()
	}
};

// FIXME: SAVE LOG FILES DEBUG_ONLY
process.on('SIGINT', () => {
	logcat.printLogs();
	process.exit(); // Exit the process
});

export default config;
