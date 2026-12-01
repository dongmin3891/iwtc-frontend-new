import { getSiteTrafficStats } from '@/features/traffic/siteTraffic.server';
import { createTrafficResponse } from '@/features/traffic/trafficRoute';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

export function GET(): Promise<Response> {
    return createTrafficResponse(getSiteTrafficStats);
}
