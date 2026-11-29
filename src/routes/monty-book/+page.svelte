<script lang="ts">
	import { acknowledgements, opening, series, type Chapter } from './chapters';

	type Transcript = { summary?: string; paragraphs: string[] };

	const recordings: Partial<Record<string, string>> = import.meta.glob<string>('/src/lib/assets/monty-audio/*.mp3', {
		eager: true,
		import: 'default',
		query: '?url'
	});
	const transcripts: Partial<Record<string, () => Promise<Transcript>>> = import.meta.glob<Transcript>('/src/lib/assets/monty-text/*.json', {
		import: 'default'
	});

	let player: HTMLAudioElement;
	let activeChapter = $state<Chapter>();
	let playbackError = $state(false);
	const openTranscripts = $state<Partial<Record<string, Promise<Transcript>>>>({});

	function readAlong(file: string, details: HTMLDetailsElement) {
		if (!details.open || openTranscripts[file]) return;
		const loadTranscript = transcripts['/src/lib/assets/monty-text/' + file + '.json'];
		if (loadTranscript) openTranscripts[file] = loadTranscript();
	}

	async function play(chapter: Chapter, url: string) {
		playbackError = false;
		if (activeChapter?.file !== chapter.file) {
			activeChapter = chapter;
			player.src = url;
		}
		try {
			await player.play();
		} catch (error) {
			if (activeChapter?.file === chapter.file && !(error instanceof DOMException && error.name === 'AbortError')) {
				playbackError = true;
			}
		}
	}
</script>

<svelte:head>
	<title>George MacDonald’s Unspoken Sermons for Dummies | Audiobook</title>
	<meta name="robots" content="noindex" />
</svelte:head>

