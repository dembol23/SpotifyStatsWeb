import { forEachHistory } from "./historyRepository";

import type {
    AnalyticsPeriod,
    HistoryOverview,
    ListeningActivityPoint,
    RankingType,
    RankingItem,
    HistoryRankings,
    DistributionPoint,
    HistoryStatistics,
} from "../../types/analytics";

import type {
    ListeningHistoryItem,
} from "../../types/history";

function getDateKey(date: Date, monthly: boolean): string {
    const year = date.getFullYear();

    const month = String(date.getMonth() + 1)
        .padStart(2, "0");

    const day = String(date.getDate())
        .padStart(2, "0");

    return monthly
        ? `${year}-${month}`
        : `${year}-${month}-${day}`;
}

export async function getHistoryOverview(
    period: AnalyticsPeriod
): Promise<HistoryOverview> {
    const monthly = period === "all";

    const activity = new Map<string, number>();
    const uniqueTracks = new Set<string>();
    const uniqueArtists = new Set<string>();

    const recentHistory: ListeningHistoryItem[] = [];

    let totalListeningMs = 0;
    let totalPlays = 0;

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const start = new Date(today);

    const days = period === "week" ? 7 : 30;

    start.setDate(start.getDate() - days + 1);

    const range = monthly
        ? undefined
        : {
            from: start.toISOString(),
            to: tomorrow.toISOString(),
        };

    if (!monthly) {
        for (let i = 0; i < days; i++) {
            const date = new Date(start);

            date.setDate(start.getDate() + i);

            activity.set(getDateKey(date, false), 0);
        }
    }

    await forEachHistory(item => {
        if (item.msPlayed <= 0) {
            return;
        }

        totalListeningMs += item.msPlayed;
        totalPlays++;

        uniqueTracks.add(
            item.spotifyUri ??
            JSON.stringify([
                item.trackName,
                item.artistName,
            ])
        );

        uniqueArtists.add(item.artistName);

        if (recentHistory.length < 5) {
            recentHistory.push(item);
        }

        const key = getDateKey(
            new Date(item.playedAt),
            monthly
        );

        activity.set(
            key,
            (activity.get(key) ?? 0) + item.msPlayed
        );
    }, range);

    const activityPoints: ListeningActivityPoint[] =
        Array.from(activity.entries())
            .sort(([a], [b]) => a.localeCompare(b))
            .map(([date, ms]) => {
                const parsedDate = new Date(
                    monthly
                        ? `${date}-01T00:00:00`
                        : `${date}T00:00:00`
                );

                return {
                    date,
                    label: parsedDate.toLocaleDateString(
                        "en-US",
                        monthly
                            ? {
                                month: "short",
                                year: "2-digit",
                            }
                            : {
                                day: "numeric",
                                month: "short",
                            }
                    ),
                    minutes: ms / 60_000,
                };
            });

    return {
        totalListeningMs,
        totalPlays,
        uniqueTracks: uniqueTracks.size,
        uniqueArtists: uniqueArtists.size,
        activity: activityPoints,
        recentHistory,
    };
}

export async function getHistoryRankings(
    period: AnalyticsPeriod,
    type: RankingType
): Promise<HistoryRankings> {
    const groups = new Map<string, RankingItem>();

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const start = new Date(today);
    const days = period === "week" ? 7 : 30;

    start.setDate(start.getDate() - days + 1);

    const range = period === "all"
        ? undefined
        : {
            from: start.toISOString(),
            to: tomorrow.toISOString(),
        };

    await forEachHistory(item => {
        if (item.msPlayed <= 0) {
            return;
        }

        let id: string;
        let name: string;
        let subtitle: string | undefined;

        switch (type) {
            case "tracks":
                id = item.spotifyUri ?? JSON.stringify([
                    item.trackName,
                    item.artistName,
                ]);

                name = item.trackName;
                subtitle = item.artistName;
                break;

            case "artists":
                id = item.artistName;
                name = item.artistName;
                break;

            case "albums":
                if (!item.albumName) return;

                id = JSON.stringify([
                    item.albumName,
                    item.artistName,
                ]);

                name = item.albumName;
                subtitle = item.artistName;
                break;
        }

        const existing = groups.get(id);

        if (existing) {
            existing.playCount++;
            existing.totalListeningMs += item.msPlayed;
        } else {
            groups.set(id, {
                id,
                name,
                subtitle,
                playCount: 1,
                totalListeningMs: item.msPlayed,
            });
        }
    }, range);

    const items = Array.from(groups.values());

    return {
        byPlays: [...items]
            .sort((a, b) => b.playCount - a.playCount)
            .slice(0, 50),

        byDuration: [...items]
            .sort((a, b) =>
                b.totalListeningMs - a.totalListeningMs
            )
            .slice(0, 50),
    };
}

