import 'server-only';
import { requestSiteTrafficStats } from './siteTraffic';

export function getSiteTrafficStats() {
    return requestSiteTrafficStats({ apiUrl: process.env.IWTC_TRAFFIC_API_URL });
}
