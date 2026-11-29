<script lang="ts">
	const recordings = import.meta.glob<string>('/src/lib/assets/monty-audio/*.mp3', {
		eager: true,
		import: 'default',
		query: '?url'
	});

	const sermons = [
		{ file: '01_The_Child_in_the_Midst', title: 'The Child in the Midst' },
		{ file: '02_The_Consuming_Fire', title: 'The Consuming Fire' },
		{ file: '03_The_Higher_Faith', title: 'The Higher Faith' },
		{ file: '04_It_Shall_Not_Be_Forgiven', title: 'It Shall Not Be Forgiven' },
		{ file: '05_The_New_Name', title: 'The New Name' },
		{ file: '06_The_Heart_with_the_Treasure', title: 'The Heart with the Treasure' },
		{ file: '07_The_Temptation_in_the_Wilderness', title: 'The Temptation in the Wilderness' },
		{ file: '08_The_Eloi', title: 'The Eloi' },
		{ file: '09_The_Hands_of_the_Father', title: 'The Hands of the Father' }
	].map(({ file, title }) => ({
		title,
		number: file.slice(0, 2),
		audioUrl: recordings['/src/lib/assets/monty-audio/' + file + '.mp3']
	}));

	let playing: HTMLAudioElement | undefined;

	function pauseOtherSermon(player: HTMLAudioElement) {
		if (playing !== player) playing?.pause();
		playing = player;
	}
</script>

<svelte:head>
	<title>George MacDonald’s Unspoken Sermons for Dummies | Audiobook</title>
	<meta name="robots" content="noindex" />
</svelte:head>

<main class="book">
	<header>
		<p class="format">Audiobook</p>
		<h1>George MacDonald’s<br class="title-break" /> Unspoken Sermons for Dummies</h1>
	</header>

	<section aria-labelledby="series-title">
		<h2 id="series-title">Series One</h2>
		<ol class="sermons">
			{#each sermons as sermon (sermon.number)}
				<li>
					<span class="number" aria-hidden="true">{sermon.number}</span>
					<div class="track">
						<h3>{sermon.title}</h3>
						{#if sermon.audioUrl}
							<audio
								aria-label={sermon.title}
								controls
								preload="none"
								src={sermon.audioUrl}
								onplay={(event) => pauseOtherSermon(event.currentTarget)}
							></audio>
						{:else}
							<p>Audio unavailable</p>
						{/if}
					</div>
				</li>
			{/each}
		</ol>
	</section>
</main>

<style>
	.book {
		box-sizing: border-box;
		min-height: 100vh;
		padding: clamp(2rem, 6vw, 5rem) clamp(1rem, 5vw, 3rem);
		background: #f7f2e8;
		color: #27251e;
		font-family: system-ui, sans-serif;
	}

	header,
	section {
		max-width: 48rem;
		margin-inline: auto;
	}

	header {
		padding-block-end: clamp(1.5rem, 4vw, 3rem);
		border-bottom: 2px solid #405747;
	}

	.format {
		margin: 0 0 0.65rem;
		color: #405747;
		font-weight: 650;
	}

	h1,
	h2,
	h3 {
		font-family: Georgia, 'Times New Roman', serif;
	}

	h1 {
		margin: 0;
		font-size: clamp(2.25rem, 6.2vw, 4.5rem);
		font-weight: 500;
		line-height: 1.06;
		letter-spacing: -0.025em;
	}

	h2 {
		margin-block: 1.75rem 0.65rem;
		font-size: 1.75rem;
		font-weight: 500;
	}

	.sermons {
		margin: 0;
		padding: 0;
		list-style: none;
	}

	li {
		display: grid;
		grid-template-columns: 2rem minmax(0, 1fr);
		gap: 0.6rem;
		padding: 1rem 0.35rem;
		border-bottom: 1px solid #d5cdbd;
	}

	.number,
	.track p {
		color: #545343;
	}

	.number {
		padding-block-start: 0.2rem;
		font-variant-numeric: tabular-nums;
	}

	h3 {
		margin: 0;
		font-size: 1.3rem;
		line-height: 1.25;
	}

	.track p {
		margin: 0.35rem 0 0;
	}

	audio {
		display: block;
		width: min(100%, 29rem);
		margin-top: 0.5rem;
	}

	@media (max-width: 30rem) {
		.title-break {
			display: none;
		}
	}
</style>
