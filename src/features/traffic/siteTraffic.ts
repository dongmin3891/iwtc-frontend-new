import { AvailableTrafficStats, parsePublicTrafficStats } from './trafficStats';

const IWTC_TRAFFIC_PATH = '/api/traffic/iwtc';
// The aggregate may query settings and two time windows before reading persistence.
const TRAFFIC_REQUEST_TIMEOUT_MS = 40_000;

function parseTrafficApiUrl(value: string | undefined): URL {
    let url: URL;

    try {
        if (!value?.trim()) throw new Error('Missing URL');
        url = new URL(value.trim());
    } catch {
        throw new Error('IWTC_TRAFFIC_API_URL must be a valid IWTC statistics endpoint');
    }

    if (
        !['http:', 'https:'].includes(url.protocol) ||
        url.pathname !== IWTC_TRAFFIC_PATH ||
        url.username ||
        url.password ||
        url.search ||
        url.hash
    ) {
        throw new Error('IWTC_TRAFFIC_API_URL must use the dedicated IWTC statistics endpoint');
    }

    return url;
}

export async function requestSiteTrafficStats({
    apiUrl,
    fetcher = fetch,
}: {
    apiUrl: string | undefined;
    fetcher?: typeof fetch;
}): Promise<AvailableTrafficStats> {
    const url = parseTrafficApiUrl(apiUrl);
    const response = await fetcher(url, {
        headers: { Accept: 'application/json' },
        cache: 'no-store',
        redirect: 'error',
        signal: AbortSignal.timeout(TRAFFIC_REQUEST_TIMEOUT_MS),
    });

    if (!response.ok) {
        await response.body?.cancel().catch(() => undefined);
        throw new Error(`Web Analytics request failed with status ${response.status}`);
    }

    let body: unknown;
    try {
        body = await response.json();
    } catch (error) {
        if (error instanceof Error && ['AbortError', 'TimeoutError'].includes(error.name)) {
            throw error;
        }
        // A JSON parse error can include provider response text.
        throw new Error('Web Analytics returned an invalid JSON response');
    }

    const stats = parsePublicTrafficStats(body);
    if (stats.status !== 'available') {
        throw new Error('Web Analytics is unavailable');
    }

    return stats;
}
