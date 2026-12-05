import assert from 'node:assert/strict';
import test from 'node:test';
import { homePicks, isCurrentObservation, readWeather, weatherLabel, readRecommendation, withRecommendation } from './weather';
import { defaultCity, pointFromQuery, weatherPoint } from "./weatherLocation";

const time = 1800000000;
const base = { time, temperature_2m: 2, is_day: 0, cloud_cover: 70, weather_code: 2,
    rain: 0, showers: 0, snowfall: 0, wind_speed_10m: 4 };
const sample = (values = {}) => readWeather({ ...base, ...values }, time * 1000)!;

test('cloud, daylight and precipitation are independent', () => {
    const cloudy = sample();
    assert.equal(cloudy.precipitation, 'dry');
    assert.equal(weatherLabel(cloudy), '구름 많음');
    assert.equal(sample({ cloud_cover: 95 }).sky, 'overcast');
    assert.equal(sample({ cloud_cover: 21 }).sky, 'few');
    assert.equal(sample({ cloud_cover: 4, is_day: 1 }).day, true);
    assert.equal(sample({ weather_code: 45 }).fog, true);
});
test('thunder, precipitation type, intensity and wind can coexist', () => {
    const w = sample({ weather_code: 97, rain: 2, snowfall: .1, wind_speed_10m: 29 });
    assert.ok(w.storm && w.heavy && w.windy);
    assert.equal(w.precipitation, 'mixed');
    assert.equal(sample({ weather_code: 95 }).precipitation, 'dry');
    assert.equal(sample({ weather_code: 85 }).precipitation, 'snow');
    assert.equal(sample({ weather_code: 80 }).precipitation, 'rain');
});
test('rainsound recommendation requires both liquid precipitation and night', () => {
    assert.equal(homePicks(sample({ rain: 1 }), 20)[0].id, 130);
    for (const w of [sample(), sample({ is_day: 1, rain: 1 }), null]) {
        assert.ok(!homePicks(w, 20).some(p => p.id === 130));
    }
    assert.equal(homePicks(null, 18)[0].id, 136);
});
test('unavailable or stale observations fall back without inventing weather', () => {
    assert.equal(sample({ temperature_2m: null }), null);
    assert.equal(sample({ time: time - 7200 }), null);
    assert.equal(sample({ weather_code: 999 }), null);
});

test('requests for nearby points share a coarse cache cell', () => {
    const a = weatherPoint(37.456123, 126.705246);
    assert.deepEqual(a, { latitude: 37.5, longitude: 126.7 });
    assert.deepEqual(pointFromQuery(new URLSearchParams('lat=37.47&lon=126.69')), a);
    assert.deepEqual(pointFromQuery(new URLSearchParams()), defaultCity);
    assert.deepEqual(weatherPoint(-33.8688, 151.2093), { latitude: -33.9, longitude: 151.2 });
});

test('invalid or partial coordinates are rejected rather than shown as Seoul', () => {
    for (const query of ['lat=91&lon=0', 'lat=0&lon=181', 'lat=0', 'lon=0', 'lat=&lon=0', 'lat=NaN&lon=0']) {
        assert.equal(pointFromQuery(new URLSearchParams(query)), null);
    }
    assert.deepEqual(pointFromQuery(new URLSearchParams('lat=0&lon=0')), { latitude: 0, longitude: 0 });
});

test('home question survives round selection, result and replay links for the matching game', () => {
    const snow = homePicks(sample({ weather_code: 85 }), 19)[0];
    for (const path of ['/play-game/132', '/play-clear/132/session/8/12/13/14/15']) {
        const url = new URL(withRecommendation(path, snow), 'https://example.org');
        assert.equal(url.pathname, path);
        assert.deepEqual(readRecommendation(132, url.searchParams.get('pick')!), snow);
    }
    assert.notEqual(readRecommendation(132, 'garden')?.question, snow.question);
    for (const key of [undefined, 'unknown', '__proto__', 'steak', ['garden', 'snowyGarden']]) {
        assert.equal(readRecommendation(132, key), undefined);
    }
    assert.equal(withRecommendation('/play-game/132'), '/play-game/132');
});

test('observations expire by observation time even if a retry happens later', () => {
    assert.equal(isCurrentObservation(time, time * 1000 + 3600_000), true);
    assert.equal(isCurrentObservation(time, time * 1000 + 3600_001), false);
    assert.equal(isCurrentObservation(time + 901, time * 1000), false);
});
