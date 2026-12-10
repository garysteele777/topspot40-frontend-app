<script lang="ts">
    export let compact = false;
    export let logoOnly = false;
    export let trackId: string | null | undefined = null;
    export let language: string | null | undefined = 'en';

    const labels: Record<string, string> = {
        en: 'Open in Spotify',
        es: 'Abrir en Spotify',
        ptbr: 'Abrir no Spotify',
        'pt-BR': 'Abrir no Spotify'
    };

    $: id = (trackId ?? '').trim().replace(/^spotify:track:/, '');
    $: valid = /^[A-Za-z0-9]{22}$/.test(id);
    $: label = labels[language ?? 'en'] ?? labels.en;
</script>

{#if valid}
    <div class="attribution" class:compact>
        <a
            href={'https://open.spotify.com/track/' + id}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={label}
            title={label}
        >
            <img src="/spotify-logo-white.svg" alt="Spotify"/>
            {#if !logoOnly}<span>{label}</span>{/if}
        </a>
    </div>
{/if}

<style>
    .attribution {
        display: flex;
        justify-content: center;
        margin: 5px 0;
    }

    a {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: 12px;
        padding: 10px 14px;
        background: #000;
        border-radius: 8px;
        color: #fff;
        font-size: 12px;
        text-decoration: none;
    }

    img {
        width: 80px;
        height: auto;
        object-fit: contain;
    }

    a:hover span {
        text-decoration: underline;
    }

    a:focus-visible {
        outline: 2px solid white;
        outline-offset: 3px;
    }

    .compact {
        margin: 2px 0;
        justify-content: flex-start;
    }

    .compact a {
        padding: 6px 10px;
        gap: 8px;
        font-size: 11px;
    }

    .compact img {
        width: 70px;
    }
</style>
