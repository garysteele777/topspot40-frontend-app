import {backendUrl} from '../api/backendBase';
import type {Language, SelectionState} from '../stores/selection';

type SiteLanguage = 'en' | 'es' | 'pt-BR';
type FirstPlay = {
    program_id: string;
    program_name: string;
    play_mode: 'guided_play' | 'auto_play';
    site_language: SiteLanguage;
};

type CampaignEvent =
    | {event: 'sign_up'; method: 'email'; site_language: SiteLanguage}
    | ({event: 'first_play'} & FirstPlay);

function pushCampaignEvent(event: CampaignEvent): void {
    if (typeof window === 'undefined') return;
    const target = window as Window & {dataLayer?: unknown[]};
    (target.dataLayer ??= []).push(event);
}

export function reportCampaignSignup(language: SiteLanguage): void {
    pushCampaignEvent({event: 'sign_up', method: 'email', site_language: language});
}

export function campaignFirstPlayDetails(
    selection: Pick<SelectionState, 'programType' | 'context' | 'language'>,
    programName: string,
    automatic: boolean
): FirstPlay {
    const context = selection.context ?? {};
    const scope = [
        context.decade, context.genre, context.collection_slug, context.collection_group_slug,
        context.artist_id, context.favoritesGroup, context.radioGenres,
        context.radioCollectionGroups, context.artistRadioGenres
    ].filter(Boolean);
    const language: Language = selection.language;

    return {
        program_id: [selection.programType, ...scope].join('|'),
        program_name: programName,
        play_mode: automatic ? 'auto_play' : 'guided_play',
        site_language: language === 'ptbr' ? 'pt-BR' : language
    };
}

export function createCampaignFirstPlayReporter() {
    let pending = false;
    let resolved = false;

    return async (program: FirstPlay): Promise<void> => {
        if (pending || resolved) return;
        pending = true;
        try {
            const response = await fetch(backendUrl('/api/campaign/first-play'), {
                method: 'POST',
                credentials: 'include',
                headers: {'Content-Type': 'application/json'},
                body: JSON.stringify({event: 'first_play'}),
                keepalive: true
            });
            if (response.status === 401) {
                resolved = true;
                return;
            }
            if (!response.ok) return;
            const result = await response.json();
            if (typeof result?.recorded !== 'boolean') return;
            resolved = true;
            if (result.recorded) pushCampaignEvent({event: 'first_play', ...program});
        } catch {
            // Analytics must leave playback running and allow a later attempt.
        } finally {
            pending = false;
        }
    };
}
