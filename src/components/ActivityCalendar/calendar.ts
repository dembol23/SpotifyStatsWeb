export type Activity = Readonly<Record<string, number>>;

const dayMs = 86_400_000;
const dateFormat = new Intl.DateTimeFormat("en-GB", {
    weekday: "short", day: "numeric", month: "short", year: "numeric",
    timeZone: "UTC",
});

export function availableYears(activity: Activity) {
    const years = new Set<number>();
    for (const [key, ms] of Object.entries(activity)) {
        if (ms > 0) years.add(Number(key.slice(0, 4)));
    }
    return [...years].sort((a, b) => b - a);
}

export function duration(ms: number) {
    if (ms <= 0) return "No recorded plays";
    if (ms < 1000) return "<1s";
    const seconds = Math.floor(ms / 1000);
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor(seconds / 60) % 60;
    return [hours && hours + "h", minutes && minutes + "m",
        seconds % 60 && seconds % 60 + "s"].filter(Boolean).join(" ");
}

export function level(ms: number) {
    if (ms <= 0) return 0;
    if (ms < 1_800_000) return 1;
    if (ms < 3_600_000) return 2;
    if (ms < 7_200_000) return 3;
    return 4;
}

export function buildCalendar(year: number, activity: Activity) {
    // Keys already represent local dates. UTC arithmetic only enumerates
    // calendar days, avoiding DST shifts and a second timezone conversion.
    const start = Date.UTC(year, 0, 1);
    const count = (Date.UTC(year + 1, 0, 1) - start) / dayMs;
    const offset = (new Date(start).getUTCDay() + 6) % 7;
    const days = Array.from({ length: count }, (_, index) => {
        const date = new Date(start + index * dayMs);
        const key = date.toISOString().slice(0, 10);
        const ms = activity[key] ?? 0;
        return {
            key, ms, label: dateFormat.format(date),
            week: Math.floor((index + offset) / 7),
            weekday: (index + offset) % 7,
            month: date.getUTCDate() === 1 ? date.getUTCMonth() : null,
        };
    });
    let bestIndex = 0;
    let activeDays = 0;
    let streak = 0;
    let longest = 0;
    for (const [index, day] of days.entries()) {
        if (day.ms > 0) {
            activeDays++;
            longest = Math.max(longest, ++streak);
            if (day.ms > days[bestIndex].ms) bestIndex = index;
        } else {
            streak = 0;
        }
    }
    return { days, bestIndex, activeDays, longest, weeks: Math.ceil((count + offset) / 7) };
}
