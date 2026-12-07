import { redirect } from '@sveltejs/kit';
import { getBackendUrl } from '$lib/config';
import { readLandingLanguage } from '$lib/languagePreferences';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ cookies, fetch, url }) => {
    if (readLandingLanguage(url.searchParams)) {
        throw redirect(302, `/welcome${url.search}`);
    }

    const accessToken = cookies.get('access_token');

    if (!accessToken) {
        throw redirect(302, `/journey-prototype${url.search}`);
    }

    let isAuthenticated = false;

    try {
        const response = await fetch(
            `${getBackendUrl()}/api/auth/me`,
            {
                headers: {
                    cookie: `access_token=${accessToken}`
                }
            }
        );

        isAuthenticated = response.ok;
    } catch {
        isAuthenticated = false;
    }

    throw redirect(
        302,
        `${isAuthenticated ? '/dashboard' : '/journey-prototype'}${url.search}`
    );
};
