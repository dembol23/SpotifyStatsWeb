import type { AnalyticsPeriod, DateRange } from "../types/analytics";

export function localDay(date: Date): string {
    return [
        String(date.getFullYear()).padStart(4, "0"),
        String(date.getMonth() + 1).padStart(2, "0"),
        String(date.getDate()).padStart(2, "0"),
    ].join("-");
}

function midnight(day: string) {
    return new Date(day + "T00:00:00");
}

export function dayCount({ from, to }: DateRange) {
    // ISO date-only strings are interpreted as UTC, so DST cannot skew the count.
    return (Date.parse(to) - Date.parse(from)) / 86_400_000 + 1;
}

export function isValidRange(range: DateRange, bounds: DateRange) {
    const { from, to } = range;
    return bounds.from <= from && from <= to && to <= bounds.to &&
        [from, to].every(day => /^\d{4}-\d{2}-\d{2}$/.test(day)
            && localDay(midnight(day)) === day);
}

export function clampRange(range: DateRange, bounds: DateRange): DateRange | null {
    const from = range.from < bounds.from ? bounds.from : range.from;
    const to = range.to > bounds.to ? bounds.to : range.to;
    return isValidRange({ from, to }, bounds) ? { from, to } : null;
}

export function resolveDateRange(period: AnalyticsPeriod, bounds: DateRange): DateRange {
    if (typeof period !== "string") {
        if (!isValidRange(period, bounds)) throw new RangeError("Invalid date range");
        return period;
    }
    if (period === "all") return bounds;

    const start = midnight(bounds.to);
    if (period === "week" || period === "month") {
        start.setDate(start.getDate() - (period === "week" ? 6 : 29));
    } else {
        // Start after the corresponding day 6 or 12 months ago, clamped to month end.
        const day = start.getDate();
        start.setMonth(start.getMonth() - (period === "halfYear" ? 6 : 12) + 1, 0);
        start.setDate(Math.min(day, start.getDate()) + 1);
    }
    const from = localDay(start);
    return { from: from < bounds.from ? bounds.from : from, to: bounds.to };
}

export function toIndexRange({ from, to }: DateRange) {
    const end = midnight(to);
    end.setDate(end.getDate() + 1);
    return { from: midnight(from).toISOString(), to: end.toISOString() };
}
