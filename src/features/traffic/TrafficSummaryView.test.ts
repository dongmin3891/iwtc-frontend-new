import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { TrafficSummaryView } from './TrafficSummaryView';
import type { AvailableTrafficStats } from './trafficStats';

const trafficStats: AvailableTrafficStats = {
    status: 'available',
    todayVisits: 7,
    lastThirtyDaysVisits: 43,
    totalVisits: 1234,
    totalSince: '2026-06-01',
    checkedAt: '2026-12-01T13:10:00.000Z',
};

describe('TrafficSummaryView', () => {
    it('shows three visit periods, formatted totals and the cumulative start date', () => {
        const html = renderToStaticMarkup(createElement(TrafficSummaryView, { trafficStats }));
        assert.match(html, /오늘 방문/);
        assert.match(html, /최근 30일 방문/);
        assert.match(html, /누적 방문/);
        assert.match(html, />7</);
        assert.match(html, />43</);
        assert.match(html, />1,234</);
        assert.match(html, /2026\.06\.01/);
        assert.match(html, /Cloudflare Web Analytics · 봇 제외 · 한국 시간 기준/);
        assert.doesNotMatch(html, /최근 7일|10분 단위/);
    });

    it('shows an accessible dash for unavailable cumulative data while retaining current counts', () => {
        const html = renderToStaticMarkup(createElement(TrafficSummaryView, {
            trafficStats: { ...trafficStats, totalVisits: null, totalSince: null },
        }));
        assert.match(html, />7</);
        assert.match(html, />43</);
        assert.match(html, /누적 방문 통계 일시적으로 확인 불가/);
        assert.match(html, /—/);
        assert.doesNotMatch(html, /누적 집계:/);
    });

    it('does not display fabricated counters during loading or an upstream failure', () => {
        const loading = renderToStaticMarkup(createElement(TrafficSummaryView));
        const unavailable = renderToStaticMarkup(createElement(TrafficSummaryView, {
            trafficStats: { status: 'unavailable', checkedAt: trafficStats.checkedAt },
        }));
        assert.match(loading, /방문 통계를 불러오는 중입니다/);
        assert.match(unavailable, /aria-hidden="true"/);
        assert.doesNotMatch(loading + unavailable, /<dd|>0</);
    });
});
