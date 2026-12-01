import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { requestSiteTrafficStats } from './siteTraffic';

const apiUrl = 'http://web-service.default.svc.cluster.local/api/traffic/iwtc';
const stats = {
    status: 'available' as const,
    todayVisits: 7,
    lastThirtyDaysVisits: 43,
    totalVisits: 120,
    totalSince: '2026-06-01',
    checkedAt: '2026-12-01T13:10:00.000Z',
};

describe('requestSiteTrafficStats', () => {
    it('reads IWTC aggregates without caching, redirects, cookies or credentials', async () => {
        let calls = 0;
        const fetcher: typeof fetch = async (input, options) => {
            calls += 1;
            assert.equal(String(input), apiUrl);
            assert.equal(options?.cache, 'no-store');
            assert.equal(options?.redirect, 'error');
            assert.deepEqual(options?.headers, { Accept: 'application/json' });
            assert.ok(options?.signal instanceof AbortSignal);
            return Response.json({ ...stats, todayVisits: calls });
        };

        const first = await requestSiteTrafficStats({ apiUrl, fetcher });
        const second = await requestSiteTrafficStats({ apiUrl, fetcher });

        assert.equal(calls, 2);
        assert.equal(first.todayVisits, 1);
        assert.equal(second.todayVisits, 2);
        assert.equal(second.totalVisits, 120);
    });

    it('rejects missing configuration and the main website endpoint before fetching', async () => {
        let calls = 0;
        const fetcher: typeof fetch = async () => {
            calls += 1;
            return Response.json(stats);
        };

        for (const invalidUrl of [
            undefined,
            '',
            'http://web-service.default.svc.cluster.local/api/traffic',
            `${apiUrl}?hostname=ddongmy.com`,
            `${apiUrl}#fragment`,
            'https://user:password@example.com/api/traffic/iwtc',
            'file:///api/traffic/iwtc',
        ]) {
            await assert.rejects(
                requestSiteTrafficStats({ apiUrl: invalidUrl, fetcher }),
                /IWTC_TRAFFIC_API_URL/
            );
        }
        assert.equal(calls, 0);
    });

    it('keeps current counts available when cumulative persistence is unavailable', async () => {
        const partial = { ...stats, totalVisits: null, totalSince: null };
        assert.deepEqual(
            await requestSiteTrafficStats({ apiUrl, fetcher: async () => Response.json(partial) }),
            partial
        );
    });

    it('rejects an unavailable response even when upstream returns HTTP 200', async () => {
        await assert.rejects(
            requestSiteTrafficStats({
                apiUrl,
                fetcher: async () => Response.json({ status: 'unavailable', checkedAt: stats.checkedAt }),
            }),
            /Web Analytics is unavailable/
        );
    });

    it('does not expose upstream HTTP error bodies', async () => {
        await assert.rejects(
            requestSiteTrafficStats({
                apiUrl,
                fetcher: async () => new Response('private-provider-details', { status: 503 }),
            }),
            (error: Error) => error.message === 'Web Analytics request failed with status 503'
        );
    });

    it('does not retain raw invalid JSON in the error', async () => {
        await assert.rejects(
            requestSiteTrafficStats({
                apiUrl,
                fetcher: async () => new Response('private-provider-details'),
            }),
            (error: Error) => error.message === 'Web Analytics returned an invalid JSON response'
        );
    });

    it('propagates connection timeouts without manufacturing zero counts', async () => {
        await assert.rejects(
            requestSiteTrafficStats({
                apiUrl,
                fetcher: async () => {
                    throw new DOMException('Request timed out', 'TimeoutError');
                },
            }),
            { name: 'TimeoutError' }
        );
    });

    it('preserves aborts and timeouts while reading the response body', async () => {
        for (const name of ['AbortError', 'TimeoutError']) {
            const error = new DOMException('Response body interrupted', name);
            await assert.rejects(
                requestSiteTrafficStats({
                    apiUrl,
                    fetcher: async () => new Response(new ReadableStream({
                        start(controller) {
                            controller.error(error);
                        },
                    })),
                }),
                { name }
            );
        }
    });

    it('rejects malformed counts from upstream', async () => {
        await assert.rejects(
            requestSiteTrafficStats({
                apiUrl,
                fetcher: async () => Response.json({ ...stats, todayVisits: '7' }),
            })
        );
    });
});
