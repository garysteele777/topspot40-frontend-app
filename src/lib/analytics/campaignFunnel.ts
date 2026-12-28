const campaigns = {
    'es-mx-us': {language: 'es', story: 'history_of_corrido'},
    'pt-br': {language: 'pt-BR', story: 'story_of_samba'}
} as const;

export type CampaignId = keyof typeof campaigns;
export type CampaignVisit = {id: CampaignId; qa: boolean};

export function campaignVisit(id: string | null, query: URLSearchParams): CampaignVisit | null {
    if (id !== 'es-mx-us' && id !== 'pt-br') return null;
    return {id, qa: query.get('qa') === '1'};
}

export function campaignProgram(visit: CampaignVisit) {
    return campaigns[visit.id];
}

export function campaignSignupUrl(visit: CampaignVisit): string {
    const query = new URLSearchParams({campaign: visit.id});
    if (visit.qa) query.set('qa', '1');
    return `/signup-official?${query}`;
}

type Stage =
    | 'landing_viewed'
    | 'story_play_requested'
    | 'story_started'
    | 'story_unavailable'
    | 'signup_opened'
    | 'code_requested'
    | 'code_sent'
    | 'code_send_failed'
    | 'code_submitted'
    | 'code_verified'
    | 'code_verification_failed'
    | 'account_creation_failed'
    | 'signup_completed';

type SignupFailure = 'rate_limited' | 'request_failed';

export function captureCampaignStage(
    client: {capture: (event: string, properties: Record<string, string | number>) => unknown},
    visit: CampaignVisit | null,
    stage: Stage,
    reason?: SignupFailure
): void {
    if (!visit) return;
    const {language, story} = campaignProgram(visit);
    try {
        client.capture(`campaign_${stage}`, {
            campaign: visit.id,
            campaign_qa: visit.qa ? 1 : 0,
            site_language: language,
            story_slug: story,
            ...(reason ? {reason} : {})
        });
    } catch {
        // Reporting must leave playback and registration usable.
    }
}
