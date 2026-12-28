import { sveltekit } from '@sveltejs/kit/vite';
import { defineConfig, loadEnv } from 'vite';

export default defineConfig(({ mode }) => {
        const env = loadEnv(mode, '.', '');
        const appCommit = (env.COMMIT_REF || env.COMMIT)?.slice(0, 7) ?? 'development';
        const buildDate = new Date().toISOString();
        // This exact deploy preview is the temporary live campaign QA environment.
        const campaignQaPreview = env.CONTEXT === 'deploy-preview' &&
                env.DEPLOY_PRIME_URL?.replace(/\/$/, '') === 'https://deploy-preview-122--topspot40.netlify.app';

        return {
                plugins: [sveltekit()],
                define: {
                        __APP_COMMIT__: JSON.stringify(appCommit),
                        __BUILD_DATE__: JSON.stringify(buildDate),
                        ...(campaignQaPreview ? {
                                'import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY': JSON.stringify('sb_publishable_mQAcR9lPXCMqvCr6qjY1tQ_clT1oxfg')
                        } : {})
                }
        };
});