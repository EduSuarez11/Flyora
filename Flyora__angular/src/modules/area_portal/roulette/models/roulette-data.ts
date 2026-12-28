import { IRoulettePrize } from './IRoulettePrize';

export function buildWheelGradient(prizes: IRoulettePrize[]): string {
    if (prizes.length === 0) return 'none';
    const segmentAngle: number = 360 / prizes.length;
    const stops: string[] = prizes.map((prize: IRoulettePrize, index: number): string =>
        `${prize.color} ${index * segmentAngle}deg ${(index + 1) * segmentAngle}deg`
    );
    return `conic-gradient(from ${-segmentAngle / 2}deg, ${stops.join(', ')})`;
}

export function getNextSpinDate(lastThrowMs: number): Date | null {
    if (!Number.isFinite(lastThrowMs) || lastThrowMs <= 0) return null;
    const now: number = Date.now();
    const todayStartMs: number = getUtcDayStartMs(now);
    if (lastThrowMs < todayStartMs) return null;
    return new Date(todayStartMs + 24 * 60 * 60 * 1000);
}

function getUtcDayStartMs(ms: number): number {
    const date: Date = new Date(ms);
    return Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate());
}