function getMostActive(
    distribution: DistributionPoint[]
): string | null {
    const best = distribution.reduce((current, item) =>
        item.minutes > current.minutes ? item : current
    );

    return best.minutes > 0 ? best.label : null;
}

export async function getHistoryStatistics(
    period: AnalyticsPeriod
): Promise<HistoryStatistics> {
    const daysOfWeek = [
        "Mon", "Tue", "Wed", "Thu",
        "Fri", "Sat", "Sun",
    ];

    const hourlyDistribution: DistributionPoint[] =
        Array.from({ length: 24 }, (_, hour) => ({
            label: `${String(hour).padStart(2, "0")}:00`,
            minutes: 0,
            plays: 0,
        }));

    const weeklyDistribution: DistributionPoint[] =
        daysOfWeek.map(label => ({
            label,
            minutes: 0,
            plays: 0,
        }));

    const dailyActivity: Record<string, number> = {};
    const calendarActivity: Record<string, number> = {};

    let totalListeningMs = 0;
    let totalPlays = 0;

    let skippedCount = 0;
    let knownSkipCount = 0;

    let shuffleCount = 0;
    let knownShuffleCount = 0;

    const days =
        period === "week" ? 7 :
        period === "month" ? 30 :
        null;

    let startTime: number | null = null;
    let latestDay: Date | null = null;
    let earliestDay: Date | null = null;

    await forEachHistory(item => {
        if (item.msPlayed <= 0) return;

        const date = new Date(item.playedAt);
        const calendarKey = getDateKey(date, false);

        calendarActivity[calendarKey] = (calendarActivity[calendarKey] ?? 0) + item.msPlayed;

        if (!latestDay) {
            latestDay = new Date(date);
            latestDay.setHours(0, 0, 0, 0);

            if (days !== null) {
                const start = new Date(latestDay);

                start.setDate(start.getDate() - days + 1);

                startTime = start.getTime();
            }
        }

        if (startTime !== null && date.getTime() < startTime) {
            return;
        }

        earliestDay = date;

        const hour = date.getHours();
        const weekday = (date.getDay() + 6) % 7;

        const minutes = item.msPlayed / 60_000;

        totalListeningMs += item.msPlayed;
        totalPlays++;

        hourlyDistribution[hour].minutes += minutes;
        hourlyDistribution[hour].plays++;

        weeklyDistribution[weekday].minutes += minutes;
        weeklyDistribution[weekday].plays++;

        const dateKey = getDateKey(date, false);

        dailyActivity[dateKey] =
            (dailyActivity[dateKey] ?? 0) + item.msPlayed;

        if (typeof item.skipped === "boolean") {
            knownSkipCount++;

            if (item.skipped) {
                skippedCount++;
            }
        }

        if (typeof item.shuffle === "boolean") {
            knownShuffleCount++;

            if (item.shuffle) {
                shuffleCount++;
            }
        }
    });

    const activeDays = Object.keys(dailyActivity).length;

    function getCalendarDay(date: Date): number {
        return Date.UTC(
            date.getFullYear(),
            date.getMonth(),
            date.getDate()
        );
    }

    const calendarDays = days ?? (
        latestDay && earliestDay
            ? (getCalendarDay(latestDay) -
                getCalendarDay(earliestDay)) / 86_400_000 + 1
            : 0
    );

    const activityDates = Object.keys(dailyActivity).sort();

    const firstDate = activityDates.at(0);
    const lastDate = activityDates.at(-1);

    const rangeStart = startTime !== null
        ? getDateKey(new Date(startTime), false)
        : firstDate;

    return {
        totalListeningMs,
        totalPlays,
        activeDays,

        dailyAverageMs: calendarDays > 0
            ? totalListeningMs / calendarDays
            : 0,

        hourlyDistribution,
        weeklyDistribution,

        skipRate: knownSkipCount > 0
            ? skippedCount / knownSkipCount * 100
            : null,

        shuffleRate: knownShuffleCount > 0
            ? shuffleCount / knownShuffleCount * 100
            : null,

        mostActiveHour: getMostActive(hourlyDistribution),
        mostActiveDay: getMostActive(weeklyDistribution),

        dailyActivity,
        calendarActivity,
        
        dateRange: rangeStart && lastDate
            ? {
                from: rangeStart,
                to: lastDate,
            }
            : null,
    };
}