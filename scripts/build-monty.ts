import { readdirSync, renameSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { svelte } from '@sveltejs/vite-plugin-svelte';
import { build } from 'vite';
import { acknowledgements, opening, series } from '../src/routes/monty-book/chapters';

const root = fileURLToPath(new URL('..', import.meta.url));
const output = join(root, 'build', 'monty');
const chapters = [...opening, ...series.flatMap((group) => group.chapters), acknowledgements];

function checkAssets(folder: string, extension: string) {
	const directory = join(root, 'src', 'lib', 'assets', folder);
	const expected = new Set(chapters.map((chapter) => chapter.file + extension));
	const found = new Set(
		readdirSync(directory, { withFileTypes: true })
			.filter((entry) => entry.isFile() && entry.name.endsWith(extension))
			.map((entry) => entry.name)
	);
	const missing = [...expected].filter(
		(file) => !found.has(file) || statSync(join(directory, file)).size === 0
	);
	const extra = [...found].filter((file) => !expected.has(file));

	if (missing.length > 0 || extra.length > 0) {
		console.error(`Check src/lib/assets/${folder} before publishing.`);
		if (missing.length > 0) console.error('Missing or empty files:\n  ' + missing.join('\n  '));
		if (extra.length > 0) console.error('Move extra files out of this folder:\n  ' + extra.join('\n  '));
		return false;
	}
	return true;
}

const audioReady = checkAssets('monty-audio', '.mp3');
const textReady = checkAssets('monty-text', '.json');
if (!audioReady || !textReady) process.exit(1);

await build({
	root,
	configFile: false,
	publicDir: false,
	envDir: false,
	plugins: [svelte({ configFile: false })],
	build: {
		outDir: output,
		emptyOutDir: true,
		assetsInlineLimit: 0,
		rollupOptions: { input: join(root, 'scripts', 'monty', 'index.html') }
	}
});

renameSync(join(output, 'scripts', 'monty', 'index.html'), join(output, 'index.html'));
writeFileSync(join(output, '_headers'), '/*\n  X-Robots-Tag: noindex\n');
console.log(`\nReady for Netlify: ${output} (${chapters.length} recordings and read-along sections).`);
