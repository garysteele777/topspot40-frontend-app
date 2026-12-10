<script lang="ts">
    import {currentTrack} from '$lib/carmode/CarMode.store';
    import SpotifyAttribution from '$lib/components/car/SpotifyAttribution.svelte';

    $: albumArtwork = $currentTrack?.albumArtwork;
</script>

<section class="showcase-panel">
    {#if albumArtwork}
        <div class="artwork-stack">
            <img
                class="artwork"
                src={albumArtwork}
                alt="Album artwork"
            />
        </div>
    {:else}
        <div class="placeholder">No Artwork</div>
    {/if}

    <SpotifyAttribution trackId={$currentTrack?.spotifyTrackId}/>
</section>

<style>
    .showcase-panel {
        border: 1px solid rgba(207, 184, 124, 0.35);
        border-radius: 22px;
        background: rgba(255, 255, 255, 0.04);
        display: grid;
        place-items: center;
        min-height: 400px;
        padding: 1rem;
        overflow: hidden;
        gap: 12px;
    }

    .artwork-stack {
        width: min(94%, 680px);
        display: grid;
        place-items: center;
    }

    .artwork {
        max-width: 100%;
        max-height: 65vh;
        width: auto;
        height: auto;
        object-fit: contain;
        border-radius: 8px;
    }

    .placeholder {
        color: rgba(255, 255, 255, 0.7);
        text-transform: uppercase;
        letter-spacing: 0.14em;
    }
</style>
