<script lang="ts">
    import { tutorialCopy, tutorialUrls, type TutorialKind, type TutorialLanguage } from '$lib/tutorials/tutorialLinks';

    export let tutorial: TutorialKind;
    export let language: TutorialLanguage = 'en';
    export let menu = false;
    $: copy = tutorialCopy[language];
    $: label = tutorial === 'playlist' ? copy.playlist : copy.watch;
</script>

{#if tutorialUrls[tutorial]}
    <a
        class="tutorial-link"
        class:menu-link={menu}
        href={tutorialUrls[tutorial]}
        target="_blank"
        rel="noopener noreferrer"
        role={menu ? 'menuitem' : undefined}
        aria-label={`${label}. ${copy.newTab}`}
        title={copy.newTab}
    >
        <span aria-hidden="true">▶</span> {label}
        <span class="new-tab" aria-hidden="true">↗</span>
    </a>
{/if}

<style>
    .tutorial-link {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: .45rem;
        min-height: 44px;
        padding: .45rem .7rem;
        box-sizing: border-box;
        color: #ffe18a;
        background: #080705;
        border: 1px solid #b89636;
        border-radius: 8px;
        font: inherit;
        font-size: .9rem;
        line-height: 1.4;
        text-align: center;
        text-decoration: none;
        white-space: normal;
    }
    .tutorial-link:hover { background: #30270d; text-decoration: underline; }
    .tutorial-link:focus-visible { outline: 3px solid #ffe18a; outline-offset: 3px; }
    .menu-link { display: flex; justify-content: flex-start; width: 100%; border: 0; border-radius: 0; padding: .65rem 1rem; }
    .new-tab { font-size: .9em; }
</style>
