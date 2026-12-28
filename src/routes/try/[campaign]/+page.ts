import {error} from '@sveltejs/kit';
import {campaignVisit} from '$lib/analytics/campaignFunnel';
import type {PageLoad} from './$types';

export const load: PageLoad = ({params, url}) => {
    const visit = campaignVisit(params.campaign, url.searchParams);
    if (!visit) error(404, 'Campaign not found');
    return {visit};
};
