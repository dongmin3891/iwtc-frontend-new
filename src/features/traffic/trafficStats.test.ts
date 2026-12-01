import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { parsePublicTrafficStats } from './trafficStats';

const available = {
    status: 'available',
    todayVisits: 0,
    lastThirtyDaysVisits: 21,
    totalVisits: 120,
    totalSince: '2026-06-01',
    checkedAt: '2026-12-01T13:10:00.000Z',
};

describe('parsePublicTrafficStats', () => {
    it('accepts measured zero visits and nullable cumulative data', () => {
        assert.deepEqual(parsePublicTrafficStats(available), available);
        const partial = { ...available, totalVisits: null, totalSince: null };
        assert.deepEqual(parsePublicTrafficStats(partial), partial);
    });

    it('rejects legacy seven-day data and partially missing cumulative fields', () => {
        assert.throws(() => parsePublicTrafficStats({
            status: 'available',
            todayVisits: 1,
            lastSevenDaysVisits: 21,
            checkedAt: available.checkedAt,
        }));
        assert.throws(() => parsePublicTrafficStats({ ...available, totalSince: null }));
        assert.throws(() => parsePublicTrafficStats({ ...available, totalVisits: null }));
        assert.throws(() => parsePublicTrafficStats({ ...available, totalVisits: undefined }));
    });

    it('rejects coerced, negative, fractional and unsafe visit counts', () => {
        for (const value of ['3', -1, 0.5, Infinity, Number.MAX_SAFE_INTEGER + 1]) {
            assert.throws(() => parsePublicTrafficStats({ ...available, todayVisits: value }));
        }
    });

    it('requires real calendar dates and ISO timestamps', () => {
        assert.throws(() => parsePublicTrafficStats({ ...available, totalSince: '2026-02-30' }));
        assert.throws(() => parsePublicTrafficStats({ ...available, totalSince: '2026-6-1' }));
        assert.throws(() => parsePublicTrafficStats({ ...available, checkedAt: 'not-a-date' }));
    });

    it('rejects unexpected fields and invalid states at the public boundary', () => {
        assert.throws(() => parsePublicTrafficStats({ ...available, apiToken: 'unexpected' }));
        assert.throws(() => parsePublicTrafficStats({ ...available, status: 'unknown' }));
        assert.throws(() => parsePublicTrafficStats(null));
        const unavailable = { status: 'unavailable', checkedAt: available.checkedAt };
        assert.deepEqual(parsePublicTrafficStats(unavailable), unavailable);
        assert.throws(() => parsePublicTrafficStats({ ...unavailable, todayVisits: 0 }));
    });
});
