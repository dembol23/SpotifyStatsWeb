export type Random = () => number;

// Mulberry32: small, and gives the same demo on every visit.
export function createRandom(seed: number): Random {
    let state = seed;

    return () => {
        state = (state + 0x6d2b79f5) | 0;
        let value = Math.imul(state ^ (state >>> 15), 1 | state);
        value = (value + Math.imul(value ^ (value >>> 7), 61 | value)) ^ value;
        return ((value ^ (value >>> 14)) >>> 0) / 4_294_967_296;
    };
}

export function pickWeighted(weights: number[], random: Random): number {
    let left = random() * weights.reduce((sum, weight) => sum + weight, 0);

    for (let index = 0; index < weights.length; index++) {
        left -= weights[index];
        if (left < 0) return index;
    }

    return weights.length - 1;
}
