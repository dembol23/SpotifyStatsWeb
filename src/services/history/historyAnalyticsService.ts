import { forEachHistory } from "./historyRepository";

import type {
    AnalyticsPeriod,
    HistoryOverview,
    ListeningActivityPoint,
    RankingType,
    RankingItem,
    HistoryRankings,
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