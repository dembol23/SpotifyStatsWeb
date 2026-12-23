import type { ListeningHistoryItem } from "./history";

export interface DateRange {
    from: string;
    to: string;
}

export type AnalyticsPeriod = "week" | "month" | "halfYear" | "year" | "all" | DateRange;

export interface ListeningActivityPoint {
    date: string;
    label: string;
    minutes: number;
}

export interface HistoryOverview {
    totalListeningMs: number;
    totalPlays: number;
    uniqueTracks: number;
    uniqueArtists: number;

    activity: ListeningActivityPoint[];
    recentHistory: ListeningHistoryItem[];
}

export type RankingType = "tracks" | "artists" | "albums";

export type RankingMetric = "plays" | "duration";

export interface RankingItem {
    id: string;
    name: string;
    subtitle?: string;
    trackUri?: string;
    playCount: number;
    totalListeningMs: number;
}

export interface HistoryRankings {
    byPlays: RankingItem[];
    byDuration: RankingItem[];
}

export interface DistributionPoint {
    label: string;
    minutes: number;
    plays: number;
}

export interface HistoryStatistics {
    totalListeningMs: number;
    totalPlays: number;
    activeDays: number;
    dailyAverageMs: number;

    hourlyDistribution: DistributionPoint[];
    weeklyDistribution: DistributionPoint[];

    skipRate: number | null;
    shuffleRate: number | null;

    mostActiveHour: string | null;
    mostActiveDay: string | null;

    dailyActivity: Record<string, number>;
    dateRange: DateRange | null;
}
