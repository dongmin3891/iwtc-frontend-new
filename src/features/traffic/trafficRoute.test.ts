import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { createTrafficResponse } from './trafficRoute';

describe('createTrafficResponse', () => {
    it('returns an available response without caching it', async () => {
        const response = await createTrafficResponse(async () => ({
            status: 'available',
            todayVisits: 12,
            lastThirtyDaysVisits: 34,
            totalVisits: 100,
            totalSince: '2026-06-01',
            checkedAt: '2026-09-21T03:30:00.000Z',
        }));

        assert.equal(response.status, 200);
        assert.equal(response.headers.get('Cache-Control'), 'no-store');
        assert.deepEqual(await response.json(), {
            status: 'available',
            todayVisits: 12,
            lastThirtyDaysVisits: 34,
            totalVisits: 100,
            totalSince: '2026-06-01',
            checkedAt: '2026-09-21T03:30:00.000Z',
        });
    });

    it('returns an unavailable response without exposing the upstream error', async () => {
        const originalConsoleError = console.error;
        console.error = () => undefined;
        let response: Response;

        try {
            response = await createTrafficResponse(
                async () => {
                    throw new Error('Bearer secret-token: Cloudflare raw error');
                },
                () => new Date('2026-09-21T03:30:00.000Z')
            );
        } finally {
            console.error = originalConsoleError;
        }

        assert.equal(response.status, 503);
        assert.equal(response.headers.get('Cache-Control'), 'no-store');
        assert.deepEqual(await response.json(), {
            status: 'unavailable',
            checkedAt: '2026-09-21T03:30:00.000Z',
        });
    });
});
