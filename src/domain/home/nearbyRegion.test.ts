import assert from 'node:assert/strict';
import test from 'node:test';
import { nearbyRegion } from './nearbyRegion';

test('device coordinates resolve to a municipality, including cities outside the picker', () => {
    assert.equal(nearbyRegion(37.5665, 126.978), '서울');
    assert.equal(nearbyRegion(37.4563, 126.7052), '인천');
    assert.equal(nearbyRegion(37.5034, 126.766), '부천시');
    assert.equal(nearbyRegion(33.253, 126.5618), '서귀포시');
});
test('locations outside the boundary data do not acquire a Korean city label', () => {
    assert.equal(nearbyRegion(35.68, 139.76), undefined);
    assert.equal(nearbyRegion(37.2, 124.5), undefined);
});