{#snippet chapterRow(chapter: Chapter)}
	{@const audioUrl = recordings['/src/lib/assets/monty-audio/' + chapter.file + '.mp3']}
	{@const canRead = '/src/lib/assets/monty-text/' + chapter.file + '.json' in transcripts}
	{@const transcriptPromise = openTranscripts[chapter.file]}
	<li class="chapter">
		<h3>
			{#if chapter.number}<span class="number">{chapter.number}</span>{/if}
			{chapter.title}
		</h3>
		<div class="actions">
			{#if audioUrl}
				<button type="button" aria-label={'Play ' + chapter.title} onclick={() => play(chapter, audioUrl)}>
					Play
				</button>
			{:else}
				<span class="status">Audio unavailable</span>
			{/if}
		</div>
		{#if canRead}
			<details class="read-along" ontoggle={(event) => readAlong(chapter.file, event.currentTarget)}>
				<summary>Read along<span class="sr-only"> with {chapter.title}</span></summary>
				{#if transcriptPromise}
					{#await transcriptPromise}
						<p role="status">Loading text…</p>
					{:then transcript}
						<div class="transcript">
							{#if transcript.summary}
								<h4>Summary</h4>
								<p>{transcript.summary}</p>
								<h4>Sermon</h4>
							{/if}
							{#each transcript.paragraphs as paragraph}
								<p>{paragraph}</p>
							{/each}
						</div>
					{:catch}
						<p role="status">The text couldn’t load. Refresh the page to try again.</p>
					{/await}
				{/if}
			</details>
		{/if}
	</li>
{/snippet}

<main class="book">
	<header>
		<p class="format">Audiobook</p>
		<h1>George MacDonald’s<br class="title-break" /> Unspoken Sermons for Dummies</h1>
		<p class="byline">By Monty Lahr</p>
		<details class="about">
			<summary>About George MacDonald</summary>
			<p>
				George MacDonald (1824–1905) was a Scottish minister, poet, and novelist from Huntly.
				He wrote fairy tales such as <cite>At the Back of the North Wind</cite> and adult
				fantasies such as <cite>Phantastes</cite>. His fiction influenced writers including
				C. S. Lewis.
			</p>
			<p>
				In <cite>Unspoken Sermons</cite>, MacDonald explores what it means to trust God
				as a loving Father and put Jesus’ teachings into practice. Monty Lahr’s audiobook
				presents shortened versions of all 36 sermons, with summaries and commentary.
			</p>
			<ul>
				<li><a href="https://georgemacdonald.org/books/unspoken-sermons/index.html">Read the original Unspoken Sermons</a> at George MacDonald Books</li>
				<li><a href="https://www.wheaton.edu/academics/academic-centers/wadecenter/authors/george-macdonald/macdonald-resources">Explore biographies and archives</a> at Wheaton College’s Wade Center</li>
			</ul>
		</details>
	</header>

	<section class="player" aria-label="Audiobook player" hidden={!activeChapter}>
		<p aria-live="polite">{activeChapter?.title}</p>
		<audio bind:this={player} controls preload="none" aria-label={activeChapter?.title ?? 'Audiobook'}></audio>
		{#if playbackError}
			<p class="status" role="status">Couldn’t start the audio. Try pressing Play again.</p>
		{/if}
	</section>

	<section class="catalog" aria-label="Audiobook chapters">
		<ul class="chapters" aria-label="Opening chapters">
			{#each opening as chapter (chapter.file)}
				{@render chapterRow(chapter)}
			{/each}
		</ul>

		{#each series as group, index (group.title)}
			<details class="series" name="monty-series" open={index === 0}>
				<summary>{group.title}</summary>
				<ol class="chapters" aria-label={group.title}>
					{#each group.chapters as chapter (chapter.file)}
						{@render chapterRow(chapter)}
					{/each}
				</ol>
			</details>
		{/each}

		<ul class="chapters closing" aria-label="Closing chapter">
			{@render chapterRow(acknowledgements)}
		</ul>
	</section>
</main>

<style>
	.book {
		box-sizing: border-box;
		min-height: 100vh;
		padding: clamp(1.5rem, 5vw, 4rem) clamp(1rem, 5vw, 3rem);
		background: #f7f2e8;
		color: #27251e;
		font-family: system-ui, sans-serif;
	}

	header,
	.catalog,
	.player {
		max-width: 48rem;
		margin-inline: auto;
	}

	header {
		padding-block-end: clamp(1.25rem, 4vw, 2.25rem);
		border-bottom: 2px solid #405747;
	}

	.format {
		margin: 0 0 0.65rem;
		color: #405747;
		font-weight: 650;
	}

	h1,
	h3,
	.series > summary {
		font-family: Georgia, 'Times New Roman', serif;
	}

	h1 {
		margin: 0;
		font-size: clamp(2.25rem, 5.6vw, 4rem);
		font-weight: 500;
		line-height: 1.08;
		letter-spacing: -0.025em;
	}

	.byline {
		margin: 0.85rem 0 0;
		font-size: 1.15rem;
	}

	.about {
		margin-top: 1rem;
		max-width: 65ch;
		line-height: 1.6;
	}

	.about > summary {
		color: #344938;
		font-weight: 650;
	}

	.about p,
	.about ul {
		margin: 0.65rem 0 0;
	}

	.about ul {
		padding-inline-start: 1.25rem;
	}

	.about a {
		color: #344938;
		text-underline-offset: 0.2em;
	}

	.player {
		position: sticky;
		top: 0;
		z-index: 1;
		box-sizing: border-box;
		padding: 0.75rem 1rem;
		background: #e9eee5;
		border: 1px solid #a3b3a4;
		border-radius: 0.5rem;
	}

	.player p {
		margin: 0 0 0.3rem;
		font-weight: 650;
	}

	.player audio {
		display: block;
		width: min(100%, 31rem);
	}

	.player .status {
		margin-top: 0.3rem;
	}

	.catalog {
		padding-top: 0.75rem;
	}

	.chapters {
		margin: 0;
		padding: 0;
		list-style: none;
	}

	.chapter {
		padding: 0.85rem 0.25rem;
		border-bottom: 1px solid #d5cdbd;
	}

	h3 {
		margin: 0;
		font-size: 1.25rem;
		line-height: 1.3;
	}

	.number {
		display: inline-block;
		min-width: 2rem;
		color: #545343;
		font: 0.9rem system-ui, sans-serif;
		font-variant-numeric: tabular-nums;
	}

	.actions,
	.read-along {
		margin-top: 0.45rem;
	}

	.actions button {
		padding: 0.45rem 1rem;
		border: 1px solid #405747;
		border-radius: 0.35rem;
		background: #405747;
		color: #fff;
		font: inherit;
		font-weight: 650;
		cursor: pointer;
	}

	.actions button:hover {
		background: #2c4134;
	}

	.status {
		color: #545343;
	}

	.series {
		margin: 0.8rem 0;
		border: 1px solid #bfb5a4;
		border-radius: 0.4rem;
	}

	summary {
		cursor: pointer;
	}

	.series > summary {
		padding: 0.85rem 1rem;
		font-size: 1.35rem;
		font-weight: 600;
	}

	.series .chapters {
		padding-inline: 1rem;
	}

	.series .chapter:last-child {
		border-bottom: 0;
	}

	.read-along > summary {
		width: fit-content;
		padding: 0.3rem 0;
		color: #344938;
		font-weight: 650;
	}

	.transcript {
		max-width: 66ch;
		margin-top: 0.55rem;
		padding: 0.2rem clamp(0.75rem, 3vw, 1.2rem);
		border-inline-start: 2px solid #9eac9d;
		font-family: Georgia, 'Times New Roman', serif;
		font-size: clamp(1.05rem, 3vw, 1.2rem);
		line-height: 1.7;
	}

	.transcript h4 {
		margin: 0.75rem 0 0;
	}

	.transcript p {
		margin: 0.65rem 0;
	}

	.closing {
		margin-top: 0.85rem;
	}

	:focus-visible {
		outline: 2px solid #344938;
		outline-offset: 3px;
	}

	.sr-only {
		position: absolute;
		width: 1px;
		height: 1px;
		overflow: hidden;
		clip-path: inset(50%);
	}

	@media (max-width: 30rem) {
		.title-break {
			display: none;
		}
	}
</style>
