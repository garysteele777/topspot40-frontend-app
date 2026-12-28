// @ts-nocheck -- Runtime component tests use Node and a simulated browser.
import assert from 'node:assert/strict';
import test from 'node:test';
import {mkdtemp, readFile, rm, writeFile} from 'node:fs/promises';
import {existsSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {fileURLToPath, pathToFileURL} from 'node:url';
import {build} from 'esbuild';
import {Window} from 'happy-dom';
import {compile} from 'svelte/compiler';

const root = fileURLToPath(new URL('../', import.meta.url));
const window = new Window({url: 'http://localhost:5173/signup-official?campaign=pt-br&qa=1'});
for (const name of ['window', 'document', 'location', 'navigator', 'Node', 'Element', 'HTMLElement',
    'HTMLMediaElement', 'HTMLAudioElement', 'Text', 'Comment', 'DocumentFragment', 'Event', 'CustomEvent', 'MutationObserver', 'customElements']) {
    Object.defineProperty(globalThis, name, {value: name === 'window' ? window : window[name], configurable: true});
}
globalThis.requestAnimationFrame = callback => setTimeout(callback, 0);
globalThis.cancelAnimationFrame = clearTimeout;

const mocks = {
    '$app/navigation': 'export async function goto(path) { globalThis.campaignTest.destination = path; }',
    '$app/stores': 'export const page = {subscribe(run) { run({url: new URL(location.href)}); return () => {}; }};',
    '$lib/supabaseClient': `export const supabase = {auth: {
        signInWithOtp: () => globalThis.campaignTest.sendCode(),
        verifyOtp: () => globalThis.campaignTest.verifyCode()
    }};`,
    'posthog-js': `export default {
        init() {}, identify() {}, capture(...args) { globalThis.campaignTest.events.push(args); }
    };`
};

const bundled = await build({
    stdin: {
        contents: `export {default as Signup} from './src/routes/signup-official/+page.svelte';
            export {mount, unmount, flushSync} from 'svelte';`,
        resolveDir: root
    },
    bundle: true, write: false, platform: 'browser', format: 'esm', conditions: ['browser'],
    define: {'import.meta.env': '{}'},
    plugins: [{name: 'campaign-signup-test', setup(builder) {
        builder.onResolve({filter: /^(\$app\/|\$lib\/|posthog-js)/}, args => {
            if (Object.hasOwn(mocks, args.path)) return {path: args.path, namespace: 'mock'};
            const path = join(root, 'src/lib', args.path.slice(5));
            return {path: existsSync(`${path}.ts`) ? `${path}.ts` : path};
        });
        builder.onLoad({filter: /.*/, namespace: 'mock'}, args => ({contents: mocks[args.path]}));
        builder.onLoad({filter: /\.svelte$/}, async args => ({contents: compile(await readFile(args.path, 'utf8'),
            {filename: args.path, generate: 'client', css: 'injected'}).js.code, loader: 'js'}));
    }}]
});
const temporary = await mkdtemp(join(tmpdir(), 'topspot-campaign-signup-'));
const modulePath = join(temporary, 'signup.mjs');
await writeFile(modulePath, bundled.outputFiles[0].text);
const {Signup, mount, unmount, flushSync} = await import(pathToFileURL(modulePath).href);
await rm(temporary, {recursive: true});

function enter(target, selector, value) {
    const input = target.querySelector(selector);
    input.value = value;
    input.dispatchEvent(new window.Event('input', {bubbles: true}));
}

async function submit(target, ready) {
    target.querySelector('form').dispatchEvent(new window.Event('submit', {bubbles: true, cancelable: true}));
    for (let i = 0; i < 40; i++) {
        flushSync();
        if (ready()) return;
        await new Promise(resolve => setTimeout(resolve, 5));
    }
    assert.fail('Signup did not reach the expected state');
}

test('records requests, a rejected code, verification, and account creation without including form data', async () => {
    let sendAttempts = 0;
    let verificationAttempts = 0;
    const state = {
        events: [],
        sendCode: async () => ({error: ++sendAttempts === 1 ? {status: 429} : null}),
        verifyCode: async () => ++verificationAttempts === 1
            ? {error: {status: 400}}
            : {data: {session: {access_token: 'mock-session'}}, error: null}
    };
    globalThis.campaignTest = state;
    globalThis.fetch = async input => String(input).endsWith('/api/auth/supabase/signup')
        ? Response.json({created: true, user_id: 'mock-user'})
        : new Response(null, {status: 401});

    const target = document.createElement('div');
    document.body.append(target);
    const component = mount(Signup, {target});
    try {
        flushSync();
        assert.match(target.querySelector('h1').textContent, /Crie sua conta/);
        enter(target, '#email', 'campaign-test@example.invalid');
        enter(target, '#display-name', 'Campaign Test');

        await submit(target, () => target.querySelector('[role=alert]'));
        assert.equal(state.events.at(-1)[1].reason, 'rate_limited');
        await submit(target, () => target.querySelector('#verification-code'));

        enter(target, '#verification-code', '111111');
        await submit(target, () => target.querySelector('[role=alert]'));
        enter(target, '#verification-code', '222222');
        await submit(target, () => state.destination === '/create-account');

        assert.deepEqual(state.events.map(([event]) => event), [
            'campaign_signup_opened', 'campaign_code_requested', 'campaign_code_send_failed',
            'campaign_code_requested', 'campaign_code_sent', 'campaign_code_submitted',
            'campaign_code_verification_failed', 'campaign_code_submitted',
            'campaign_code_verified', 'campaign_signup_completed'
        ]);
        for (const [, properties] of state.events) {
            assert.equal(properties.campaign, 'pt-br');
            assert.equal(properties.campaign_qa, 1);
            assert.doesNotMatch(JSON.stringify(properties), /example\.invalid|111111|222222|mock-session|Campaign Test/);
        }
        assert.equal(window.dataLayer, undefined);
    } finally {
        await unmount(component);
        target.remove();
    }
});
