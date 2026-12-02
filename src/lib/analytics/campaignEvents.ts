import {getBackendUrl} from '../config';

type SiteLanguage = 'en' | 'es' | 'pt-BR';
type Program = {
    program_id: string;
    program_name: string;
    play_mode: 'docuseries';
    site_language: SiteLanguage;
};
type ProgramFeedback = Pick<Program, 'program_id' | 'site_language'> & {
    liked: boolean;
    got_stuck: boolean;
};
type CampaignEvent =
    | {event: 'sign_up'; method: 'email'; site_language: SiteLanguage}
    | ({event: 'first_play' | 'program_completed'} & Program)
    | ({event: 'feedback_submitted'} & ProgramFeedback);

export function pushCampaignEvent(event: CampaignEvent): void {
    if (typeof window === 'undefined') return;
    const target = window as Window & {dataLayer?: unknown[]};
    (target.dataLayer ??= []).push(event);
}

export async function confirmDocuseriesMilestone(
    event: 'first_play' | 'program_completed',
    storySlug: string,
    playbackId: string,
    program: Program
): Promise<void> {
    try {
        const response = await fetch(`${getBackendUrl()}/api/campaign/docuseries-event`, {
            method: 'POST',
            credentials: 'include',
            headers: {'Content-Type': 'application/json'},
            body: JSON.stringify({event, story_slug: storySlug, playback_id: playbackId}),
            keepalive: true
        });
        if (!response.ok) return;
        const result = await response.json();
        if (result?.recorded === true) pushCampaignEvent({event, ...program});
    } catch {
        // Tracking failures must not interrupt playback.
    }
}
