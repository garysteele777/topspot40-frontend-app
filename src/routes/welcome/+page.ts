import {readLandingLanguage} from '$lib/languagePreferences';
import type {PageLoad} from './$types';

export const load: PageLoad = ({url}) => ({
    landingLanguage: readLandingLanguage(url.searchParams)
});
