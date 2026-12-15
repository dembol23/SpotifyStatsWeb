import type { ListeningHistoryItem } from "./history";

export type AnalyticsPeriod = "week" | "month" | "all";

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
    playCount: number;
    totalListeningMs: number;
}

export interface HistoryRankings {
    byPlays: RankingItem[];
    byDuration: RankingItem[];
}