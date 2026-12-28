<script lang="ts">
    import {onMount} from 'svelte';
    import posthog from 'posthog-js';
    import {campaignProgram, captureCampaignStage} from '$lib/analytics/campaignFunnel';
    import {initializePostHog} from '$lib/analytics/posthog';
    import {writeLanguagePreference} from '$lib/languagePreferences';
    import DocuseriesPlayer from '$lib/musicDocuseries/DocuseriesPlayer.svelte';
    import type {PageData} from './$types';

    export let data: PageData;

    let trackedCampaign: string | undefined;
    let mounted = false;
    $: program = campaignProgram(data.visit);
    $: search = new URLSearchParams({slug: program.story, language: program.language}).toString();
    $: if (mounted) trackPage(data.visit);

    function trackPage(visit: PageData['visit']) {
        const key = `${visit.id}:${visit.qa}`;
        if (key === trackedCampaign) return;
        trackedCampaign = key;
        initializePostHog(posthog);
        try {
            writeLanguagePreference(campaignProgram(visit).language === 'es' ? 'es' : 'ptbr');
        } catch {
            // The player and registration links already carry the selected language.
        }
        captureCampaignStage(posthog, visit, 'landing_viewed');
    }

    onMount(() => { mounted = true; });
</script>

<svelte:head>
    <title>{program.language === 'es' ? 'El corrido' : 'A história do samba'} | TopSpot40</title>
    <meta name="robots" content="noindex,follow"/>
</svelte:head>

<main lang={program.language} aria-label="TopSpot40">
    {#key data.visit.id + ':' + data.visit.qa}
        <DocuseriesPlayer {search} campaign={data.visit}/>
    {/key}
</main>
