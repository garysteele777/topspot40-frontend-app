import test from 'node:test';
import assert from 'node:assert/strict';
import {
    campaignFirstPlayDetails,
    createCampaignFirstPlayReporter,
    reportCampaignSignup
} from '../src/lib/analytics/campaignEvents.ts';

const firstPlay = campaignFirstPlayDetails(
    {programType: 'PROGRAM_DG', context: {decade: '1980s', genre: 'pop'}, language: 'ptbr'},
    '1980s Pop',
    false
);

/** @param {import('node:test').TestContext} t */
function installDataLayer(t) {
    /** @type {unknown[]} */
    const dataLayer = [];
    Object.defineProperty(globalThis, 'window', {configurable: true, value: {dataLayer}});
    t.after(() => Reflect.deleteProperty(globalThis, 'window'));
    return dataLayer;
}

test('signup sends its method and locale without account data', t => {
    const dataLayer = installDataLayer(t);

    reportCampaignSignup('es');
    assert.deepEqual(dataLayer, [{event: 'sign_up', method: 'email', site_language: 'es'}]);
});

test('first play waits for an authenticated receipt and emits once', async t => {
    const dataLayer = installDataLayer(t);
    /** @type {typeof globalThis.fetch} */
    const acceptReceipt = async (url, options) => {
        assert.match(String(url), /\/api\/campaign\/first-play$/);
        assert.equal(options?.credentials, 'include');
        return Response.json({recorded: true});
    };
    const fetch = t.mock.method(globalThis, 'fetch', acceptReceipt);

    const report = createCampaignFirstPlayReporter();
    const firstRequest = report(firstPlay);
    assert.deepEqual(dataLayer, []);
    await Promise.all([firstRequest, report(firstPlay)]);
    await report(firstPlay);

    assert.equal(fetch.mock.callCount(), 1);
    assert.deepEqual(dataLayer, [{
        event: 'first_play',
        program_id: 'PROGRAM_DG|1980s|pop',
        program_name: '1980s Pop',
        play_mode: 'guided_play',
        site_language: 'pt-BR'
    }]);
});

test('first play retries after a server error and ignores an existing receipt', async t => {
    const dataLayer = installDataLayer(t);
    const fetch = t.mock.method(globalThis, 'fetch', async () => Response.json({recorded: false}));
    fetch.mock.mockImplementationOnce(async () => new Response(null, {status: 503}));

    const report = createCampaignFirstPlayReporter();
    await report(firstPlay);
    await report(firstPlay);
    await report(firstPlay);
    assert.equal(fetch.mock.callCount(), 2);
    assert.deepEqual(dataLayer, []);
});
