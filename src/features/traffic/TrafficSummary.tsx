'use client';

import { useEffect, useState } from 'react';
import { parsePublicTrafficStats, PublicTrafficStats } from './trafficStats';
import { TrafficSummaryView } from './TrafficSummaryView';

const TrafficSummary = () => {
    const [trafficStats, setTrafficStats] = useState<PublicTrafficStats>();

    useEffect(() => {
        const controller = new AbortController();

        const loadTrafficStats = async () => {
            try {
                const response = await fetch('/api/traffic', {
                    cache: 'no-store',
                    signal: controller.signal,
                });
                if (!response.ok) throw new Error('Traffic is unavailable');

                setTrafficStats(parsePublicTrafficStats(await response.json()));
            } catch {
                if (controller.signal.aborted) return;
                setTrafficStats({ status: 'unavailable', checkedAt: new Date().toISOString() });
            }
        };

        void loadTrafficStats();

        return () => controller.abort();
    }, []);

    return <TrafficSummaryView trafficStats={trafficStats} />;
};

export default TrafficSummary;
