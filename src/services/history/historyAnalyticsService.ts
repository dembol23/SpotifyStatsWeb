import { dayCount, localDay, toIndexRange } from "../../utils/analyticsRange";
import { artistNames } from "./historyGrouping";
import { forEachHistory, getHistoryGrouping } from "./historyRepository";

import type {
    DateRange,
    HistoryOverview,
    ListeningActivityPoint,
    RankingType,
    RankingItem,
    HistoryRankings,
    DistributionPoint,
    HistoryStatistics,
} from "../../types/analytics";

import type {
    HistoryServiceFilter,
    ListeningHistoryItem,
} from "../../types/history";

function getDateKey(date: Date, monthly: boolean): string {
    const key = localDay(date);
    return monthly ? key.slice(0, 7) : key;
}

export async function getHistoryOverview(
    dates: DateRange | null,
    service: HistoryServiceFilter = "all"
): Promise<HistoryOverview> {
    const { artistKey, trackKey } = await getHistoryGrouping();
    const monthly = dates !== null && dayCount(dates) > 62;

    const activity = new Map<string, number>();
    const uniqueTracks = new Set<string>();
    const uniqueArtists = new Set<string>();

    const recentHistory: ListeningHistoryItem[] = [];

    let totalListeningMs = 0;
    let totalPlays = 0;

    if (dates) {
        const cursor = new Date(dates.from + "T00:00:00");
        if (monthly) cursor.setDate(1);
        while (localDay(cursor) <= dates.to) {
            activity.set(getDateKey(cursor, monthly), 0);
            if (monthly) cursor.setMonth(cursor.getMonth() + 1);
            else cursor.setDate(cursor.getDate() + 1);
        }
    }

    if (dates) await forEachHistory(item => {
        if (item.msPlayed <= 0) {
            return;
        }

        totalListeningMs += item.msPlayed;
        totalPlays++;

        uniqueTracks.add(trackKey(item));

        const artist = artistKey(item);
        if (artist) uniqueArtists.add(artist);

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
    }, toIndexRange(dates), service);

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
    dates: DateRange | null,
    type: RankingType,
    service: HistoryServiceFilter = "all"
): Promise<HistoryRankings> {
    const { albumKey, artistKey, mainArtist, trackKey } = await getHistoryGrouping();
    const groups = new Map<string, RankingItem>();

    if (dates) await forEachHistory(item => {
        if (item.msPlayed <= 0) {
            return;
        }

        let id: string | null;
        let name: string | null;
        let subtitle: string | undefined;

        switch (type) {
            case "tracks":
                id = trackKey(item);
                name = item.trackName;
                subtitle = item.artistName ?? "Unknown artist";
                break;

            case "artists":
                id = artistKey(item);
                name = mainArtist(item);
                break;

            case "albums":
                id = albumKey(item);
                name = item.albumName;
                subtitle = mainArtist(item) ?? "Unknown artist";
                break;
        }

        if (id === null || name === null) return;

        // Local files have a URI too, but Spotify has no artwork for them.
        const trackUri = item.spotifyUri?.startsWith("spotify:track:")
            ? item.spotifyUri
            : undefined;

        const existing = groups.get(id);

        if (existing) {
            existing.playCount++;
            existing.totalListeningMs += item.msPlayed;
            existing.trackUri ??= trackUri;

            // Show everyone on the track when one of its plays lists them.
            if (
                type === "tracks" && item.artistName &&
                artistNames(item.artistName).length > artistNames(existing.subtitle ?? "").length
            ) {
                existing.subtitle = item.artistName;
            }
        } else {
            groups.set(id, {
                id,
                name,
                subtitle,
                trackUri,
                playCount: 1,
                totalListeningMs: item.msPlayed,
            });
        }
    }, toIndexRange(dates), service);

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
    dates: DateRange | null,
    service: HistoryServiceFilter = "all"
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
    let totalListeningMs = 0;
    let totalPlays = 0;

    let skippedCount = 0;
    let knownSkipCount = 0;

    let shuffleCount = 0;
    let knownShuffleCount = 0;

    if (dates) await forEachHistory(item => {
        if (item.msPlayed <= 0) return;

        const date = new Date(item.playedAt);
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
    }, toIndexRange(dates), service);

    const activeDays = Object.keys(dailyActivity).length;
    const calendarDays = dates ? dayCount(dates) : 0;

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
        dateRange: dates,
    };
}
