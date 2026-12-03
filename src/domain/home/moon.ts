import { getMoonIllumination, getMoonPosition } from 'suncalc';
import type { WeatherPoint } from './weatherLocation';

// Name the four principal phases within roughly half a day of the exact event.
function phaseLabel(phase: number) {
    const halfDay = 0.5 / 29.53;
    if (phase < halfDay || phase > 1 - halfDay) return '삭';
    if (Math.abs(phase - 0.25) < halfDay) return '상현달';
    if (Math.abs(phase - 0.5) < halfDay) return '보름달';
    if (Math.abs(phase - 0.75) < halfDay) return '하현달';
    if (phase < 0.25) return '초승달';
    if (phase < 0.5) return '차오르는 볼록달';
    if (phase < 0.75) return '기우는 볼록달';
    return '그믐달';
}

export function moonAt(date: Date, point: WeatherPoint) {
    const { fraction, phase, angle } = getMoonIllumination(date);
    const { altitude, parallacticAngle } = getMoonPosition(date, point.latitude, point.longitude);
    return {
        label: phaseLabel(phase),
        fraction,
        // Apparent centre altitude, with an approximate upper-limb rise/set correction.
        aboveHorizon: altitude >= -0.35,
        // Our path lights the right limb. CSS rotates clockwise from that position.
        rotation: parallacticAngle - angle - 90,
    };
}

// In a 100-unit disc the terminator is a half ellipse. Its width and side
// follow the lit fraction continuously from a sliver to the full disc.
export function litMoonPath(fraction: number) {
    const radius = 50 * Math.abs(1 - 2 * fraction);
    const sweep = fraction > 0.5 ? 1 : 0;
    return `M50 0 A50 50 0 0 1 50 100 A${radius} 50 0 0 ${sweep} 50 0 Z`;
}
