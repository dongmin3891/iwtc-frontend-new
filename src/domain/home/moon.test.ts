import assert from 'node:assert/strict';
import test from 'node:test';
import { moonAt, litMoonPath } from './moon';
import { defaultCity } from './weatherLocation';

test('Seoul waning crescent rises after midnight on December 4 KST', () => {
    for (const [iso, up] of [
        ['2026-12-03T21:00:00+09:00', false],
        ['2026-12-04T02:40:00+09:00', false],
        ['2026-12-04T02:48:00+09:00', true],
        ['2026-12-04T14:10:00+09:00', false],
    ] as const) {
        const moon = moonAt(new Date(iso), defaultCity);
        assert.equal(moon.label, '그믐달');
        assert.equal(moon.aboveHorizon, up);
        assert.ok(moon.fraction > 0 && moon.fraction < 0.5);
    }
});

test('the same instant has the same phase and a different local horizon', () => {
    const date = new Date('2026-12-03T12:00:00Z');
    const seoul = moonAt(date, defaultCity);
    const newYork = moonAt(date, { latitude: 40.7, longitude: -74 });
    assert.equal(seoul.fraction, newYork.fraction);
    assert.equal(newYork.aboveHorizon, true);
    assert.equal(seoul.aboveHorizon, false);
});

test('new and full phases use opposite ends of the lit disc', () => {
    const dark = moonAt(new Date('2026-12-09T09:51:00+09:00'), defaultCity);
    const full = moonAt(new Date('2026-12-24T10:28:00+09:00'), defaultCity);
    assert.equal(dark.label, '삭');
    assert.ok(dark.fraction < 0.01);
    assert.equal(full.label, '보름달');
    assert.ok(full.fraction > 0.99);
    assert.notEqual(litMoonPath(0.25), litMoonPath(0.75));
});
