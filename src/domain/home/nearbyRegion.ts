import boundaries from './koreaCities.json';

// Simplified municipal boundaries from V-World (2023-07-29), via
// https://github.com/KnellBalm/kr-admin-geojson (sig.geojson).
// Only this local lookup uses the device coordinates. Weather uses the rounded cell.
function insideRing(lon: number, lat: number, ring: number[][]) {
    let inside = false;
    for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
        const [x, y] = ring[i];
        const [prevX, prevY] = ring[j];
        if ((y > lat) !== (prevY > lat) && lon < (prevX - x) * (lat - y) / (prevY - y) + x) {
            inside = !inside;
        }
    }
    return inside;
}

export function nearbyRegion(latitude: number, longitude: number): string | undefined {
    for (const { geometry, properties } of boundaries.features) {
        const polygons = geometry.type === 'Polygon' ? [geometry.coordinates] : geometry.coordinates;
        for (const [exterior, ...holes] of polygons as number[][][][]) {
            if (insideRing(longitude, latitude, exterior) && !holes.some(hole => insideRing(longitude, latitude, hole))) {
                return properties.REGION;
            }
        }
    }
}
