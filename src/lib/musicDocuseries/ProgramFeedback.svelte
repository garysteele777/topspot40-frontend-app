<script lang="ts">
    import {pushCampaignEvent} from '$lib/analytics/campaignEvents';
    import {submitFeedback} from '$lib/api/feedback';

    export let programId: string;
    export let language: 'en' | 'es' | 'ptbr';

    const translations = {
        en: {heading: 'How was this program?', liked: 'Did you like it?', stuck: 'Did you get stuck?', yes: 'Yes', no: 'No', send: 'Send feedback', thanks: 'Thanks for your feedback.', error: 'We couldn’t save your feedback. Please try again.'},
        es: {heading: '¿Qué te pareció el programa?', liked: '¿Te gustó?', stuck: '¿Tuviste alguna dificultad?', yes: 'Sí', no: 'No', send: 'Enviar comentarios', thanks: 'Gracias por tus comentarios.', error: 'No pudimos guardar tus comentarios. Inténtalo de nuevo.'},
        ptbr: {heading: 'O que você achou do programa?', liked: 'Você gostou?', stuck: 'Teve alguma dificuldade?', yes: 'Sim', no: 'Não', send: 'Enviar opinião', thanks: 'Obrigado pela sua opinião.', error: 'Não foi possível salvar sua opinião. Tente novamente.'}
    };
    $: text = translations[language];
    let liked: boolean | undefined;
    let gotStuck: boolean | undefined;
    let pending = false;
    let sent = false;
    let failed = false;

    async function submit() {
        if (liked === undefined || gotStuck === undefined || pending || sent) return;
        const answers = {liked, got_stuck: gotStuck, program_id: programId, site_language: language === 'ptbr' ? 'pt-BR' as const : language};
        pending = true;
        failed = false;
        try {
            await submitFeedback({
                type: 'feedback',
                title: 'Program feedback',
                message: 'Two-question program feedback',
                metadata: answers
            });
            sent = true;
            pushCampaignEvent({event: 'feedback_submitted', ...answers});
        } catch {
            failed = true;
        } finally {
            pending = false;
        }
    }
</script>

{#if sent}
    <p role="status">{text.thanks}</p>
{:else}
    <form on:submit|preventDefault={submit}>
        <h2>{text.heading}</h2>
        <fieldset disabled={pending}>
            <legend>{text.liked}</legend>
            <label><input type="radio" bind:group={liked} value={true} /> {text.yes}</label>
            <label><input type="radio" bind:group={liked} value={false} /> {text.no}</label>
        </fieldset>
        <fieldset disabled={pending}>
            <legend>{text.stuck}</legend>
            <label><input type="radio" bind:group={gotStuck} value={true} /> {text.yes}</label>
            <label><input type="radio" bind:group={gotStuck} value={false} /> {text.no}</label>
        </fieldset>
        {#if failed}<p role="alert">{text.error}</p>{/if}
        <button disabled={pending || liked === undefined || gotStuck === undefined}>{text.send}</button>
    </form>
{/if}

<style>
    form {margin: 24px auto 0; max-width: 26rem; padding: 16px; border: 1px solid #cfb87c66; border-radius: 12px;}
    h2 {font-size: 1.15rem; margin: 0 0 12px;}
    fieldset {margin: 0 0 12px; border: 0;}
    legend {margin: 0 auto;}
    label {display: inline-flex; align-items: center; min-height: 44px; padding: 0 10px;}
    button {min-height: 44px; border: 1px solid #cfb87c; border-radius: 999px; background: #cfb87c; color: #111; padding: 0 16px; font: inherit; font-weight: 700;}
    button:disabled {opacity: .55;}
</style>
