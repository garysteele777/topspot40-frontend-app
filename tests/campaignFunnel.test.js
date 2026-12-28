import test from 'node:test';
import assert from 'node:assert/strict';
import {
    campaignProgram,
    campaignSignupUrl,
    campaignVisit,
    captureCampaignStage
} from '../src/lib/analytics/campaignFunnel.ts';

test('both campaign routes resolve to a local-language guest story', () => {
    const spanish = campaignVisit('es-mx-us', new URLSearchParams());
    const portuguese = campaignVisit('pt-br', new URLSearchParams());
    assert.ok(spanish && portuguese);
    assert.deepEqual(campaignProgram(spanish), {language: 'es', story: 'history_of_corrido'});
    assert.deepEqual(campaignProgram(portuguese), {language: 'pt-BR', story: 'story_of_samba'});
    assert.equal(campaignVisit('unknown', new URLSearchParams()), null);
});

test('signup navigation preserves the campaign and QA flag and discards unrelated parameters', () => {
    const visit = campaignVisit('pt-br', new URLSearchParams('qa=1&unrelated=ignored'));
    assert.ok(visit);
    const url = new URL(campaignSignupUrl(visit), 'https://topspot40.com');
    assert.equal(url.pathname, '/signup-official');
    assert.equal(url.search, '?campaign=pt-br&qa=1');
    assert.deepEqual(campaignVisit(url.searchParams.get('campaign'), url.searchParams), visit);
});

test('campaign events use fixed analytics properties and tolerate failures', () => {
    /** @type {Array<[string, Record<string, string | number>]>} */
    const calls = [];
    const client = {
        /** @param {string} name @param {Record<string, string | number>} properties */
        capture: (name, properties) => calls.push([name, properties])
    };
    const visit = campaignVisit('es-mx-us', new URLSearchParams('qa=1'));
    captureCampaignStage(client, visit, 'code_send_failed', 'rate_limited');
    captureCampaignStage(client, null, 'code_requested');
    assert.deepEqual(calls, [['campaign_code_send_failed', {
        campaign: 'es-mx-us',
        campaign_qa: 1,
        site_language: 'es',
        story_slug: 'history_of_corrido',
        reason: 'rate_limited'
    }]]);
    assert.doesNotThrow(() => captureCampaignStage({
        capture: () => { throw new Error('Analytics unavailable'); }
    }, visit, 'code_requested'));
});
